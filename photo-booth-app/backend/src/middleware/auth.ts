import { Hono } from 'hono';
import { NextFunction, Request, Response } from 'express';

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers['authorization'];

    if (!token) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    // Here you would typically verify the token
    // For example, using a JWT library
    // const verified = jwt.verify(token, process.env.JWT_SECRET);
    // if (!verified) {
    //     return res.status(403).json({ message: 'Forbidden' });
    // }

    next();
};

export default authMiddleware;