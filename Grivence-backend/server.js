const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const dotenv = require("dotenv");
const rateLimit = require("express-rate-limit");
const reportRoutes = require("./routes/reportRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const http = require("http");
const { Server } = require("socket.io");

// Load .env from the same folder as server.js (backend root)
dotenv.config({ path: path.join(__dirname, ".env") });

const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const adminRoutes = require("./routes/adminRoutes");
const chatRoutes = require("./routes/chatRoutes");
const { sequelize } = require("./models");
const app = express();

// Allowed frontend origin(s): comma-separated in FRONTEND_URL for prod,
// defaults to the local CRA dev server.
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
};

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Rate limiter: protect complaint creation and AI chat from abuse
// Allows up to 20 requests per minute per IP — sufficient for normal concurrent use
const complaintLimiter = rateLimit({
  windowMs: 60 * 1000,  // 1 minute
  max: 20,
  message: { message: "Too many requests from this IP. Please wait a moment before trying again." },
  standardHeaders: true,
  legacyHeaders: false,
});

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,  // 1 minute
  max: 30,
  message: { message: "AI chat rate limit reached. Please wait a moment." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Auth is unauthenticated by definition, so it needs its own tight limiter
// against credential stuffing / brute force.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { message: "Too many attempts. Please try again in a few minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", complaintLimiter, postRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/chat", chatLimiter, chatRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/complaints", complaintRoutes);

app.get("/", (req, res) => {
  res.send("API is running...");
});

// Health check (DB connection verified at startup)
app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "API and MySQL connected" });
});

const PORT = process.env.PORT || 5000;

if (!process.env.DB_PASSWORD || String(process.env.DB_PASSWORD).trim() === "") {
  console.error("MySQL connection failed: DB_PASSWORD is not set in .env");
  console.error("Add this to your .env file in the backend folder:");
  console.error("  DB_HOST=localhost");
  console.error("  DB_PORT=3306");
  console.error("  DB_NAME=grievance_db");
  console.error("  DB_USER=root");
  console.error("  DB_PASSWORD=your_mysql_password");
  process.exit(1);
}

sequelize
  .authenticate()
  .then(() => {
    console.log("MySQL connected");
   const server = http.createServer(app);

const io = new Server(server, {

  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT"],
  },

});

app.set("io", io);

io.on("connection", (socket) => {

  console.log("User connected");

  socket.on("disconnect", () => {

    console.log("User disconnected");
  });
});

server.listen(PORT, () => {

  console.log(
    `Server running on port ${PORT}`
  );
});
  })
  .catch((err) => {
    console.error("MySQL connection failed:", err.message);
    if (err.message.includes("using password: NO")) {
      console.error("Tip: Make sure .env has DB_PASSWORD=your_actual_mysql_password (no quotes, no spaces around =)");
    }
    process.exit(1);
  });
