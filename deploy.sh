#!/bin/bash
# This script automates the setup of our application on a new EC2 server.

# Exit immediately if a command exits with a non-zero status.
set -e

# Update package lists and install necessary packages
sudo apt-get update -y
sudo apt-get install -y nodejs npm git

# Install PM2 globally to manage our application processes
sudo npm install pm2 -g

# Clone the application repository from GitHub
# Replace the URL with your actual repository URL
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name/backend

# Install application dependencies
npm install

# Install Playwright browsers and their system dependencies
# This is a crucial step for the scraper to work
npx playwright install --with-deps

# Compile TypeScript to JavaScript
npm run build

# Start the application and the worker using PM2
# PM2 will run them in the background and restart them if they crash
pm2 start ecosystem.config.js

echo "Deployment complete! Your application is running."
