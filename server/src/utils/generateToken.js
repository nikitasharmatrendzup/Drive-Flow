import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Signs a JWT containing the user ID and role.
 */
export const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
};

/**
 * Verifies a JWT and returns its decoded payload.
 */
export const verifyToken = (token) => {
  return jwt.verify(token, env.jwtSecret);
};
