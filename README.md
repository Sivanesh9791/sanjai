# 🌿 EcoTrack — Waste Management System
## Node.js Backend + HTML Frontend

---

## 📁 Project Structure

```
ecotrack/
├── backend/
│   ├── server.js        ← Express API server
│   └── package.json     ← Node.js dependencies
└── frontend/
    └── index.html       ← Frontend (served by backend)
```

---

## 🚀 Setup & Run

### Step 1 — Install Node.js dependencies
```bash
cd backend
npm install
```

### Step 2 — Start the server
```bash
node server.js
# or for auto-reload during development:
npx nodemon server.js
```

### Step 3 — Open in browser
```
http://localhost:3000
```

---

## 📡 REST API Endpoints

| Method | Endpoint           | Description                        |
|--------|--------------------|------------------------------------|
| GET    | /api/health        | Server health check                |
| GET    | /api/dashboard     | Stats, weekly chart, category data |
| GET    | /api/records       | All waste records (with filters)   |
| GET    | /api/records/:id   | Single record by ID                |
| POST   | /api/records       | Create new waste entry             |
| PUT    | /api/records/:id   | Update a record (status, etc.)     |
| DELETE | /api/records/:id   | Delete a record                    |
| GET    | /api/alerts        | Dynamic alerts from data           |
| GET    | /api/settings      | Organization settings              |
| PUT    | /api/settings      | Save organization settings         |

---

## 🔍 Query Filters (GET /api/records)

```
GET /api/records?dept=IT+Department
GET /api/records?status=high
GET /api/records?cat=Hazardous
GET /api/records?search=recycling
```

---

## 📦 POST /api/records — Request Body

```json
{
  "employeeName": "Priya Sharma",   // required
  "employeeId":   "EMP-018",
  "dept":         "Cafeteria",      // required
  "cat":          "Organic",        // required
  "qty":          28.5,             // required
  "disposal":     "Composting",
  "date":         "2025-03-25",
  "priority":     "normal",
  "notes":        "Daily kitchen waste"
}
```

---

## 🔮 Next Steps (Production Upgrade)

- Replace in-memory array with **PostgreSQL** or **MongoDB**
- Add **JWT authentication** (login/logout)
- Add **file export** (CSV / PDF generation)
- Deploy backend to **Railway / Render / AWS**
- Connect a real database with **Prisma** or **Mongoose**
