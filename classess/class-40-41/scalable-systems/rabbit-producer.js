const amqp = require('amqplib');

async function sendMessage() {

    // Connect to the local RabbitMQ server.
    const connection = await amqp.connect(
        'amqp://student:classroom123@127.0.0.1:5672'
    );

    try {

        // Create a publisher-confirm channel.
        const channel = await connection.createConfirmChannel();

        const queue = 'order-queue';

        // Create a persistent queue.
        await channel.assertQueue(queue, {
            durable: true
        });

        // Create a sample order message.
        const message = {
            orderId: 101,
            customer: 'Ali',
            product: 'Laptop',
            status: 'Order Placed'
        };

        // Convert data into a Buffer and publish it.
        channel.sendToQueue(

            queue,

            Buffer.from(JSON.stringify(message)),

            {
                persistent: true
            }
        );

        // Wait for RabbitMQ to confirm message acceptance.
        await channel.waitForConfirms();

        console.log('Message sent:', message);

        await channel.close();

    } finally {

        // Close connection after sending.
        await connection.close();
    }
}

sendMessage().catch(console.error);
