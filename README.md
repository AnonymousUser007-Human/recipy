# RECIPY

Recipy is a platform for showcasing and exploring the talent of people who create recipes. Whether you're looking to share your own culinary creations or searching for new experiences and inspiration in the world of cooking, Recipy connects food lovers and creators.

You can try the project live here: [Lamba Lia](https://lamba-lia.vercel.app)

## TECHNOLOGIES USED

- **React.js** — Frontend framework
- **Node.js** — Backend runtime
- **Vercel** — Hosting for the frontend
- **Render** — Hosting for the backend API
- **Git & GitHub** — Version control and collaboration
- **Nodemailer** — Password reset emails via SMTP (Gmail app password by default)

## Password reset (SMTP / Gmail)

Set these on the **server** (see `server/env.example`):

- `CLIENT_URL` — public URL of the frontend (reset links)
- `SMTP_USER` / `SMTP_PASS` — Gmail address and [App Password](https://support.google.com/accounts/answer/185833)
- Optional: `SMTP_HOST` (default `smtp.gmail.com`), `SMTP_PORT` (default `587`), `SMTP_SECURE`, `SMTP_FROM`

You can later swap the mailer in `server/services/sendPasswordResetEmail.js` (e.g. Resend) without changing routes.

Routes: `POST /api/user/forgot-password` `{ "email" }`, `POST /api/user/reset-password` `{ "token", "password" }`.

---

© 2024 Bulupiy Joel