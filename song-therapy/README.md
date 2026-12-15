# Безопасные упражнения

Терапевтический интерфейс: модули с 14-дневными программами, таймер, якорь, **синхронизация через Supabase** (телефон + ПК).

- **Песни** — `song-therapy`
- **14 вечеров** (школа, триггер, без песен) — `fourteen-evenings`, ссылка `?module=fourteen-evenings`

## Быстрый старт

1. Настрой Supabase — см. [`docs/SUPABASE_SETUP.md`](../docs/SUPABASE_SETUP.md)
2. Локально:

```bash
cd song-therapy
cp js/config.example.js js/config.js
# вставь SUPABASE_URL и SUPABASE_ANON_KEY
python -m http.server 8080
```

3. Открой http://localhost:8080 → создай аккаунт (email + пароль)

## Деплой (GitHub Pages)

Секреты `SUPABASE_URL` и `SUPABASE_ANON_KEY` в GitHub Actions → Pages source: GitHub Actions.  
Пошагово: [`docs/SETUP_5MIN.md`](../docs/SETUP_5MIN.md)

## Возможности

- 14-дневная программа + быстрый вход
- Журнал сессий быстрого входа
- Облачное сохранение (не localStorage)
- Экспорт `.txt`
- `robots.txt` + noindex

## Структура

```
js/
  auth.js          — вход / регистрация
  sync.js          — Supabase upsert/load
  state.js         — логика состояния
  storage.js       — фасад для app.js
  program.js       — дни программы
supabase/migrations/001_initial.sql
```
