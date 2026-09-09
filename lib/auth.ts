import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'prepai-production-grade-jwt-secret-key-2026';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signJwtToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyJwtToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export async function getSessionUser(req: NextRequest) {
  let token: string | undefined;

  // 1. Check Authorization header
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  }

  // 2. Check Cookie
  if (!token) {
    token = req.cookies.get('prepai_token')?.value;
  }

  if (!token) {
    return null;
  }

  const payload = verifyJwtToken(token);
  if (!payload || !payload.userId) {
    return null;
  }

  const user = await db.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      college: true,
      degree: true,
      branch: true,
      gradYear: true,
      streak: true,
      lastActiveDate: true,
      createdAt: true,
    },
  });

  return user;
}

export async function requireAuth(req: NextRequest, requiredRole?: 'STUDENT' | 'ADMIN') {
  const user = await getSessionUser(req);
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { success: false, error: 'Unauthorized. Please login to access this resource.' },
        { status: 401 }
      ),
    };
  }

  if (requiredRole && user.role !== requiredRole && user.role !== 'ADMIN') {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { success: false, error: 'Forbidden. Insufficient permissions.' },
        { status: 403 }
      ),
    };
  }

  return { user, errorResponse: null };
}
