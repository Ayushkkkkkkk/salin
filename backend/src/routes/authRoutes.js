import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/errors.js";
import { requireString } from "../utils/validators.js";

const router = express.Router();

function buildAuthResponse(user) {
  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "1d"
  });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  };
}

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    requireString(name, "name");
    requireString(email, "email");
    requireString(password, "password");

    if (password.length < 6) {
      throw new ApiError(400, "Password must be at least 6 characters");
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() }
    });

    if (existingUser) {
      throw new ApiError(409, "Email already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        role: "USER"
      }
    });

    res.status(201).json(buildAuthResponse(user));
  } catch (error) {
    next(error);
  }
});

router.post("/user/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    requireString(email, "email");
    requireString(password, "password");

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() }
    });

    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email or password");
    }
    if (user.role !== "USER") {
      throw new ApiError(403, "Please use admin login for this account");
    }

    res.json(buildAuthResponse(user));
  } catch (error) {
    next(error);
  }
});

router.post("/admin/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    requireString(email, "email");
    requireString(password, "password");

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() }
    });

    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email or password");
    }
    if (user.role !== "ADMIN") {
      throw new ApiError(403, "Admin account required");
    }

    res.json(buildAuthResponse(user));
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    requireString(email, "email");
    requireString(password, "password");

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() }
    });

    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email or password");
    }

    res.json(buildAuthResponse(user));
  } catch (error) {
    next(error);
  }
});

export default router;
