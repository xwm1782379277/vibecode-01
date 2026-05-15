import type { SignOptions } from 'jsonwebtoken';

const jwtAccessExpiry: SignOptions['expiresIn'] = '15m';
const jwtRefreshExpiry: SignOptions['expiresIn'] = '7d';

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  jwtAccessExpiry,
  jwtRefreshExpiry,
  bcryptRounds: 12,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
