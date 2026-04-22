package kafka

import (
	"context"
	"encoding/json"
	"eventify-events/internal/models"
	"eventify-events/pkg/logger"
	"fmt"
	"log/slog"

	"time"

	"github.com/segmentio/kafka-go"
)

type Producer struct {
    writer *kafka.Writer
}

func NewProducer(brokers []string, topic string) *Producer {
    return &Producer{
        writer: &kafka.Writer{
            Addr:     kafka.TCP(brokers...),
            Topic:    topic,
            Balancer: &kafka.LeastBytes{},
            RequiredAcks: kafka.RequireOne, // Можно изменить на RequireAll для большей надежности
			WriteTimeout: 10 * time.Second,
			ReadTimeout:  10 * time.Second,
            MaxAttempts: 3,
        },
    }
}

// SendNotification отправляет уведомление в Kafka
func (p *Producer) SendNotification(ctx context.Context, userID, eventID, eventName, message, notificationType string) error {
    l := logger.FromContext(ctx)
    
    event := models.NotificationEvent{
        UserID:    userID,
        Type:      notificationType,
        EventID:   eventID,
        EventName: eventName,
        Message:   message,
        Timestamp: time.Now(),
    }
    
    value, err := json.Marshal(event)
    if err != nil {
        return fmt.Errorf("failed to marshal notification event: %w", err)
    }
    
    // Используем user_id как ключ для партиционирования
    key := []byte(userID)
    
    msg := kafka.Message{
        Key:   key,
        Value: value,
        Time:  time.Now(),
    }
    
    if err := p.writer.WriteMessages(ctx, msg); err != nil {
        l.Error("failed to send message to kafka",
            slog.String("user_id", userID),
            slog.String("error", err.Error()))
        return fmt.Errorf("failed to write message: %w", err)
    }
    
    l.Info("notification sent to kafka",
        slog.String("user_id", userID),
        slog.String("type", notificationType),
        slog.String("event_id", eventID))
    
    return nil
}

// SendBulkNotifications отправляет несколько уведомлений одной партией
func (p *Producer) SendBulkNotifications(ctx context.Context, notifications []models.NotificationEvent) error {
    if len(notifications) == 0 {
        return nil
    }
    
    messages := make([]kafka.Message, len(notifications))
    for i, notif := range notifications {
        value, err := json.Marshal(notif)
        if err != nil {
            return fmt.Errorf("failed to marshal notification %d: %w", i, err)
        }
        
        messages[i] = kafka.Message{
            Key:   []byte(notif.UserID),
            Value: value,
            Time:  time.Now(),
        }
    }
    
    return p.writer.WriteMessages(ctx, messages...)
}

// Close закрывает продюсер
func (p *Producer) Close() error {
    return p.writer.Close()
}