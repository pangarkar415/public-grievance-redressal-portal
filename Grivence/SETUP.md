# Grivence Project – Setup on a New System

## 1. Prerequisites (install these first)

- **Node.js** (v16 or v18+). Download from https://nodejs.org/ (LTS).
- **npm** (comes with Node.js).
- **MySQL** (v5.7 or v8). Install and start the MySQL server. Create a database named `grievance_db` (or use the name you set in `.env`).

---

## 2. Frontend (Grivence)

### Libraries (installed via npm)

From the project root you have two folders: **Grivence** (frontend) and **Grivence-backend** (backend).

**Frontend dependencies** (in `Grivence/package.json`):

- react, react-dom
- react-router-dom
- react-scripts (Create React App)
- axios
- @testing-library/* (for tests)
- web-vitals

### Install steps

```bash
cd Grivence
npm install
```

**Note:** If `npm install` fails because of the `"room_sync": "file:"` entry in `package.json`, remove that line from `package.json` (it is not used by the app) and run `npm install` again.

### Run frontend

```bash
npm start
```

Runs at **http://localhost:3000** by default.

---

## 3. Backend (Grivence-backend)

### Libraries (installed via npm)

**Backend dependencies** (in `Grivence-backend/package.json`):

- express
- cors
- dotenv
- bcryptjs
- jsonwebtoken
- mysql2
- sequelize
- multer

### Install steps

```bash
cd Grivence-backend
npm install
```

### Environment variables

Create a file **`.env`** in the **Grivence-backend** folder (same folder as `server.js`) with:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=grievance_db
DB_USER=root
DB_PASSWORD=your_mysql_password_here
JWT_SECRET=your_secret_phrase_for_jwt_tokens
PORT=5000
```

- Replace `your_mysql_password_here` with your MySQL password.
- Replace `your_secret_phrase_for_jwt_tokens` with a long random string (e.g. 32+ characters).
- Create the database in MySQL: `CREATE DATABASE grievance_db;` (or use your preferred tool). Tables are created by Sequelize when the app runs (if you use sync) or via migrations.

### Run backend

```bash
node server.js
```

Runs at **http://localhost:5000** by default.

---

## 4. Summary – What to install

| What | Where | Command / Action |
|------|--------|-------------------|
| Node.js (includes npm) | System | Install from nodejs.org |
| MySQL | System | Install and start MySQL; create DB `grievance_db` |
| Frontend dependencies | `Grivence/` | `npm install` |
| Backend dependencies | `Grivence-backend/` | `npm install` |
| Backend config | `Grivence-backend/.env` | Create file with DB_*, JWT_SECRET, PORT |

---

## 5. Run the full app

1. Start **MySQL**.
2. In a terminal: `cd Grivence-backend` → `node server.js`.
3. In another terminal: `cd Grivence` → `npm start`.
4. Open **http://localhost:3000** in the browser. The frontend is configured to call the API at **http://localhost:5000**.

---

## 6. Optional – Fix frontend package.json

If you see install errors in `Grivence`, open `Grivence/package.json` and remove the line:

```json
"room_sync": "file:",
```

Then run `npm install` again.
