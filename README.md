# AI Recruitment Platform

A production-ready MERN-stack (MongoDB, Express, React 19, Node.js) recruitment automation engine. It streamlines job listing posts, candidate application processing, interview scheduling pipelines, and notifications tracking.

---

## Folder Structure

```
AI-Recruitment-Platform/
│
├── backend/            # Express, Node.js, Mongoose & JWT Authentication
│   ├── src/
│   │   ├── config/     # Database, mailers & Cloudinary configs
│   │   ├── controllers/# Business logic controllers
│   │   ├── middleware/ # Auth, file upload & validation checks
│   │   ├── models/     # Mongoose database models
│   │   ├── routes/     # API path definitions
│   │   ├── services/   # Upload/deletion service adapters
│   │   ├── validators/ # Input data validation rules
│   │   ├── app.js
│   │   └── server.js
│   ├── .env            # Environment configuration
│   └── package.json
│
├── frontend/           # Vite, React 19, Tailwind CSS v4 & Recharts
│   ├── src/
│   │   ├── assets/
│   │   ├── components/ # Shared layouts, Sidebars, Navbars, Footers
│   │   ├── context/    # Auth and Notification contexts
│   │   ├── hooks/      # Custom React hooks
│   │   ├── layouts/    # Role-based secure layouts
│   │   ├── pages/      # Candidate, Employer, Admin & Public panels
│   │   ├── routes/     # Protected route checking & matrix
│   │   ├── services/   # Axios API client instances
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env            # Frontend API config
│   └── package.json
│
└── README.md
```

---

## Backend Setup

1. **Navigate to backend folder**:
   ```bash
   cd backend
   ```

2. **Configure environment variables (`backend/.env`)**:
   A template has been generated with defaults:
   - `PORT`: Server port (default `5000`)
   - `MONGODB_URI`: Local or MongoDB Atlas URI (default `mongodb://localhost:27017/ai-recruitment-platform`)
   - `JWT_SECRET`: Secret key for access token signing
   - `JWT_REFRESH_SECRET`: Secret key for session refreshes
   - `CLOUDINARY_CLOUD_NAME`/`KEY`/`SECRET`: Credentials for resume storage. *If missing or set to dummy, files will gracefully store locally inside `/uploads`.*
   - `EMAIL_USER`/`PASS`: Credentials for sending scheduling emails. *If missing, mailer will log email content to terminal.*

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Seed database (highly recommended)**:
   This populates your MongoDB instance with mock users (Admin, Employer, Candidate), company details, and initial job listings:
   ```bash
   npm run seed
   ```
   *Note: Add `"seed": "node src/seed.js"` to `scripts` in `backend/package.json` if needed, or run `node src/seed.js` directly.*

5. **Start server**:
   - Production mode: `npm start`
   - Development (Hot Reloading): `npm run dev`

---

## Frontend Setup

1. **Navigate to frontend folder**:
   ```bash
   cd frontend
   ```

2. **Verify configuration (`frontend/.env`)**:
   Ensure `VITE_API_URL` points to the backend server:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Start Vite development server**:
   ```bash
   npm run dev
   ```
   *Vite will start the client, usually accessible at `http://localhost:5173`.*

---

## Role-Based Credentials (Seeded Data)

If you ran the database seeding script (`npm run seed`), you can log in with:

| Portal Role | Email | Password | Features Accessible |
|---|---|---|---|
| **Admin** | `admin@recruitflow.com` | `admin123` | Moderate users and jobs, view registration analytics |
| **Employer** | `recruiter@recruitflow.com` | `recruiter123` | Post jobs, manage candidate pipelines, schedule interviews |
| **Candidate** | `candidate@recruitflow.com` | `candidate123` | Update experience/education, upload resume, apply/bookmark jobs |

---

## Tech Stack Overview

- **Frontend**: React 19, Tailwind CSS v4 (native Vite integration), React Router DOM v6, Axios (with automatic token refreshing interceptors), React Hook Form, Recharts, Framer Motion, Lucide Icons, React Hot Toast.
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT session cookies, bcrypt password hashing, Multer file processing, Cloudinary fallback handler, Nodemailer transporter, express-validator.
