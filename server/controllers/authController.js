import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const jwtSecret = () => process.env.JWT_SECRET || "dev-insecure-secret";

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, jwtSecret(), {
    expiresIn: "7d",
  });
}

export async function register(req, res) {
  try {
    const { name, email, password, location, deviceId, hourlyRate } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "name, email, and password are required" });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: "Email already registered" });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hash,
      location: location || "Safe-City-Central",
      deviceId: deviceId || undefined,
      hourlyRate: hourlyRate != null ? Number(hourlyRate) : 50,
    });
    const token = signToken(user);
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location,
        hourlyRate: user.hourlyRate,
        deviceId: user.deviceId,
      },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "email and password required" });
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location,
        hourlyRate: user.hourlyRate,
        deviceId: user.deviceId,
      },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
