# Full Stack Job Portal

A full-stack web application connecting candidates and recruiters. Candidates can search, filter, and apply for jobs. Recruiters can post jobs, manage listings, and accept or reject applicants — with automatic email notifications on every status update.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | Clerk |
| Email Notifications | Nodemailer (Ethereal for dev) |

---

## ✨ Features

**Candidate**
- Browse, search, and filter jobs by title, location, and experience level
- Paginated job listings (server-side)
- View full job details
- One-click job applications (Clerk-authenticated)
- Track application status (Pending / Accepted / Rejected)

**Recruiter**
- Post new job listings
- Manage and delete own job postings
- View all applicants per job
- Accept or Reject candidates
- Automatic email sent to candidate on status change

---

## 🏗 Architecture

```
Client (React/Vite)
    └── services/api.js (Axios, reads VITE_API_URL)
            └── Express REST API (Node.js)
                    ├── /api/jobs     → Jobs Router
                    └── /api/applications → Applications Router
                            └── MongoDB (Mongoose)
                            └── Nodemailer (email notifications)
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Clerk account ([clerk.com](https://clerk.com))
- Ethereal email for testing ([ethereal.email](https://ethereal.email))

### 1. Clone the repo

```bash
git clone https://github.com/your-username/job-portal.git
cd job-portal
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create `server/.env`:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
CLERK_SECRET_KEY=your_clerk_secret_key
EMAIL_HOST=smtp.ethereal.email
EMAIL_PORT=587
EMAIL_USER=your_ethereal_user
EMAIL_PASS=your_ethereal_password
```

```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_API_URL=http://localhost:5001/api
```

```bash
npm run dev
```

---

## 📸 Screenshots

> Add screenshots to the `/screenshots` folder and reference them here.

---

## 🔮 Future Improvements

- Resume upload for candidates
- Company profile pages
- Real-time notifications (Socket.io)
- Admin analytics dashboard
- Deploy to Vercel (frontend) + Render (backend)
