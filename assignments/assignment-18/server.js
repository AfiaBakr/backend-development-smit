require('dotenv').config();
const express = require('express');
const { sequelize } = require('./src/models');
const categoryRoutes = require('./src/routes/categoryRoutes');
const productRoutes = require('./src/routes/productRoutes');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'Inventory Management API is running' }));
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to PostgreSQL');

    // sync() only creates missing tables; it never drops data,
    // so records survive a server restart.
    await sequelize.sync();
    console.log('Tables are ready');

    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Unable to start the server:', err.message);
    process.exit(1);
  }
})();
