import { randomBytes, scrypt as _scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { sign, verify, VerifyErrors } from 'jsonwebtoken';
import { User } from './models/User';

const scrypt = promisify(_scrypt);

// Password hashing
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const hash = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}.${hash.toString('hex')}`;
}

export async function comparePasswords(
  storedPassword: string,
  suppliedPassword: string
): Promise<boolean> {
  try {
    const [salt, storedHash] = storedPassword.split('.');
    const hash = (await scrypt(suppliedPassword, salt, 64)) as Buffer;
    
    // Use timingSafeEqual to prevent timing attacks
    const storedHashBuffer = Buffer.from(storedHash, 'hex');
    return timingSafeEqual(hash, storedHashBuffer);
  } catch (error) {
    console.error('Error comparing passwords:', error);
    return false;
  }
}

// JWT Token generation and verification
type JwtPayload = string | object | Buffer;

export function generateToken(
  payload: JwtPayload,
  expiresIn: string | number = '1d'
): string {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  
  const secret = process.env.JWT_SECRET;
  const options = {
    expiresIn,
    algorithm: 'HS256' as const
  };
  
  return sign(payload, secret, options);
}

export function verifyToken<T = any>(token: string): Promise<{ payload: T | null; expired: boolean }> {
  return new Promise((resolve) => {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined in environment variables');
    }
    
    verify(token, process.env.JWT_SECRET, (err: VerifyErrors | null, decoded) => {
      if (err) {
        if (err.name === 'TokenExpiredError') {
          return resolve({ payload: null, expired: true });
        }
        return resolve({ payload: null, expired: false });
      }
      return resolve({ payload: decoded as T, expired: false });
    });
  });
}

// Session helpers
export async function getCurrentUser(sessionToken?: string) {
  if (!sessionToken) return null;
  
  try {
    const { payload } = await verifyToken<{ id: string }>(sessionToken);
    if (!payload) return null;
    
    const user = await User.findById(payload.id).select('-password -__v');
    return user ? user.toObject() : null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

export async function getSession(sessionToken?: string) {
  const user = await getCurrentUser(sessionToken);
  return { user };
}

// Generate random tokens for email verification and password reset
export function generateTokenString(bytes = 32): string {
  return randomBytes(bytes).toString('hex');
}

export function generateVerificationToken(): { token: string; expiresAt: Date } {
  const token = generateTokenString();
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours from now
  return { token, expiresAt };
}

export function generatePasswordResetToken(): { token: string; expiresAt: Date } {
  const token = generateTokenString();
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour from now
  return { token, expiresAt };
}

// Check if a token is expired
export function isTokenExpired(expiresAt: Date): boolean {
  return new Date() > expiresAt;
}

// Validate email format
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
