# LouAntonio Portfolio

Personal portfolio website of **Lourenço António Dala** (Software Engineer), available in English and Portuguese.

- **Live:** https://louantonio-me.vercel.app/
- **Português:** https://louantonio-me.vercel.app/pt/

## Overview

Static portfolio website with sections for About, Resume, Portfolio, and Contact. The contact form sends messages through a Vercel serverless function using Resend.

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript (static site)
- **UI libs:** Ionicons, Google Fonts (Poppins), React Hot Toast (ESM island)
- **Backend (serverless):** Vercel Function (`api/contact.mjs`) + Resend API
- **Deploy:** Vercel

## Project Structure

```text
.
├── index.html              # English version
├── pt/
│   └── index.html          # Portuguese version
├── assets/
│   ├── css/style.css       # Styles
│   ├── js/script.js        # UI behavior + contact form
│   ├── js/toast.js         # Toast notifications (React Hot Toast)
│   └── images/             # Images and icons
├── api/
│   └── contact.mjs         # Contact endpoint (Vercel serverless function)
├── .env.example            # Required environment variables
└── vercel.json / .vercel/  # Vercel config (if present)
```

## Local Development

### Option 1: Static preview
Open `index.html` directly, or serve the folder with a simple static server.

### Option 2: Full local run (with contact API)
Use Vercel CLI so `/api/contact` works locally:

```bash
npm i -g vercel
vercel dev
```

## Environment Variables

Copy `.env.example` to `.env.local` (for local dev) and set:

```env
RESEND_API_KEY=
RESEND_FROM=onboarding@resend.dev
CONTACT_TO=
```

For production/preview, configure the same variables in Vercel Project Settings.

## Contact Endpoint

`POST /api/contact`

Expected JSON body:

```json
{
  "name": "Your name",
  "email": "you@example.com",
  "message": "Your message",
  "lang": "en"
}
```

The endpoint validates required fields, input size, and email format before sending the message via Resend.

## License

Personal portfolio project. All rights reserved unless stated otherwise.
