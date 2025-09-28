import { S3Client } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';
// Load environment variables from .env file
dotenv.config();
// --- Environment Variable Validation ---
// It's a best practice to validate required environment variables
// at startup. This makes the application "fail fast" if not configured
// correctly, rather than failing on the first request.
const minioEndpoint = process.env.MINIO_ENDPOINT;
const minioRegion = process.env.MINIO_REGION;
const minioAccessKey = process.env.MINIO_ACCESS_KEY;
const minioSecretKey = process.env.MINIO_SECRET_KEY;
if (!minioEndpoint || !minioRegion || !minioAccessKey || !minioSecretKey) {
    throw new Error('Missing one or more required MinIO environment variables: MINIO_ENDPOINT, MINIO_REGION, MINIO_ACCESS_KEY, MINIO_SECRET_KEY');
}
// MinIO uses an S3-compatible API, so we use the S3 client.
// We must configure it to point to our local MinIO server.
export const s3Client = new S3Client({
    endpoint: minioEndpoint,
    region: minioRegion,
    credentials: {
        accessKeyId: minioAccessKey,
        secretAccessKey: minioSecretKey,
    },
    forcePathStyle: true, // This is required for MinIO to work correctly
});
console.log('S3 client initialized for MinIO.');
//# sourceMappingURL=client.js.map