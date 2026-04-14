# 🌹 Smart Canteen - Pre-Order System

A full-stack PWA for canteen pre-ordering with a **black rose theme**.

## Tech Stack
- **Frontend**: React 18 + Vite + PWA (vite-plugin-pwa)
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (Neon / Supabase / Render Postgres)
- **Deployment**: Render.com

---

## 🚀 Local Development

### Prerequisites
- Node.js 18+
- PostgreSQL database (local or Neon free tier)

### 1. Clone & Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET
npm run dev
```

### 2. Setup Frontend
```bash
cd frontend
npm install
# Create frontend/.env.local:
# VITE_API_URL=http://localhost:5000/api
npm run dev
```

Frontend runs on http://localhost:5173
Backend runs on http://localhost:5000

---

## ☁️ Deploy to Render

### Option A: Auto-deploy with render.yaml (Recommended)
1. Push project to GitHub
2. Go to [render.com](https://render.com) → New → Blueprint
3. Connect your GitHub repo
4. Render reads `render.yaml` and sets up everything automatically
5. Wait ~5 minutes for first deploy

### Option B: Manual Deploy
1. Create a **PostgreSQL** database on Render (free tier)
2. Create a **Web Service** for backend:
   - Root Dir: `backend`
   - Build: `npm install`
   - Start: `npm start`
   - Env vars: `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, `NODE_ENV=production`
3. Create a **Static Site** for frontend:
   - Root Dir: `frontend`
   - Build: `npm install && npm run build`
   - Publish Dir: `dist`
   - Env var: `VITE_API_URL=https://your-backend.onrender.com/api`
   - Rewrite rule: `/* → /index.html`

---

## 🔐 Default Admin Account
```
Email: admin@canteen.com
Password: password
```
> ⚠️ Change this in production!

---

## 📱 PWA Installation
- **Android**: Open in Chrome → "Add to Home Screen" banner
- **iOS**: Open in Safari → Share → "Add to Home Screen"

---

## 🗂️ Project Structure
```
smart-canteen/
├── backend/
│   ├── src/
│   │   ├── db/index.js          # PostgreSQL + schema init
│   │   ├── middleware/auth.js   # JWT middleware
│   │   ├── routes/
│   │   │   ├── auth.js          # Register, Login, Me
│   │   │   ├── menu.js          # Menu CRUD
│   │   │   └── orders.js        # Order management
│   │   └── server.js            # Express entry
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/index.js         # Axios API client
│   │   ├── context/
│   │   │   ├── AuthContext.jsx  # Auth state
│   │   │   └── CartContext.jsx  # Cart state
│   │   ├── components/
│   │   │   ├── TopBar.jsx
│   │   │   ├── BottomNav.jsx
│   │   │   ├── MenuCard.jsx
│   │   │   └── OrderCard.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── MenuPage.jsx
│   │   │   ├── CartPage.jsx
│   │   │   ├── OrdersPage.jsx
│   │   │   ├── OrderDetailPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── AdminPage.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css            # Black rose theme
│   ├── vite.config.js           # Vite + PWA config
│   └── package.json
│
├── render.yaml                  # One-click Render deploy
└── README.md
```

---

## ✨ Features
| Feature | Details |
|---|---|
| Auth | JWT, bcrypt password hashing |
| Menu | Categories, availability, veg/non-veg |
| Cart | Persistent (localStorage), qty controls |
| Orders | Pre-order flow with payment options |
| Tracking | Live status: Confirmed → Preparing → Ready → Done |
| Estimated Time | Dynamic prep time from menu items |
| Admin | Stats, order status control, menu CRUD |
| PWA | Installable, offline menu caching, splash screen |
| Theme | Black Rose - dark crimson aesthetic |
