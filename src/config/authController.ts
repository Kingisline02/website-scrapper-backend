import type{ Request, Response } from 'express';
import { findUserByEmail, createUser } from '../user/userService.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export const register = async (req: Request, res: Response) => {
  console.log('API request body received:', req.body);
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ message: 'User with this email already exists.' });
    }

    // const newUser = await createUser({email, password});
    // 1. Hash the password first
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // 2. Pass the HASH to the createUser function
    const newUser = await createUser({ email, password_hash });

    // We can generate a token here upon registration, or require them to log in.
    // Let's generate a token right away for a better user experience.
    const token = jwt.sign(
        { userId: newUser.id, email: newUser.email }, 
        process.env.JWT_SECRET || 'your_default_secret', 
        { expiresIn: '1d' }
    );

    res.status(201).json({ 
        message: 'User registered successfully.',
        user: { id: newUser.id, email: newUser.email },
        token: token
    });

  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const user = await findUserByEmail(email);
    // Note: We send a generic "Invalid credentials" message for both non-existent users
    // and wrong passwords. This is a security best practice to avoid revealing which emails are registered.
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // If credentials are correct, generate a new JWT
    const token = jwt.sign(
        { userId: user.id, email: user.email }, 
        process.env.JWT_SECRET || 'your_default_secret', 
        { expiresIn: '1d' }
    );

    res.status(200).json({
        message: 'Login successful.',
        user: { id: user.id, email: user.email },
        token: token
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
};

