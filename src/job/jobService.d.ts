import type { ScrapingJob } from '../types/jobTypes.js';
export declare const createJob: (jobData: {
    url_to_scrape: string;
    elements_to_scrape: string[];
    userId: string;
}) => Promise<ScrapingJob>;
export declare const getJobsByUserId: (userId: string) => Promise<ScrapingJob[]>;
export declare const deleteJobById: (jobId: string, userId: string) => Promise<ScrapingJob | null>;
export declare const updateJobStatus: (jobId: string, status: "running" | "completed" | "failed") => Promise<ScrapingJob | null>;
export declare const updateJobWithResult: (jobId: string, status: "completed", s3Key: string) => Promise<ScrapingJob | null>;
export declare const getJobById: (jobId: string, userId: string) => Promise<ScrapingJob | null>;
//# sourceMappingURL=jobService.d.ts.map