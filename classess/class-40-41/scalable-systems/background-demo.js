const express = require('express');

const app = express();

// Simulate email sending.
// No real email is sent in this example.
async function sendEmail() {

    console.log('Sending email...');

    await new Promise(resolve => {
        setTimeout(resolve, 5000);
    });

    console.log('Email sending completed');
}

// API WITHOUT background processing.
app.post('/send-email-sync', async (req, res) => {

    // Wait until the task completes.
    await sendEmail();

    res.json({
        message: 'Email sent successfully'
    });
});

// API WITH background processing.
app.post('/send-email-background', (req, res) => {

    // Start the asynchronous task without waiting.
    sendEmail().catch(error => {
        console.error('Email failed:', error.message);
    });

    // Immediately return a response.
    res.status(202).json({
        message: 'Email processing started'
    });
});

app.listen(3002, '127.0.0.1', () => {
    console.log('Server running on port 3002');
});
