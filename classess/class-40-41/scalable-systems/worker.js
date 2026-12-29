// The worker retrieves and processes jobs from the queue.

const { Worker } = require('bullmq');

// Connect the worker to the email-queue.
const worker = new Worker(

    'email-queue',

    async job => {

        // Display job data.
        console.log('Processing Job:', job.id);
        console.log('Email:', job.data.email);
        console.log('Message:', job.data.message);

        // Simulate email processing for 3 seconds.
        await new Promise(resolve => {
            setTimeout(resolve, 3000);
        });

        console.log('Email simulation completed');

        // Return the completed job result.
        return {
            success: true
        };
    },

    {
        connection: {
            host: '127.0.0.1',
            port: 6379,
            maxRetriesPerRequest: null
        },

        // Process up to two jobs concurrently.
        concurrency: 2
    }
);

// Listen for successful jobs.
worker.on('completed', job => {

    console.log(`Job ${job.id} completed`);
});

// Listen for failed jobs.
worker.on('failed', (job, error) => {

    console.log(`Job ${job?.id} failed`);
    console.log(error.message);
});

// Handle worker errors.
worker.on('error', error => {
    console.error(error.message);
});

console.log('Worker waiting for jobs...');
