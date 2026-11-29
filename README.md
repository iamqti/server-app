# Список дел — Express + PostgreSQL

Итоговая индивидуальная работа по курсу (ИТМО). REST API для списка дел на Express с хранением в PostgreSQL, задеплоенный с настоящим HTTPS на собственном сервере автора.

**Боевой адрес:** https://masha.gifts/
**Автор:** Шаулова Мария Владимировна, логин Moodle — `shmaria`

## Стек и версии

- Node.js 20 (образ `node:20-alpine`)
- Express `^5.3.0`
- PostgreSQL 16 (`postgres:16-alpine`)
- Драйвер `pg ^8.23.1`
- Инфраструктура: Docker Compose, nginx (обратный прокси + TLS-терминация по SNI), сертификат Let's Encrypt

## Запуск локально

```bash
cp .env.example .env   # заполнить AUTH_TOKEN, OWNER_LOGIN, OWNER_FULLNAME, DATABASE_URL
npm install
npm run dev             # либо npm start
```

Схема БД лежит в `db/schema.sql` и применяется один раз:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

## Соответствие полей задания и колонок БД

| Поле в задании | Колонка в БД   | Тип          |
|-----------------|---------------|--------------|
| `id`            | `id`          | UUID, PK     |
| `ownerLogin`    | `owner_login` | TEXT         |
| `title`         | `title`       | TEXT         |
| `done`          | `done`        | BOOLEAN      |
| `runId`         | `run_id`      | TEXT         |
| `createdAt`     | `created_at`  | TIMESTAMPTZ  |

API отдаёт и принимает поля в camelCase (`ownerLogin`, `runId`, `createdAt`) независимо от физических имён столбцов.

## Сравнение вариантов хостинга

| Критерий | Helios (сервер ИТМО) | Собственный сервер | Supabase |
|---|---|---|---|
| Node.js | Отсутствует, прав на установку нет | Есть (в Docker) | Не нужен — serverless БД |
| Проксирование произвольного backend-порта | nginx отдаёт только статику/PHP, проксирования на кастомный порт не настроено и прав на это нет | Есть готовый nginx с SNI-роутингом на несколько доменов | Неприменимо |
| PostgreSQL | Есть, но без `CREATEROLE` — нельзя завести отдельную роль для проверяющего | Есть, полный контроль; роль `reviewer` создана с ограниченными правами | Есть (managed), ролями можно управлять через панель |
| HTTPS на своём домене | Не предусмотрено условиями сервиса | Есть, Let's Encrypt | Есть |
| Итог | **Отклонён**: нет Node.js и нет возможности выдать независимый доступ к БД — проверено вручную (`CREATE ROLE` → `permission denied: CREATEROLE`) | **Выбран**: полный контроль над рантаймом и БД, уже поднятая инфраструктура (Docker + nginx + certbot) | Рабочая альтернатива, не использована — развёртывание на своём сервере оказалось проще, так как инфраструктура для HTTPS уже существовала |

## Доступ для проверяющего

В production-БД создана отдельная роль `reviewer` без прав `CREATEROLE`/`SUPERUSER`, с правами только `SELECT, INSERT, UPDATE, DELETE` на таблицу `tasks` (без DDL). Хост и порт, имя базы и пароль роли отправлены преподавателю отдельным сообщением в Moodle.

## API

Эндпоинты соответствуют контракту задания: `POST /login`, `GET /login`, `GET /api/author`, `POST /api/tasks`, `GET /api/tasks`, `GET /api/tasks/:id`, `PATCH /api/tasks/:id`, `DELETE /api/tasks/:id`. Авторизация всех `/api/*` — заголовок `Authorization: Bearer <token>`.
