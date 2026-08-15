const adminMiddleware = (req, res, next) => {
  try {
    // Check if user exists
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized: No user data" });
    }

    // Allow both ADMIN and SUPERADMIN
    if (req.user.role !== "ADMIN" && req.user.role !== "SUPERADMIN") {
      return res.status(403).json({ message: "Forbidden: Admin access only" });
    }

    // If valid → continue
    next();
  } catch (error) {
    console.error("Admin Middleware Error:", error);
    return res.status(500).json({ message: "Server error in admin middleware" });
  }
};

module.exports = adminMiddleware;