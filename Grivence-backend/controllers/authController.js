const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { User } = require("../models");
const sendEmail = require("../services/emailService");

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour
const hashToken = (raw) => crypto.createHash("sha256").update(raw).digest("hex");

// At least 8 characters, and must include one uppercase, one lowercase, one number, one symbol.
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,}$/;
const PASSWORD_RULE_MESSAGE =
  "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a symbol.";

const registerUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !String(fullName).trim()) {
      return res.status(400).json({ message: "Full name is required." });
    }
    if (!email || !/^\S+@\S+\.\S+$/.test(String(email).trim())) {
      return res.status(400).json({ message: "A valid email is required." });
    }
    if (!password || !PASSWORD_RULE.test(String(password))) {
      return res.status(400).json({ message: PASSWORD_RULE_MESSAGE });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Public registration always creates a CITIZEN. Admin/Superadmin accounts
    // are provisioned separately (see adminRoutes) so this endpoint can never
    // be used to self-assign an elevated role.
    await User.create({
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      password: hashedPassword,
      role: "CITIZEN",
      departmentId: null,
    });

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error("Error registering user", err);
    res.status(500).json({ message: "Something went wrong" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

const user = await User.scope("withPassword").findOne({
  where: { email }
});

    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      {
        userId: user.userId,
        role: user.role,
        departmentId: user.departmentId
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        userId: user.userId,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        departmentId: user.departmentId
      },
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const genericMessage = { message: "If that email is registered, a password reset link has been sent." };

    if (!email || !String(email).trim()) {
      return res.status(400).json({ message: "Email is required." });
    }

    const user = await User.findOne({ where: { email: String(email).trim().toLowerCase() } });

    // Always return the same response whether or not the email exists,
    // so this endpoint can't be used to check which emails are registered.
    if (!user) {
      return res.json(genericMessage);
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    await user.update({
      resetPasswordToken: hashToken(rawToken),
      resetPasswordExpires: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    });

    const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:3000").split(",")[0].trim();
    const resetUrl = `${frontendUrl}/reset-password/${rawToken}`;

    await sendEmail(
      user.email,
      "Reset your Civic Pulse password",
      `Hello ${user.fullName},

We received a request to reset your password. Click the link below to choose a new one — it expires in 1 hour:

${resetUrl}

If you didn't request this, you can safely ignore this email; your password won't change.
`
    );

    res.json(genericMessage);
  } catch (err) {
    console.error("Error in forgotPassword:", err);
    res.status(500).json({ message: "Something went wrong" });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || !PASSWORD_RULE.test(String(password))) {
      return res.status(400).json({ message: PASSWORD_RULE_MESSAGE });
    }
    if (!token) {
      return res.status(400).json({ message: "Invalid or expired reset link." });
    }

    const user = await User.scope("withResetToken").findOne({
      where: { resetPasswordToken: hashToken(token) },
    });

    if (!user || !user.resetPasswordExpires || user.resetPasswordExpires.getTime() < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired reset link." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await user.update({
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpires: null,
    });

    res.json({ message: "Password updated. You can now log in with your new password." });
  } catch (err) {
    console.error("Error in resetPassword:", err);
    res.status(500).json({ message: "Something went wrong" });
  }
};

module.exports = { registerUser, loginUser, forgotPassword, resetPassword };