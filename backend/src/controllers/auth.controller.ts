import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import { z } from 'zod';
import { withTransaction } from '../config/db';
import { env } from '../config/env';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ROLES, RoleName } from '../constants/roles';
import { createUser, findRefreshToken, findUserByEmail, saveRefreshToken } from '../models/auth.model';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';

export const signupSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8),
    fullName: z.string().min(2).max(100),
    roles: z.array(z.nativeEnum(ROLES)).optional()
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1)
  })
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(20)
  })
});

async function issueTokens(userId: number, email: string, roles: RoleName[]) {
  const safeRoles = roles.map((role) => (role === ROLES.COMPLIANCE ? ROLES.AUDITOR : role));
  const payload = { sub: String(userId), email, roles: safeRoles };
  const accessToken = jwt.sign(payload, env.jwtAccessSecret, { expiresIn: env.jwtAccessExpiresIn } as SignOptions);
  const refreshToken = jwt.sign({ sub: String(userId) }, env.jwtRefreshSecret, { expiresIn: env.jwtRefreshExpiresIn } as SignOptions);

  await saveRefreshToken(userId, refreshToken, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));

  return { accessToken, refreshToken, tokenType: 'Bearer', roles: safeRoles };
}

export const signup = async (req: Request, res: Response): Promise<void> => {
  const existingUser = await findUserByEmail(req.body.email);
  if (existingUser) {
    throw new ApiError(HTTP_STATUS.CONFLICT, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const roles = [ROLES.INVESTOR];

  const user = await withTransaction((client) =>
    createUser(client, {
      email: req.body.email,
      fullName: req.body.fullName,
      passwordHash,
      roles
    })
  );

  res.status(HTTP_STATUS.CREATED).json(new ApiResponse(await issueTokens(user.id, user.email, user.roles), 'Signup successful'));
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const user = await findUserByEmail(req.body.email);
  const passwordMatches = user ? await bcrypt.compare(req.body.password, user.password_hash) : false;

  if (!user || !user.is_active || !passwordMatches) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid credentials');
  }

  res.status(HTTP_STATUS.OK).json(new ApiResponse(await issueTokens(user.id, user.email, user.roles), 'Login successful'));
};

export const refresh = async (req: Request, res: Response): Promise<void> => {
  const decoded = jwt.verify(req.body.refreshToken, env.jwtRefreshSecret) as { sub: string };
  const storedToken = await findRefreshToken(req.body.refreshToken);

  if (!storedToken || storedToken.user_id !== Number(decoded.sub)) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid refresh token');
  }

  res.status(HTTP_STATUS.OK).json(new ApiResponse(await issueTokens(storedToken.user_id, storedToken.email, storedToken.roles), 'Token refreshed'));
};
