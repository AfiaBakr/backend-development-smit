const amqp = require('amqplib');

async function receiveMessage() {

    // Establish RabbitMQ connection.
    const connection = await amqp.connect(
        'amqp://student:classroom123@127.0.0.1:5672'
    );

    const channel = await connection.createChannel();

    const queue = 'order-queue';

    // Declare the same queue as the producer.
    await channel.assertQueue(queue, {
        durable: true
    });

    // Process one unacknowledged message at a time.
    await channel.prefetch(1);

    console.log('Waiting for order messages...');

    // Start consuming messages.
    await channel.consume(queue, message => {

        if (!message) return;

        try {

            // Convert Buffer into a JavaScript object.
            const order = JSON.parse(
                message.content.toString()
            );

            console.log('Order received:', order);

            console.log(
                `Notification simulated for ${order.customer}`
            );

            // Acknowledge successful processing.
            channel.ack(message);

        } catch (error) {

            console.error('Message processing failed');

            // Reject invalid messages without requeueing.
            channel.nack(message, false, false);
        }

    }, {
        noAck: false
    });
}

receiveMessage().catch(console.error);
