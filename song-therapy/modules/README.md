# Модули терапии

Каждый модуль — отдельная тренировка с своим `module_id` в Supabase.

| module_id | Название в UI | Статус |
|-----------|---------------|--------|
| `song-therapy` | Песни | активен |
| `fourteen-evenings` | 14 вечеров | активен |

## Вход

После авторизации — выбор модуля. Прямая ссылка для друга:

`https://thehapalm-jpg.github.io/for-cursor/?module=fourteen-evenings`

## Новый модуль

1. Опиши программу (дни, фазы) в `js/program-<id>.js` по образцу `program.js`.
2. Добавь запись в `js/modules.js` (`MODULE_LIST`).
3. Данные пользователя хранятся в `user_module_data` — отдельная миграция не нужна.