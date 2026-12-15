# Shrabani's Cafe (`শ্রাবণীর ক্যাফে`) — Full-Stack Web Application

A full-stack Kolkata heritage cafe web application built for a college semester project using:
- **Frontend (`client/`)**: AngularJS 1.8 (`ngAnimate`), Bootstrap 5.3, Bootstrap Icons, custom CSS animations
- **Backend (`server/`)**: Node.js + Express.js + JWT Authentication (`bcryptjs`, `jsonwebtoken`)
- **Database (`server/models/`)**: MongoDB Atlas via Mongoose (`User`, `MenuItem`, `Order`, `Reservation`)

**Cafe Location**: `42B Hindustan Park, Ballygunge, Kolkata - 700029, West Bengal`

---

## Project Structure

```text
FSD-Restaurant/
├── client/                         # Frontend (AngularJS + Bootstrap + Assets)
│   ├── index.html
│   ├── css/
│   │   └── cafe-theme.css
│   ├── js/
│   │   ├── app.js
│   │   └── controllers/
│   │       ├── AuthPortalController.js
│   │       ├── CustomerController.js
│   │       └── AdminController.js
│   └── assets/
│       └── images/
│           ├── cafe-canopy-hall.jpg
│           ├── cafe-heritage-decor.jpg
│           ├── cafe-marigold-stairs.jpg
│           └── cafe-teal-mural.jpg
├── server/                         # Backend (Node.js + Express + MongoDB Atlas)
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── MenuItem.js
│   │   ├── Order.js
│   │   ├── Reservation.js
│   │   └── User.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── bookings.js
│   │   ├── menu.js
│   │   └── orders.js
│   ├── utils/
│   │   └── seed.js
│   ├── test/
│   │   └── api.test.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── package.json                    # Root convenience scripts forwarding to server/
└── README.md
```

---

## Setup & Running with MongoDB Atlas

1. **Install backend dependencies** (either from root or inside `server/`):
   ```bash
   npm run install:server
   # or: cd server && npm install
   ```

2. **Configure MongoDB Atlas**:
   Copy `server/.env.example` to `server/.env`:
   ```bash
   cp server/.env.example server/.env
   ```
   Edit `server/.env` and paste your MongoDB Atlas connection string into `MONGODB_URI`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/shrabanis_cafe?retryWrites=true&w=majority
   PORT=5000
   JWT_SECRET=your_secret_key
   USE_IN_MEMORY_DB=false
   ```

3. **Start the server**:
   ```bash
   npm start
   # or: cd server && npm start
   ```
   Open `http://localhost:5000` in your browser.

> **Offline / Quick Demo Mode**: If you want to preview the app locally without configuring Atlas first, set `USE_IN_MEMORY_DB=true` in `server/.env` and run `npm start`.

---

## Default Seeded Credentials

- **Admin Login**: `admin@shrabaniscafe.in` / `admin123`
- **Sample Guest Login**: `arjun@kolkata.in` / `customer123` (or register a brand-new customer account on the first screen)

---

## Running Automated API Tests

```bash
npm test
# or: cd server && npm test
```
