import express   from 'express';
import {Router}  from 'express';
import { createScrapingJob, getAllJobs, deleteScrapingJob, downloadJobResult } from './jobController.js';
import { protect } from '../authMiddleware.js';

const router: Router = express.Router();

// Apply the 'protect' middleware to all routes in this file
router.use(protect);

router.route('/')
    .post(createScrapingJob)
    .get(getAllJobs);

router.route('/:jobId')
    .delete(deleteScrapingJob);

// New route for downloading job results
router.get('/:jobId/download', downloadJobResult);

export default router;

