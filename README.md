# Online Voting System - Full Stack B.Tech CSE Project

A secure, role-based, end-to-end Online Voting System built with **React.js, Node.js, Express.js, MySQL, JWT, and bcrypt**.

## 📌 Technology Stack
- **Frontend**: React.js 18, React Router v6, Axios, Responsive Modern CSS, Context API.
- **Backend**: Node.js v22+, Express.js (Layered Architecture: Routes → Controllers → Services → Models → MySQL).
- **Database**: MySQL 8.0+ (InnoDB, Foreign Key Cascades, `UNIQUE` composite constraints, ACID Transactions).
- **Security**: JWT (Stateless authentication), bcryptjs (Salted password hashing, cost factor 10), CORS, Parameterized SQL queries (preventing SQL Injection).

---

## 📂 Project Architecture

```
online-voting-system/
├── database/
│   └── schema.sql                # Complete MySQL DDL, sample data & 20 viva queries
├── backend/
│   ├── config/
│   │   └── db.js                 # MySQL2 connection pool with keep-alive
│   ├── controllers/
│   │   ├── authController.js     # Auth request handling & validation responses
│   │   ├── adminController.js    # Voter, Election & Candidate management
│   │   ├── voteController.js     # Secure vote casting & vote status
│   │   └── resultController.js   # Aggregated results & turnout stats
│   ├── services/
│   │   ├── authService.js        # Business logic for registration & login
│   │   ├── adminService.js       # Admin logic & dashboard counters
│   │   ├── voteService.js        # Voting business rules & concurrency handling
│   │   └── resultService.js      # Results computation & tie-breaking logic
│   ├── models/
│   │   ├── userModel.js          # Direct MySQL queries for users
│   │   ├── electionModel.js      # Queries for elections & stats
│   │   ├── candidateModel.js     # Queries for candidates
│   │   ├── voteModel.js          # Transactional vote casting & duplicate checks
│   │   └── resultModel.js        # SQL aggregation queries for results
│   ├── routes/
│   │   ├── healthRoutes.js       # GET /api/health
│   │   ├── authRoutes.js         # /api/auth/*
│   │   ├── adminRoutes.js        # /api/admin/* (Protected: ADMIN only)
│   │   ├── voterRoutes.js        # /api/voter/* (Protected: VOTER / ADMIN)
│   │   └── resultRoutes.js       # /api/elections/*
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT Bearer token verification
│   │   ├── roleMiddleware.js     # Role-based access control (RBAC)
│   │   ├── validate.js           # Request payload validation
│   │   └── errorHandler.js       # 404 & global MySQL/JWT error handler
│   ├── utils/
│   │   ├── apiResponse.js        # Uniform JSON response structure
│   │   └── jwt.js                # Token signing & verification helpers
│   ├── .env                      # Environment configuration
│   ├── package.json
│   └── server.js                 # Express server bootstrap
└── frontend/
    ├── src/
    │   ├── api/axios.js          # Axios client with JWT interceptor & 401 redirect
    │   ├── context/AuthContext.jsx # Global auth state & user session
    │   ├── components/common/    # Navbar, Footer, ProtectedRoute, AdminRoute
    │   ├── pages/
    │   │   ├── Home.jsx          # Public landing page
    │   │   ├── auth/             # Login & Register pages
    │   │   ├── voter/            # Dashboard, Active Elections, Vote Casting, Receipt, Results, Profile
    │   │   └── admin/            # Dashboard, Voters CRUD, Elections CRUD, Candidate CRUD
    │   ├── App.jsx               # React Router config
    │   ├── index.css             # Modern clean UI styles
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Quick Setup & Execution Guide

### 1. Database Setup (MySQL)
Open MySQL CLI or MySQL Workbench:
```bash
mysql -u root -p < database/schema.sql
```
This creates `online_voting_db` with all tables, constraints, indexes, sample elections, and default users.

### 2. Backend Setup
```bash
cd backend
npm install
npm run dev
```
Backend will start on `http://localhost:5000`. Test health:
```bash
curl http://localhost:5000/api/health
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend will run on `http://localhost:5173`.

---

## 🔑 Default Credentials for Viva & Testing

| Role | Email | Password | Voter ID Card |
|---|---|---|---|
| **ADMIN** | `admin@gmail.com` | `Admin@123` | `ADMIN-001` |
| **VOTER** | `aarav@gmail.com` | `Voter@123` | `VOTE-1001` |
| **VOTER** | `priya@gmail.com` | `Voter@123` | `VOTE-1002` |

---

## 🔒 Crucial Security Mechanisms

1. **One-Person-One-Vote Prevention**:
   - **Database Level**: `CONSTRAINT uk_voter_election UNIQUE (voter_id, election_id)` in the `votes` table prevents duplicate entries even under concurrent race conditions.
   - **Application Level**: Handled inside an atomic MySQL `TRANSACTION` with `FOR UPDATE` lock.
2. **Stateless JWT Authentication**: Tokens contain `id`, `email`, and `role`. Verified on every request by `authMiddleware.js`.
3. **No Voter Identity Exposure in Results**: Result queries only group by candidate, never returning `voter_id` or voter identities.
