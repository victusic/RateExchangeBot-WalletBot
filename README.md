<h1 align="center">WalletBot</h1>

<h3>ENG</h3>
<h4>A bot for personal use by the creator, displaying currency exchange rates in real time</h4>

<h6>Project for yourself</h6>

<h4>Setup</h4>

1. Copy `.env.example` to `.env` and fill in `TELEGRAM_TOKEN` and `ADMIN_ID`.
2. Install dependencies. Puppeteer does not download its own Chrome, the system `/usr/bin/chromium-browser` is used:
   ```bash
   PUPPETEER_SKIP_DOWNLOAD=1 npm ci
   ```
3. Build and start from the project root (`.env` and `src/storage/` live there):
   ```bash
   npm run build
   pm2 start ecosystem.config.js && pm2 save
   ```

After code changes on the server:
```bash
npm run build && pm2 restart wallet-bot
```
Use `pm2 restart`, not `pm2 reload`: with `reload` the old and new processes poll Telegram at the same time and get `409 Conflict`.

For development: `npm run dev` (ts-node and nodemon).

<h3>RU</h3>
<h4>Бот для персонального использования создателя, показывающий в актуальном времени курсы валют</h4>

<h6>Проект для себя</h6>

<h4>Запуск</h4>

1. Скопировать `.env.example` в `.env` и заполнить `TELEGRAM_TOKEN` и `ADMIN_ID`.
2. Установить зависимости. Свой Chrome puppeteer не скачивает, используется системный `/usr/bin/chromium-browser`:
   ```bash
   PUPPETEER_SKIP_DOWNLOAD=1 npm ci
   ```
3. Собрать и запустить из корня проекта (там лежат `.env` и `src/storage/`):
   ```bash
   npm run build
   pm2 start ecosystem.config.js && pm2 save
   ```

После изменений кода на сервере:
```bash
npm run build && pm2 restart wallet-bot
```
Используйте `pm2 restart`, а не `pm2 reload`: при `reload` старый и новый процессы одновременно опрашивают Telegram и получают `409 Conflict`.

Для разработки: `npm run dev` (ts-node и nodemon).
