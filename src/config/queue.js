import { Queue } from 'bullmq';
import { Redis } from 'ioredis';
// Create a new connection to Redis
const connection = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    maxRetriesPerRequest: null // Important for BullMQ
});
// Create a new Queue instance for scraping jobs
// We'll export this and use it to add jobs
export const scrapingJobQueue = new Queue('scraping-jobs', { connection });
console.log('BullMQ queue initialized and connected to Redis.');
//# sourceMappingURL=queue.js.map