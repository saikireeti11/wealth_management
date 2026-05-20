import { RoleName } from '../constants/roles';

declare global {
  namespace Express {
    interface User {
      id: number;
      email: string;
      roles: RoleName[];
    }

    interface Request {
      user?: User;
      requestId?: string;
    }
  }
}

export {};
