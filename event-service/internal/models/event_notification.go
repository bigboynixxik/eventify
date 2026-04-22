// models/notification.go
package models

import "time"

type NotificationEvent struct {
    UserID    string    `json:"user_id"`     // UUID пользователя
    Type      string    `json:"type"`        
    EventID   string    `json:"event_id"`    // ID события (мероприятия)
    EventName string    `json:"event_name"`  // Название мероприятия
    Message   string    `json:"message"`     // Текст уведомления
    Timestamp time.Time `json:"timestamp"`   // Время создания
}