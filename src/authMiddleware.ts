import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { JwtPayload } from 'jsonwebtoken';

// Define a custom interface for our token payload
interface DecodedToken extends JwtPayload {
  userId: string;
  email: string;
}

// Extend the Express Request type to include our custom 'user' property
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
      };
    }
  }
}

export const protect = (req: Request, res: Response, next: NextFunction) => {
  let token: string | undefined;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // ✅ Extract token
      token = req.headers.authorization.split(' ')[1];
      if (!token) {
  return res.status(401).json({ message: 'Not authorized, no token.' });
}


      // ✅ Verify token → returns string | JwtPayload
      const decodedUnknown: unknown = jwt.verify(token, process.env.JWT_SECRET!);

      // ✅ Narrow type safely
      const decoded = decodedUnknown as DecodedToken;

      // ✅ Attach user info to request
      req.user = {
        userId: decoded.userId,
        email: decoded.email,
      };

      return next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: 'Not authorized, token failed.' });
    }
  }

  // ✅ Handle missing token
  return res.status(401).json({ message: 'Not authorized, no token.' });
};
