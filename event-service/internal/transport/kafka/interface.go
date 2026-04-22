package kafka

import (
	"context"
	"eventify-events/internal/models"
)
type NotificationProducer interface {
    SendNotification(ctx context.Context, userID, eventID, eventName, message, notificationType string) error
    SendBulkNotifications(ctx context.Context, notifications []models.NotificationEvent) error
    Close() error
}