import jwt from 'jsonwebtoken';
export const protect = (req, res, next) => {
    let token;
    if (req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')) {
        try {
            // ✅ Extract token
            token = req.headers.authorization.split(' ')[1];
            if (!token) {
                return res.status(401).json({ message: 'Not authorized, no token.' });
            }
            // ✅ Verify token → returns string | JwtPayload
            const decodedUnknown = jwt.verify(token, process.env.JWT_SECRET);
            // ✅ Narrow type safely
            const decoded = decodedUnknown;
            // ✅ Attach user info to request
            req.user = {
                userId: decoded.userId,
                email: decoded.email,
            };
            return next();
        }
        catch (error) {
            console.error(error);
            return res.status(401).json({ message: 'Not authorized, token failed.' });
        }
    }
    // ✅ Handle missing token
    return res.status(401).json({ message: 'Not authorized, no token.' });
};
//# sourceMappingURL=authMiddleware.js.map