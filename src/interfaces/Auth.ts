// src/interfaces/Auth.ts
import type{ JwtPayload } from 'jsonwebtoken';

export interface CustomPayload extends JwtPayload {
  userId: string;
  email: string;
  // Add any other properties you have in your JWT payload
}