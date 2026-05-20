import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { HTTP_STATUS } from '../constants/httpStatus';
import { RoleName } from '../constants/roles';
import { ApiError } from '../utils/ApiError';

type AuthTokenPayload = {
  sub: string;
  email: string;
  roles: RoleName[];
};

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Missing bearer token'));
    return;
  }

  try {
    const decoded = jwt.verify(header.slice(7), env.jwtAccessSecret) as AuthTokenPayload;
    req.user = {
      id: Number(decoded.sub),
      email: decoded.email,
      roles: decoded.roles
    };
    next();
  } catch {
    next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid or expired token'));
  }
}
