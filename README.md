# Hirfaah

Egyptian handmade marketplace — a Next.js frontend (`hirfaah/`) and an Express/MongoDB backend (`store-backend/`).

## Project Structure

- `hirfaah/` — Next.js frontend
- `store-backend/` — Express API backend

## Environment Variables

### Frontend (`hirfaah/.env`)

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API (e.g. `http://localhost:5000/api`) |
| `UPLOADTHING_TOKEN` | UploadThing API token used for file uploads |

### Backend (`store-backend/.env`)

| Variable | Description |
| --- | --- |
| `PORT` | Port the Express server listens on |
| `CLIENT_URL` | URL of the frontend app, used for CORS/redirects |
| `MONGO_URI` | MongoDB connection string |
| `NODE_ENV` | Environment mode (`development` / `production`) |
| `JWT_SECRET` | Secret used to sign/verify JWT auth tokens |
| `SMTP_HOST` | SMTP server host for sending emails |
| `SMTP_PORT` | SMTP server port |
| `SMTP_SECURE` | Whether to use a secure (TLS) SMTP connection |
| `SMTP_USER` | SMTP account username |
| `ADMIN_EMAIL` | Email address used for admin notifications |
| `SMTP_PASS` | SMTP account password / app password |
| `PAYMOB_SECRET_KEY` | Paymob secret API key (Dashboard → Settings → Account Info) |
| `PAYMOB_PUBLIC_KEY` | Paymob public API key |
| `PAYMOB_HMAC_SECRET` | Paymob HMAC secret used to verify webhook payloads |
| `PAYMOB_INTEGRATION_ID` | Paymob card payment integration ID (Dashboard → Developers → Payment Integrations) |
| `SERVER_URL` | Public URL of the backend so Paymob can reach the webhook (e.g. an ngrok URL locally), used as `SERVER_URL/api/payments/paymob/webhook` |

> Actual values live in each app's local `.env` file (not committed). Copy the tables above into a `.env` in the respective folder and fill in real credentials.
