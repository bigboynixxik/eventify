# Eventify

Сервис по созданию и приглашению друзей на ивенты (события)

## Содержание

1. [Возможности](#возможности)
2. [Быстрый старт](#быстрый-старт)
3. [Технический стэк](#технический-стэк)
4. [Методы API](#методы-api)
5. [Привязка Telegram](#привязка-telegram)
6. [Архитектура](#архитектура)
7. [Функции в разработке](#функции-в-разработке)

## Возможности

**Eventify** упрощает самую сложную часть встречи с друзьями — сбор и организацию. Состоит из 4 микросервисов:

### 1. API Gateway
- Перенаправляет запросы HTTP в gRPC и обратно
- JWT аутентификация
- Retry-политика при обращении к gRPC-сервисам (exponential backoff)
- Кэширование через Redis

### 2. Auth Service
- Регистрация и авторизация пользователей
- Генерация и валидация JWT-токенов
- Публичные профили пользователей
- Привязка Telegram-аккаунта

### 3. Event Service
- Создание публичных и приватных мероприятий
- Система приглашений с одноразовыми, многоразовыми и безлимитными ссылками
- Управление участниками и гибкая система прав
- Чеклисты для организации покупок
- Фильтрация и поиск мероприятий

### 4. Notification Service
- Привязка Telegram-аккаунта через бота
- Автоматические уведомления о создании, присоединении, отмене ивентов
- Асинхронная доставка через Kafka

## Быстрый старт

### Требования
- Docker и Docker Compose
- Postman (для тестирования)

### Запуск

1. Клонируйте репозиторий:
```bash
git clone <repository-url>
cd eventify
```

2. Создайте файлы конфигурации:

`auth-service/.env`:
```
APP_ENV=local
GRPC_PORT=50052
JWT_SECRET=your_secret_key
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=auth_db
PG_DSN=postgres://postgres:postgres@auth_db:5432/auth_db?sslmode=disable
```

`api-gateway/.env`:
```
APP_ENV=local
HTTP_PORT=8080
EVENT_SERVICE_ADDR=event-service:50051
AUTH_SERVICE_ADDR=auth-service:50052
JWT_SECRET=your_secret_key
REDIS_ADDR=eventify_redis:6379
```

`event-service/internal/config/.env`:
```
APP_ENV=local
GRPC_PORT=50051
PG_DSN=postgres://postgres:postgres@event_db:5432/event_db?sslmode=disable
KAFKA_BROKERS=kafka:9092
KAFKA_TOPIC=event.notifications
```

`notification-service/.env`:
```
APP_ENV=local
KAFKA_BROKERS=kafka:9092
KAFKA_TOPIC=event.notifications
KAFKA_GROUP_ID=notification-group
AUTH_SERVICE_ADDR=auth-service:50052
TOKEN=your_telegram_bot_token
```

JWT_SECRET должен быть одинаковым в auth-service и api-gateway.

3. Запустите:
```bash
docker-compose up --build
```

4. Сервис доступен на `http://localhost` (через Nginx)

### Первые шаги

1. Зарегистрируйтесь: `POST http://localhost/register`
2. Создайте ивент: `POST http://localhost/events` (с Bearer-токеном)
3. Пригласите друга: `POST http://localhost/events/{id}/invites`

## Технический стэк

- **Go** — основной язык
- **gRPC + Protocol Buffers** — межсервисное взаимодействие
- **HTTP REST** — внешний API через Gateway
- **PostgreSQL** — хранение данных (отдельная БД для каждого сервиса)
- **Redis** — кэширование в Gateway
- **Kafka** — асинхронные уведомления между Event Service и Notification Service
- **JWT** — аутентификация пользователей
- **Docker + Docker Compose** — контейнеризация и оркестрация
- **Nginx** — reverse proxy, единая точка входа
- **Squirrel** — построение SQL-запросов
- **goose** — миграции БД

Подробнее об архитектурных решениях: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Методы API

Все запросы идут через Nginx на порт 80. Защищённые эндпоинты требуют заголовок `Authorization: Bearer <token>`.

---

### Аутентификация

#### POST /register
Регистрация нового пользователя.

```json
// Запрос
{
  "email": "user@example.com",
  "login": "username",
  "name": "Имя",
  "password": "12345678"
}

// Ответ
{
  "access_token": "eyJhbGciOi..."
}
```

#### POST /login
Авторизация по email и паролю.

```json
// Запрос
{
  "email": "user@example.com",
  "password": "12345678"
}

// Ответ
{
  "access_token": "eyJhbGciOi..."
}
```

#### GET /users/{login}
Получение публичного профиля пользователя по логину.

```json
// Ответ
{
  "id": "uuid",
  "name": "Имя",
  "login": "username"
}
```

#### POST /users/info
Получение информации о нескольких пользователях по массиву ID.

```json
// Запрос
{
  "user_ids": ["uuid-1", "uuid-2"]
}

// Ответ
{
  "users": {
    "uuid-1": { "id": "uuid-1", "name": "Имя", "login": "user1" },
    "uuid-2": { "id": "uuid-2", "name": "Имя", "login": "user2" }
  }
}
```

---

### События

#### POST /events
Создание мероприятия. Создатель автоматически становится владельцем.

**Требует авторизации**

```json
// Запрос
{
  "title": "День рождения",
  "description": "Празднуем у Саши",
  "is_private": true,
  "duration_minutes": 180,
  "starts_at": "2026-05-01T18:00:00Z",
  "location_name": "Кафе Уют",
  "max_participants": 15,
  "location_coords": "55.7558,37.6173"
}

// Ответ
{ "id": "550e8400-e29b-41d4-a716-446655440000" }
```

#### GET /events/{event_id}
Получение информации о мероприятии.

```json
// Ответ
{
  "event": {
    "id": "550e8400-...",
    "title": "День рождения",
    "description": "Празднуем у Саши",
    "starts_at": "2026-05-01T18:00:00Z",
    "duration": 180,
    "status": "draft",
    "is_private": true
  }
}
```

#### GET /events
Список публичных мероприятий с фильтрацией.

Query-параметры (все опциональные): `title`, `description`, `start_after`, `starts_before`, `location_name`.

```
GET /events?title=день&starts_after=2026-05-01T00:00:00Z
```

#### GET /events/my
Список мероприятий текущего пользователя (создатель или участник).

**Требует авторизации**

#### PATCH /events/{event_id}
Частичное обновление мероприятия.

**Требует авторизации** | **Право:** `can_edit_event`

```json
// Запрос
{
  "title": "Новое название",
  "description": "Новое описание"
}
```

#### DELETE /events/{event_id}
Отмена мероприятия.

**Требует авторизации** | **Право:** `can_edit_event`

---

### Участие

#### POST /events/join
Присоединение к мероприятию. Для публичных — по `event_code`, для приватных — по invite-токену.

**Требует авторизации**

```json
// Запрос
{ "event_code": "a1b2c3d4e5" }

// Ответ
{ "success": true }
```

#### POST /events/{event_id}/leave
Выход из мероприятия. Владелец не может покинуть свой ивент.

**Требует авторизации**

#### POST /events/{event_id}/invites
Создание пригласительной ссылки. Типы: `single`, `multi`, `unlimited`.

**Требует авторизации**

```json
// Запрос
{
  "invite_type": "single",
  "expires_at": "2026-12-31T23:59:59Z"
}

// Ответ
{ "event_code": "invite_token_here" }
```

---

### Участники

#### GET /events/{event_id}/participants
Список участников с именами и логинами (данные обогащаются из Auth Service).

#### DELETE /events/{event_id}/participants/{participant_id}
Удаление участника. Нельзя удалить владельца.

**Требует авторизации** | **Право:** `can_manage_participants`

---

### Чеклист

#### GET /events/{event_id}/checklist
Получение чеклиста мероприятия.

**Требует авторизации**

#### POST /events/{event_id}/checklist
Добавление предмета в чеклист. Доступно любому участнику.

**Требует авторизации**

```json
// Запрос
{ "title": "Салфетки", "quantity": 2, "unit": "уп." }

// Ответ
{ "item_id": "item-uuid" }
```

#### DELETE /events/{event_id}/checklist/{item_id}
Удаление предмета из чеклиста.

**Требует авторизации** | **Право:** `can_manage_checklist`

#### POST /events/{event_id}/checklist/{item_id}/purchase
Отметка предмета как купленного.

**Требует авторизации**

```json
// Запрос
{ "is_purchased": true, "buyer_id": "user-uuid" }
```

## Привязка Telegram

Для получения уведомлений о мероприятиях необходимо привязать Telegram-аккаунт.

### Шаги:

1. Авторизуйтесь в системе и получите JWT-токен

2. Получите ссылку для привязки:
```
POST /users/telegram_link
Authorization: Bearer <token>
```
Ответ:
```json
{ "link": "https://t.me/eventify_project_Bot?start=<unique_token>" } // Если вы используете своего бота со своим токеном, то необходимо заменить eventify_project_Bot на юзернейм вашего бота
```

3. Перейдите по полученной ссылке — откроется Telegram-бот

4. Нажмите **Start** (или /start) — бот автоматически привяжет ваш аккаунт

5. Вы получите подтверждение: «Ваш аккаунт привязан успешно!»

### После привязки вы будете получать уведомления о:
- Создании ивентов
- Присоединении новых участников
- Удалении из ивентов
- Отмене мероприятий

### Команды бота:
- `/start` — привязка аккаунта (при переходе по ссылке)
- `/help` — справка

## Архитектура

Подробная документация по архитектуре, бизнес-логике и обоснованию решений: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Функции в разработке

- **Геопоиск** — поиск ивентов в радиусе от текущего местоположения
- **Нечёткий поиск** — поиск ивентов с учётом опечаток через PostgreSQL `pg_trgm`
- **Фильтрация на уровне БД** — перенос фильтрации `ListEvents` из памяти в SQL
- **Buyer в чеклисте** — отображение ответственного за покупку в `GetEventChecklist`