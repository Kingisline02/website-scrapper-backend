import type{ Request, Response } from 'express';
import * as jobService from './jobService.js';
import { scrapingJobQueue } from '../config/queue.js';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client } from '../client/client.js';
import { Readable } from 'stream';
import { convertJsonToCsv, convertJsonToXlsx } from '../utility/Utility.js';

// Helper function to convert a stream to a string
const streamToString = (stream: Readable): Promise<string> =>
  new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    stream.on('data', (chunk) => chunks.push(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
  });

// @desc    Create a new scraping job and add it to the queue
// @route   POST /api/jobs
// @access  Private
export const createScrapingJob = async (req: Request, res: Response) => {
    try {
        const { url_to_scrape, elements_to_scrape } = req.body;
        const userId = req.user?.userId;

        if (!url_to_scrape || !elements_to_scrape) {
            return res.status(400).json({ message: 'URL and elements to scrape are required.' });
        }
        if (!userId) {
            return res.status(401).json({ message: 'User not found.' });
        }

        // 1. Save the job configuration to our Postgres database
        const newJob = await jobService.createJob({ url_to_scrape, elements_to_scrape, userId });

        // 2. Add the job to the BullMQ queue for processing by a worker
        await scrapingJobQueue.add('scrape-url', {
            jobId: newJob.id,
            url: newJob.url_to_scrape,
            elements: newJob.elements_to_scrape
        });

        res.status(201).json({ message: 'Job created and queued successfully.', job: newJob });

    } catch (error) {
        console.error('Error creating job:', error);
        res.status(500).json({ message: 'Server error while creating job.' });
    }
};


export const getAllJobs = async (req: Request, res: Response) => {
    // @ts-ignore
    const userId = req.user.userId;
    try {
        const jobs = await jobService.getJobsByUserId(userId);
        res.json({ jobs });
    } catch (error) {
        console.error('Error fetching jobs:', error);
        res.status(500).json({ message: 'Server error while fetching jobs.' });
    }
};
// @desc    Get all jobs for a user
// @route   GET /api/jobs
// @access  Private
export const getUserJobs = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: 'User not found.' });
        }

        const jobs = await jobService.getJobsByUserId(userId);
        res.status(200).json({ jobs });

    } catch (error) {
        console.error('Error fetching jobs:', error);
        res.status(500).json({ message: 'Server error while fetching jobs.' });
    }
};

// @desc    Delete a scraping job
// @route   DELETE /api/jobs/:id
// @access  Private
export const deleteScrapingJob = async (req: Request, res: Response) => {
    // @ts-ignore
    const userId = req.user.userId;
    const { jobId } = req.params as { jobId: string };

    // --- DEBUG LOGGING ---
    console.log(`[Delete] Attempting to delete job. UserID: ${userId}, JobID: ${jobId}`);

    try {
        const job = await jobService.deleteJobById(jobId, userId);
        if (!job) {
            // --- DEBUG LOGGING ---
            console.log(`[Delete] Job not found in database for UserID: ${userId}, JobID: ${jobId}`);
            return res.status(404).json({ message: 'Job not found or you do not have permission to delete it.' });
        }
        res.json({ message: 'Job deleted successfully.', job });
    } catch (error) {
        console.error('Error deleting job:', error);
        res.status(500).json({ message: 'Server error while deleting job.' });
    }
};

export const downloadJobResult = async (req: Request, res: Response) => {
    // @ts-ignore
    const userId = req.user.userId;
    const { jobId } = req.params as { jobId: string };
    const format = (req.query.format as string) || 'json'; // Default to json

    if (!process.env.S3_BUCKET_NAME) {
        console.error('CRITICAL: S3_BUCKET_NAME environment variable is not set.');
        return res.status(500).json({ message: 'Server configuration error.' });
    }

    try {
        const job = await jobService.getJobById(jobId, userId);
        if (!job || !job.scraped_data_s3_key) {
            return res.status(404).json({ message: 'Job result not found.' });
        }

        // Create a command to get the object from S3
        const command = new GetObjectCommand({
            Bucket: process.env.S3_BUCKET_NAME,
            Key: job.scraped_data_s3_key,
        });

        // For JSON, we still provide a presigned URL for simplicity
        if (format === 'json') {
            const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 60 });
            return res.json({ downloadUrl: signedUrl });
        }

        // For other formats, we fetch the data, convert it, and send it directly
        const { Body } = await s3Client.send(command);
        if (!Body) {
             return res.status(404).json({ message: 'Scraped data is empty.' });
        }

        const streamToString = (stream: any) =>
            new Promise<string>((resolve, reject) => {
                const chunks: any[] = [];
                stream.on('data', (chunk: any) => chunks.push(chunk));
                stream.on('error', reject);
                stream.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
            });

        const jsonDataString = await streamToString(Body);
        const jsonData = JSON.parse(jsonDataString);
        
        const fileBaseName = `job_${jobId}_result`;

        if (format === 'csv') {
            const csvData = convertJsonToCsv(jsonData);
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename="${fileBaseName}.csv"`);
            res.status(200).send(csvData);
        } else if (format === 'xlsx') {
            const xlsxBuffer = await convertJsonToXlsx(jsonData);
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename="${fileBaseName}.xlsx"`);
            res.status(200).send(xlsxBuffer);
        } else {
            res.status(400).json({ message: 'Unsupported format requested.' });
        }

    } catch (error) {
        console.error(`Error processing download for format ${format}:`, error);
        res.status(500).json({ message: 'Server error while processing download.' });
    }
}; 

