// This file configures PM2, a process manager for Node.js.
// It allows us to run both our main server and the scraping worker
// as separate, managed processes on the same EC2 instance.
module.exports = {
  apps: [
    {
      name: 'exlab-api',
      script: 'dist/index.js', // Path to the compiled server file
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
    },
    {
      name: 'exlab-worker',
      script: 'dist/worker.js', // Path to the compiled worker file
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
    },
  ],
};
