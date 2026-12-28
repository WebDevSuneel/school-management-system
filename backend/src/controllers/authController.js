import User from "../models/User.js";
import { signToken } from "../utils/token.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const publicUser = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  role: user.role
});

export const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, phone, password, role } = req.body;
  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ success: false, message: "First name, last name, email and password are required" });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
  }
  // Public signup intentionally cannot create administrators.
  const allowedRoles = ["teacher", "student", "parent"];
  const safeRole = allowedRoles.includes(role) ? role : "student";

  const existing = await User.findOne({ email: String(email).toLowerCase() });
  if (existing) return res.status(409).json({ success: false, message: "Email is already registered" });

  const user = await User.create({ firstName, lastName, email, phone, password, role: safeRole });
  res.status(201).json({
    success: true,
    message: "Account created",
    data: { user: publicUser(user), token: signToken(user._id) }
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required" });
  }
  const user = await User.findOne({ email: String(email).toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
  if (!user.isActive) return res.status(403).json({ success: false, message: "Account is disabled" });

  user.lastLoginAt = new Date();
  await user.save();
  res.json({ success: true, message: "Login successful", data: { user: publicUser(user), token: signToken(user._id) } });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: publicUser(req.user) } });
});
