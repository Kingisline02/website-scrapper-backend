import express from 'express';
import type{ Request, Response } from 'express';
import dotenv from 'dotenv';
import { testConnection } from './config/db.js';
import authRoutes from './config/authRoutes.js';
import userRoutes from './user/userRoute.js';
import jobRoutes from './job/jobRoutes.js';
import cors from 'cors';

// Load environment variables from .env file
dotenv.config();


const app = express();
// Using port 3000 as requested
const port = process.env.PORT || 3000;
app.use(cors({
  origin: 'http://localhost:3001'
}));
// Test the database connection on startup
testConnection();

// Middleware to parse JSON bodies
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes); // Protected user routes
app.use('/api/jobs', jobRoutes);


// A simple welcome route
app.get('/', (req: Request, res: Response) => {
  res.send('Welcome to the Scraping SaaS Backend!');
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
