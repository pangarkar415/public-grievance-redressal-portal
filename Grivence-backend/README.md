# Grievance Backend (Node + Express + MySQL)

Backend for the Public Grievance Complaint System. Uses **MySQL** (grievance_db) and **Sequelize**.

## 1. Environment

Copy `.env.example` to `.env` and set:

- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` – your MySQL connection
- `JWT_SECRET` – any long random string for signing tokens
- `PORT` – server port (default 5000)
- `FRONTEND_URL` – comma-separated origin(s) allowed to call this API (CORS + Socket.io). Defaults to `http://localhost:3000`.
- `EMAIL_USER` / `EMAIL_PASS` – Gmail account + app password used to send notification emails
- `GROQ_API_KEY` – for the AI assistant (free at https://console.groq.com/keys)
- `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` – for complaint attachment storage (free at https://cloudinary.com/console). Uploads fail with a clear error until these are set.

## 2. Install and run

```bash
cd Grivence-backend
npm install
npm start
```

You should see: `MySQL connected` and `Server running on port 5000`.

## 3. Check health

- **Browser/curl:** `http://localhost:5000/` → "API is running..."
- **API health:** `GET http://localhost:5000/api/health` → `{ "ok": true, "message": "API and MySQL connected" }`

## 4. API overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No (rate-limited) | Register (fullName, email, password) — always creates a CITIZEN |
| POST | `/api/auth/login` | No (rate-limited) | Login (email, password) → returns `token` |
| GET | `/api/auth/me` | Bearer | Current user |
| PUT | `/api/users/update-profile/:id` | Bearer | Update fullName/email (self only) |
| GET | `/api/users` | Bearer + Admin | List all users |
| PUT | `/api/admin/users/:id/role` | Bearer + Superadmin | Promote/demote a user's role |
| GET | `/api/posts/departments` | No | List departments |
| POST | `/api/posts/create` | Bearer | Create complaint |
| GET | `/api/posts/my-posts` | Bearer | My complaints |
| PUT | `/api/posts/update/:id` | Bearer | Update own complaint |
| DELETE | `/api/posts/delete/:id` | Bearer | Delete own complaint (Pending only) |
| GET | `/api/posts/explore` | Bearer | Other citizens' complaints (?status= & ?departmentId=) |
| GET / PUT | `/api/complaints`, `/api/complaints/:id/status` | Bearer + Admin | Admin complaints table + status updates |
| GET | `/api/reports/stats`, `/monthly`, `/priority` | Bearer + Admin | Dashboard report data |
| POST | `/api/upload/image` | Bearer | Upload an attachment to Cloudinary, returns `{ url }` |

Tables used: **users**, **departments**, **locations**, **complaints**, **complaint_updates**.

## 5. Seed departments (optional)

If `departments` is empty, insert from MySQL:

```sql
USE grievance_db;
INSERT INTO departments (department_name) VALUES
('Water Supply'), ('Road & Transport'), ('Electricity'), ('Sanitation'), ('Health'), ('Other');
```

## 6. Creating your first admin

Registration can only ever create a `CITIZEN` account — there's no way to self-assign a role from the signup form. To get your first admin:

1. Register a normal account through the app.
2. Run directly against MySQL:
   ```sql
   UPDATE users SET role = 'SUPERADMIN' WHERE email = 'you@example.com';
   ```
3. From then on, use `PUT /api/admin/users/:id/role` (superadmin-only) to promote/demote further users without touching the database.
