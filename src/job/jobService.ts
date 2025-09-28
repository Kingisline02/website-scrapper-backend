import { pool } from '../config/db.js';
import type{ ScrapingJob } from '../types/jobTypes.js';

// Create a new scraping job in the database
export const createJob = async (jobData: {
    url_to_scrape: string;
    elements_to_scrape: string[];
    userId: string;
}): Promise<ScrapingJob> => {
    const { url_to_scrape, elements_to_scrape, userId } = jobData;
    const query = `
        INSERT INTO scraping_jobs (user_id, url_to_scrape, elements_to_scrape)
        VALUES ($1, $2, $3)
        RETURNING *;
    `;
    // PostgreSQL's json/jsonb type expects a stringified array
    const values = [userId, url_to_scrape, JSON.stringify(elements_to_scrape)];
    const result = await pool.query(query, values);
    return result.rows[0];
};

// Retrieve all jobs for a specific user
export const getJobsByUserId = async (userId: string): Promise<ScrapingJob[]> => {
    const query = 'SELECT * FROM scraping_jobs WHERE user_id = $1 ORDER BY created_at DESC;';
    const result = await pool.query(query, [userId]);
    return result.rows;
};

// Delete a job by its ID, ensuring it belongs to the correct user
export const deleteJobById = async (jobId: string, userId: string): Promise<ScrapingJob | null> => {
    const query = 'DELETE FROM scraping_jobs WHERE id = $1 AND user_id = $2 RETURNING *;';
    const result = await pool.query(query, [jobId, userId]);
    return result.rows[0] || null;
};

// Update the status of a job, typically called by the worker
export const updateJobStatus = async (jobId: string, status: 'running' | 'completed' | 'failed'): Promise<ScrapingJob | null> => {
    const query = `
        UPDATE scraping_jobs 
        SET status = $2, updated_at = CURRENT_TIMESTAMP 
        WHERE id = $1 
        RETURNING *;
    `;
    const result = await pool.query(query, [jobId, status]);
    return result.rows[0] || null;
};


// Update the job with a final status and the S3 key for the result
export const updateJobWithResult = async (jobId: string, status: 'completed', s3Key: string): Promise<ScrapingJob | null> => {
    const query = `
        UPDATE scraping_jobs 
        SET status = $2, scraped_data_s3_key = $3, updated_at = CURRENT_TIMESTAMP 
        WHERE id = $1 
        RETURNING *;
    `;
    const result = await pool.query(query, [jobId, status, s3Key]);
    return result.rows[0] || null;
};

export const getJobById = async (jobId: string, userId: string): Promise<ScrapingJob | null> => {
    const query = 'SELECT * FROM scraping_jobs WHERE id = $1 AND user_id = $2;';
    const result = await pool.query(query, [jobId, userId]);
    return result.rows[0] || null;
};
