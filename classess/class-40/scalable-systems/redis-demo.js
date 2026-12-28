const express = require('express');
const Redis = require('ioredis');
const { performance } = require('node:perf_hooks');

const app = express();

// Connect to the local Redis server.
const redis = new Redis({
    host: '127.0.0.1',
    port: 6379,
    maxRetriesPerRequest: 1
});

redis.on('error', error => {
    console.error('Redis error:', error.message);
});

// Sample data used as a simulated database.
async function fetchProducts() {

    // Artificial delay to simulate a slow data source.
    await new Promise(resolve => setTimeout(resolve, 2000));

    return [
        { id: 1, name: 'Laptop', price: 800 },
        { id: 2, name: 'Mobile', price: 500 },
        { id: 3, name: 'Headphones', price: 100 }
    ];
}

app.get('/products', async (req, res) => {

    try {

        const start = performance.now();

        // Check whether products exist in Redis.
        const cachedData = await redis.get('demo:products');

        // Cache HIT.
        if (cachedData) {

            console.log('Cache HIT');

            return res.json({
                source: 'Redis Cache',
                durationMs: performance.now() - start,
                products: JSON.parse(cachedData)
            });
        }

        // Cache MISS.
        console.log('Cache MISS');

        // Fetch products from the simulated database.
        const products = await fetchProducts();

        // Store products in Redis for 60 seconds.
        await redis.set(
            'demo:products',
            JSON.stringify(products),
            'EX',
            60
        );

        res.json({
            source: 'Simulated Database',
            durationMs: performance.now() - start,
            products
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// Remove cached product data manually.
app.delete('/cache', async (req, res) => {

    await redis.del('demo:products');

    res.json({
        message: 'Cache cleared'
    });
});

app.listen(3000, '127.0.0.1', () => {
    console.log('Server running on port 3000');
});
