// The producer is responsible for adding jobs to the queue.
const { Queue } = require('bullmq');

// Create a queue named email-queue.
const emailQueue = new Queue('email-queue', {

    connection: {
        host: '127.0.0.1',
        port: 6379,
        maxRetriesPerRequest: 1
    }
});

emailQueue.on('error', error => {
    console.error(error.message);
});

async function addJob() {

    try {

        // Add an email job to the queue.
        const job = await emailQueue.add(

            // Job name.
            'send-email',

            // Job data.
            {
                email: 'student@example.com',
                message: 'Welcome to our application!'
            },

            // Job configuration.
            {
                attempts: 3,

                backoff: {
                    type: 'fixed',
                    delay: 2000
                }
            }
        );

        console.log('Job added successfully');
        console.log('Job ID:', job.id);

    } finally {

        // Close the producer's queue connection.
        await emailQueue.close();
    }
}

addJob().catch(console.error);
