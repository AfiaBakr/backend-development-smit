const express = require('express');

const app = express();

// Generate 10,000 sample products.
const products = Array.from(
    { length: 10000 },
    (_, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        price: 100
    })
);

// Unoptimized API: returns all products.
app.get('/all-products', (req, res) => {

    res.json(products);
});

// Optimized API: returns limited products.
app.get('/products', (req, res) => {

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    // Validate pagination values.
    if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        limit < 1 ||
        limit > 100
    ) {
        return res.status(400).json({
            error: 'Invalid page or limit'
        });
    }

    const start = (page - 1) * limit;

    const result = products.slice(start, start + limit);

    res.json({
        page,
        limit,
        totalProducts: products.length,
        totalPages: Math.ceil(products.length / limit),
        products: result
    });
});

app.listen(3001, '127.0.0.1', () => {
    console.log('Server running on port 3001');
});
// const express = require('express');



// Generate 10,000 sample products.
// const products = Array.from(
//     { length: 10000 },
//     (_, i) => ({
//         id: i + 1,
//         name: `Product ${i + 1}`,
//         price: 100
//     })
// );

// Unoptimized API: returns all products.
app.get('/all-products', (req, res) => {

    res.json(products);
});

// Optimized API: returns limited products.
app.get('/products', (req, res) => {

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    // Validate pagination values.
    if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        limit < 1 ||
        limit > 100
    ) {
        return res.status(400).json({
            error: 'Invalid page or limit'
        });
    }

    const start = (page - 1) * limit;

    const result = products.slice(start, start + limit);

    res.json({
        page,
        limit,
        totalProducts: products.length,
        totalPages: Math.ceil(products.length / limit),
        products: result
    });
});

app.listen(3001, '127.0.0.1', () => {
    console.log('Server running on port 3001');
});
