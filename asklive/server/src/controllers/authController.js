import bcrypt from "bcrypt";
import User from "../models/User.js";
import {
  createAccessToken,
  createRefreshToken,
  hashRefreshToken,
  verifyRefreshToken,
} from "../utils/tokens.js";
import { serializeUser } from "../utils/serializers.js";

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function issueTokens(user) {
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  user.refreshTokenHash = hashRefreshToken(refreshToken);
  await user.save();

  return { accessToken, refreshToken };
}

export async function register(request, response, next) {
  try {
    const { name, email, password, role } = request.body;

    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 50) {
      return response.status(400).json({ error: "Name must be between 2 and 50 characters" });
    }
    if (typeof email !== "string" || !isValidEmail(email.trim())) {
      return response.status(400).json({ error: "A valid email is required" });
    }
    if (typeof password !== "string" || password.length < 8 || password.length > 72) {
      return response.status(400).json({ error: "Password must be between 8 and 72 characters" });
    }
    if (!["host", "audience"].includes(role)) {
      return response.status(400).json({ error: "Registration role must be host or audience" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return response.status(409).json({ error: "An account with that email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role,
    });

    const tokens = await issueTokens(user);
    return response.status(201).json({
      user: serializeUser(user),
      ...tokens,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(request, response, next) {
  try {
    const { email, password } = request.body;

    if (typeof email !== "string" || typeof password !== "string") {
      return response.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return response.status(401).json({ error: "Invalid email or password" });
    }

    const tokens = await issueTokens(user);
    return response.json({
      user: serializeUser(user),
      ...tokens,
    });
  } catch (error) {
    next(error);
  }
}

export async function refresh(request, response, next) {
  try {
    const { refreshToken } = request.body;
    if (typeof refreshToken !== "string" || !refreshToken) {
      return response.status(400).json({ error: "Refresh token is required" });
    }

    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch (error) {
      return response.status(401).json({ error: "Invalid or expired refresh token" });
    }

    const user = await User.findById(payload.sub);
    if (!user || user.refreshTokenHash !== hashRefreshToken(refreshToken)) {
      return response.status(401).json({ error: "Refresh token is no longer valid" });
    }

    const tokens = await issueTokens(user);
    return response.json({
      user: serializeUser(user),
      ...tokens,
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(request, response, next) {
  try {
    request.user.refreshTokenHash = null;
    await request.user.save();
    return response.json({ message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
}

export function me(request, response) {
  response.json({ user: serializeUser(request.user) });
}
