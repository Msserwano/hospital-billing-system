import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-development-only';

export interface AuthUser {
  id: number;
  username: string;
  role: string;
  name: string;
}

export async function getAuthUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) return null;

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
      return decoded;
    } catch (err) {
      return null;
    }
  } catch (error) {
    return null;
  }
}

export async function checkRole(allowedRoles: string[]) {
  const user = await getAuthUser();
  if (!user) return false;
  return allowedRoles.includes(user.role);
}
