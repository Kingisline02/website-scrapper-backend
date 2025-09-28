-- This script contains the SQL commands to create the necessary tables for the application.

-- 1. Users Table
-- This table stores user authentication information.
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
email VARCHAR(255) UNIQUE NOT NULL,
password_hash VARCHAR(255) NOT NULL,
created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Scraping Jobs Table
-- This table stores the configurations for each scraping job initiated by a user.
CREATE TABLE scraping_jobs (
id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
user_id UUID NOT NULL,
url_to_scrape TEXT NOT NULL,
elements_to_scrape JSONB NOT NULL, -- Storing array of strings as JSONB for flexibility
status VARCHAR(50) NOT NULL DEFAULT 'pending', -- e.g., pending, running, completed, failed
created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
CONSTRAINT fk_user
FOREIGN KEY(user_id)
REFERENCES users(id)
ON DELETE CASCADE -- If a user is deleted, their jobs are also deleted.
);

-- RUN THIS MANUALLY AFTER THE INITIAL SETUP --

-- Add a column to store the S3 key for the scraped data
ALTER TABLE scraping_jobs ADD COLUMN scraped_data_s3_key VARCHAR(255);

COMMANDS:
POST 
http://localhost:3001/api/auth/register
{
    "email": "test@example.com",
    "password": "strongpassword123"
}
201
-----
POST
http://localhost:3001/api/auth/login
200 OK
401 WRONG PASSWORD
-----
GET
http://localhost:3000/api/users/profile
401 unauthorised
-----
/api/auth/login  # Fresh token
-----
GET
http://localhost:3000/api/users/profile
Authorization : Beaver <token>
