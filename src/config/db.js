import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const { Pool } = pg;
console.log(process.env.DATABASE_URL);
export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    idleTimeoutMillis: 30000,
    // Close clients that have been connected for 1 hour (optional)
    connectionTimeoutMillis: 3600000,
});
pool.on('connect', () => {
    console.log('Connected to the database!');
});
pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
    process.exit(-1);
});
export const query = (text, params) => pool.query(text, params);
// Function to test the database connection
export const testConnection = async () => {
    try {
        await pool.query('SELECT NOW()');
        console.log('Database connection successful.');
    }
    catch (err) {
        console.error('Database connection failed.', err);
    }
};
//# sourceMappingURL=db.js.map