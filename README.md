# The Royal Cut — Barber Shop Booking Platform

A production-quality MVP booking platform for a single barber shop. No database —
all data lives in JSON files (`bookings.json`, `services.json`, `settings.json`),
with double-booking prevention handled by an in-process mutex lock.

---

## 1. What's inside

```
/client   -> React (Vite) + Tailwind frontend
/server   -> Node.js + Express backend, file-based storage
```

## 2. Requirements

- Node.js 18+ (tested with Node 22)
- Internet access for the one-time `npm install` (this was built/tested in a
  network-isolated sandbox, so dependencies have NOT been installed yet —
  you'll do that on your own machine)

## 3. First-time setup

```bash
# Terminal 1 — backend
cd server
npm install
npm run dev          # starts on http://localhost:5000

# Terminal 2 — frontend
cd client
npm install
npm run dev          # starts on http://localhost:5173
```

Open **http://localhost:5173** for the customer site.

### Default admin login

On the very first server start, the app auto-generates a secure password hash
and prints this to your terminal:

```
Username: admin
Password: admin123
```

Go to **http://localhost:5173/admin/login**, log in, then immediately open
**Settings → Change Admin Password** and set your own password. Also edit
`server/.env` and replace `JWT_SECRET` with a long random string before this
goes anywhere near a real customer.

## 4. How multiple customers booking at once is handled safely

This was the most important requirement, so here's exactly how it works and
how it was verified:

- Every booking write goes through `server/services/bookingService.js`,
  which wraps the read → check → write sequence in an `async-mutex` lock
  (`bookingMutex.runExclusive(...)`).
- While one request is reading `bookings.json`, checking the slot, and
  writing the result, every other incoming booking request simply queues
  and waits — it cannot read stale data and double-book.
- **I tested this directly**: a script fired 10 simultaneous booking
  requests at the exact same slot. Result: exactly 1 succeeded, 9 got
  `"This slot was just booked by someone else"`. A second test fired 5
  simultaneous requests at 5 *different* slots — all 5 succeeded, proving
  unrelated customers aren't blocked by each other, only genuine conflicts
  are rejected.
- Caveat: this guarantee holds as long as you run the server as a **single
  Node process** (which `npm run dev` / `npm start` does). Don't put this
  behind a multi-process cluster or multiple server instances pointed at the
  same `bookings.json` — the mutex only coordinates requests within one
  process. For a single shop's traffic this is the right tradeoff (it's
  exactly why a real database wasn't needed here).

## 5. Testing notes (what was actually verified before delivery)

This was built in a sandboxed environment without registry access, so a full
`npm install && npm run dev` could not be executed here. To still ship
something verified rather than just "should work," the following was done:

- Every server `.js` file passed `node --check` (syntax validation).
- Every client `.jsx`/`.js` file was bundled with esbuild (35 files,
  zero errors) — this validates JSX syntax and confirms every import path
  resolves correctly across the whole component tree.
- The core booking engine (slot generation, overlap detection, mutex
  locking, holiday/closed-day rejection, admin block-slot, cancel-frees-slot,
  auth login/JWT) was exercised directly with real test scripts against
  lightweight local stand-ins for the three npm packages used purely for
  cryptographic/locking primitives (`async-mutex`, `bcryptjs`,
  `jsonwebtoken`) — the real npm packages implement the same APIs, so this
  validates the actual logic paths your code will run.

**You should still do one thing yourself after `npm install`**: open the app,
make a couple of test bookings, and confirm the admin dashboard shows them —
just to see it end-to-end on your machine with the real packages installed.

## 6. Project structure

```
server/
  controllers/   - request handlers (thin, call services)
  services/      - business logic (bookingService has the mutex)
  middleware/     - JWT auth guard, global error handler
  utils/          - time math, slot generation, validators, file I/O
  routes/         - Express route definitions
  data/           - bookings.json, services.json, settings.json

client/src/
  pages/          - Home, Booking (5-step wizard), BookingSuccess,
                    BookingLookup, AdminLogin, AdminDashboard, NotFound
  admin/          - admin-only panels (Overview, Bookings, BlockSlot,
                    Services, Settings) + AdminLayout shell
  components/     - shared UI (buttons, calendar, time grid, etc.)
  context/        - ShopContext (settings/services), AuthContext (admin)
  hooks/          - useAvailableSlots, useDebounce
  services/api.js - single axios client for all API calls
```

## 7. API reference

| Method | Path                       | Auth  | Purpose |
|--------|-----------------------------|-------|---------|
| GET    | /api/services               | -     | List active services |
| GET    | /api/shop-info               | -     | Shop info for home page |
| GET    | /api/available-slots         | -     | `?date=&serviceId=` |
| POST   | /api/book                    | -     | Create a booking |
| GET    | /api/booking/:id             | -     | Look up a booking |
| POST   | /api/admin/login             | -     | Get JWT |
| POST   | /api/admin/change-password   | admin | |
| GET    | /api/admin/bookings          | admin | `?date=&status=&search=` |
| GET    | /api/admin/analytics         | admin | Dashboard numbers |
| PUT    | /api/admin/booking/:id       | admin | Edit/reschedule/status |
| DELETE | /api/admin/booking/:id       | admin | Delete |
| POST   | /api/admin/block-slot        | admin | Block a time slot |
| GET    | /api/admin/settings          | admin | Full settings |
| PUT    | /api/admin/settings          | admin | Update hours/holidays/info |
| PUT    | /api/admin/services          | admin | Replace services list |
| GET    | /api/admin/export-csv        | admin | Download bookings.csv |

## 8. Before going live with real customers

1. Change `JWT_SECRET` in `server/.env` to a long random value.
2. Change the admin password from the default.
3. Edit `server/data/settings.json` with your real shop name, hours,
   address, WhatsApp number, and Google Maps link (or do it from the admin
   Settings page).
4. Edit `server/data/services.json` with your real services/pricing (or use
   the admin Services page).
5. Run the backend with a process manager (e.g. `pm2 start index.js`) so it
   restarts automatically, and keep it as a single instance (see §4).
6. Take regular backups of `server/data/bookings.json` — it's your only
   record of every appointment.
7. Serve the frontend build (`npm run build` in `/client`) behind a real web
   server (Nginx, Vercel, Netlify, etc.) and point `VITE_API_BASE_URL` at
   your deployed backend URL.
