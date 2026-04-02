import * as jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';
import { connectToDatabase } from './mongodb';
import User from '@/models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey1234567890';

export async function signToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });
}

export async function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as { id: string, role: string, status: string };
  } catch {
    return null;
  }
}

export async function getUserFromRequest(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  if (!token) return null;
  const decoded = await verifyToken(token);
  if (!decoded) return null;
  
  await connectToDatabase();
  const user = await User.findById(decoded.id).lean();
  if (!user || user.status === 'inactive') return null;

  return user;
}

export function hasRole(user: any, roles: string[]) {
  if (!user) return false;
  return roles.includes(user.role);
}
