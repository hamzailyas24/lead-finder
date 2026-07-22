import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as userRepo from '../repositories/userRepository.js';
import { ApiError } from '../utils/asyncHandler.js';

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export async function register({ email, password, fullName }) {
  const existing = await userRepo.findByEmail(email);
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await userRepo.create({ email, passwordHash, fullName });
  return { user: userRepo.sanitize(user), token: signToken(user) };
}

export async function login({ email, password }) {
  const user = await userRepo.findByEmail(email);
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw new ApiError(401, 'Invalid email or password');

  return { user: userRepo.sanitize(user), token: signToken(user) };
}
