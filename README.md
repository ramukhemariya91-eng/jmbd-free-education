# JMBD FREE EDUCATION

Hindi-first, responsive learning app prototype that can be installed on Android as a Progressive Web App (PWA).

## Run locally

Serve this folder over HTTP (service workers do not work from `file://`):

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. In Chrome on Android, use **Install app** / **Add to Home screen**. A deployed app must use HTTPS for PWA installation and service workers.

## Included in this prototype

- Responsive dashboard, subjects, notes, lesson and teacher-chat screens.
- Four sample notes: two free and two listed at ₹79/₹99.
- Offline app shell and a generated five-second math sample video stored in browser IndexedDB.
- Demo lesson activity stored only in the current browser; chat messages are session-only and are not sent or persisted.
- Location is requested only after the student presses the location button; the result is not retained.

## Not production-ready

This is a frontend prototype. It does not provide real mobile/email OTP registration, accounts, payment processing, teacher delivery, live or end-to-end encrypted chat, or server-side student records. The notes and teacher replies are sample UI, not an actual content service. Do not enter real student or sensitive information. A production launch needs a secure backend, verified authentication, payment provider, teacher/chat authorization, data-retention controls, and a privacy review.
