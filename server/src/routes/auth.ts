import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User.js';
import { env } from '../config/env.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { buildHeatmapWindow, computeStreakDays } from '../utils/activity.js';

const router = Router();

function signToken(user: IUser): string {
  return jwt.sign(
    { userId: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] }
  );
}

function serializeUser(user: IUser) {
  const streakDays = computeStreakDays(user.activityLog);
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    streakDays,
    lastActiveDate: user.lastActiveDate ?? null,
    activityLog: user.activityLog,
    heatmap: buildHeatmapWindow(user.activityLog, 30),
  };
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body as {
      name?: string;
      email?: string;
      password?: string;
    };

    if (!name || !name.trim()) {
      throw new AppError('Full name is required.', 400);
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      throw new AppError('A valid email address is required.', 400);
    }
    if (!password || password.length < 6) {
      throw new AppError('Password must be at least 6 characters.', 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'student',
      streakDays: 0,
      activityLog: [],
    });

    const token = signToken(user);
    res.status(201).json({
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      throw new AppError('Email and password are required.', 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new AppError('Invalid email or password.', 401);
    }

    const computedStreak = computeStreakDays(user.activityLog);
    if (user.streakDays !== computedStreak) {
      user.streakDays = computedStreak;
      await user.save();
    }

    const token = signToken(user);
    res.json({
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      throw new AppError('User account not found.', 404);
    }

    const computedStreak = computeStreakDays(user.activityLog);
    if (user.streakDays !== computedStreak) {
      user.streakDays = computedStreak;
      await user.save();
    }

    res.json({ user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
});

export default router;
