import jwt, { type SignOptions } from 'jsonwebtoken';
import { config } from '../config';

export interface TokenPayload {
  userId: number;
}

export function signAccessToken(payload: TokenPayload): string {
  const options: SignOptions = { expiresIn: config.jwtAccessExpiry };
  return jwt.sign(payload, config.jwtSecret, {
    ...options,
  });
}

export function signRefreshToken(payload: TokenPayload): string {
  const options: SignOptions = { expiresIn: config.jwtRefreshExpiry };
  return jwt.sign(payload, config.jwtSecret, {
    ...options,
  });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, config.jwtSecret) as TokenPayload;
}
