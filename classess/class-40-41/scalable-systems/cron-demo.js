const cron = require('node-cron');

// Schedule a task every 10 seconds.
cron.schedule('*/10 * * * * *', () => {

    console.log('Scheduled task executed');

    console.log(
        new Date().toLocaleString('en-PK', {
            timeZone: 'Asia/Karachi'
        })
    );

}, {
    timezone: 'Asia/Karachi'
});

console.log('Cron scheduler started');
