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

## Quick Start (Any Laptop After Cloning from GitHub)

1. **Install dependencies** (installs `server/` dependencies automatically via `postinstall`):
   ```bash
   npm install
   ```

2. **Start the application right away**:
   ```bash
   npm start
   ```
   Open **`http://localhost:5050`** in your browser.
   - If `server/.env` is not present yet, the server automatically starts a built-in local MongoDB instance and seeds all menu items, accounts, and sample data so the project runs immediately.

3. **Connect to MongoDB Atlas (Recommended for persistent cloud storage)**:
   Copy `server/.env.example` to `server/.env`:
   ```bash
   cp server/.env.example server/.env
   ```
   Edit `server/.env` and set your MongoDB Atlas connection string (remember to URL-encode special characters like `@` as `%40` in passwords):
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/shrabanis_cafe?retryWrites=true&w=majority
   PORT=5050
   JWT_SECRET=your_secret_key
   USE_IN_MEMORY_DB=false
   ```
   > **College / Multi-Laptop Tip**: In MongoDB Atlas → **Network Access**, add `0.0.0.0/0` (or the new laptop's IP) so the laptop can reach the Atlas cluster from any Wi-Fi network.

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
