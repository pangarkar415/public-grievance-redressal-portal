# MySQL Setup – Public Grievance Complaint System

## 1. Create database and tables

Run the schema in MySQL (command line, Workbench, or any client):

```bash
mysql -u root -p < database/schema.sql
```

Or open `schema.sql` and execute it. This will:

- Create database `grievance_db`
- Create tables: **users**, **departments**, **complaints**, **complaint_updates**
- Insert sample departments: Water Supply, Road & Transport, Electricity, Sanitation, Health, Other

## 2. Configure backend `.env`

In the project root (same folder as `server.js`), create or edit `.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=grievance_db
DB_USER=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_jwt_secret_here
PORT=5000
```

Replace `DB_USER`, `DB_PASSWORD`, and `JWT_SECRET` with your values.

## 3. Tables overview

| Table              | Purpose |
|--------------------|---------|
| **users**          | Login & register. `role`: CITIZEN, OFFICER, ADMIN. |
| **departments**    | Grievance categories (e.g. Water Supply, Electricity). |
| **complaints**     | Main grievance records (CRUD). Links to `users` and `departments`. |
| **complaint_updates** | Status history (PENDING → IN_PROGRESS → RESOLVED). |

After this, start the backend with `npm start` (or `node server.js`). The API will use MySQL.
