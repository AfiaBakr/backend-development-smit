const cron = require('node-cron');

// Function to generate a sample report.
function generateReport() {

    const report = {
        date: new Date(),
        totalOrders: 25,
        totalRevenue: 5000
    };

    console.log('Sales Report:', report);
}

// Generate a report every minute.
cron.schedule('* * * * *', () => {

    generateReport();

}, {
    timezone: 'Asia/Karachi',
    noOverlap: true
});

console.log('Report scheduler started');
