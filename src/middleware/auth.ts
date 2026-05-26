import { Request, Response, NextFunction } from 'express';

export interface AuthRequest extends Request {
  session: any;
}

export const authMiddleware = {
  // Check if user is authenticated
  requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
    if (req.session && req.session.userId) {
      return next();
    }
    res.redirect('/login');
  },

  // Redirect authenticated users away from login page
  redirectIfAuth(req: AuthRequest, res: Response, next: NextFunction) {
    if (req.session && req.session.userId) {
      return res.redirect('/');
    }
    next();
  },
};
