# Public Grievance Redressal Portal

A civic complaint-management platform: citizens file and track grievances,
department admins triage and resolve them.

- **`Grivence/`** — React frontend (Create React App)
- **`Grivence-backend/`** — Node/Express API on MySQL (Sequelize), with Socket.io
  realtime updates, email notifications, Cloudinary attachment storage, and a
  Groq-powered AI assistant.

## Quick start

See [`Grivence-backend/README.md`](Grivence-backend/README.md) for backend setup
(env vars, database schema, first-admin bootstrap) and
[`Grivence/README.md`](Grivence/README.md) for the frontend.

In short:

```bash
# 1. Database
mysql -u root -p < Grivence-backend/database/schema.sql

# 2. Backend
cd Grivence-backend
cp .env.example .env   # fill in DB, JWT, email, Groq, Cloudinary credentials
npm install
npm start

# 3. Frontend (new terminal)
cd Grivence
cp .env.example .env   # point REACT_APP_API_URL at the backend when deployed
npm install
npm start
```
