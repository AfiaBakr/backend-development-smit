const cron = require('node-cron');
const { Queue } = require('bullmq');

// Use the same queue created in the BullMQ example.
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

// Automatically add an email job every minute.
cron.schedule('* * * * *', async () => {

    try {

        const minute = Math.floor(Date.now() / 60000);

        const job = await emailQueue.add(
            'send-email',
            {
                email: 'student@example.com',
                message: 'Your scheduled reminder'
            },
            {
                jobId: `reminder-${minute}`
            }
        );

        console.log('Scheduled job added:', job.id);

    } catch (error) {
        console.error(error.message);
    }

}, {
    timezone: 'Asia/Karachi',
    noOverlap: true
});

console.log('Automatic email scheduler started');
