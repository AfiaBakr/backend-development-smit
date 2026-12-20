const { Category, Product } = require('../models');

const withCategory = [{ model: Category, as: 'category', attributes: ['id', 'name'] }];

// POST /api/products
exports.createProduct = async (req, res, next) => {
  try {
    const { name, price, quantity, categoryId } = req.body;

    // Give a clear 404 if the category does not exist
    if (categoryId !== undefined && categoryId !== null) {
      const category = await Category.findByPk(categoryId);
      if (!category) return res.status(404).json({ error: 'Category not found' });
    }

    const product = await Product.create({ name, price, quantity, categoryId });
    const created = await Product.findByPk(product.id, { include: withCategory });
    res.status(201).json({ message: 'Product created', data: created });
  } catch (err) {
    next(err);
  }
};

// GET /api/products   (optional filter: ?categoryId=1)
exports.getProducts = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.categoryId) where.categoryId = req.query.categoryId;

    const products = await Product.findAll({
      where,
      include: withCategory,
      order: [['id', 'ASC']],
    });
    res.json({ count: products.length, data: products });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:id
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, { include: withCategory });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ data: product });
  } catch (err) {
    next(err);
  }
};

// PUT /api/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const { name, price, quantity, categoryId } = req.body;

    if (categoryId !== undefined) {
      const category = await Category.findByPk(categoryId);
      if (!category) return res.status(404).json({ error: 'Category not found' });
    }

    // Only the fields that were sent are updated
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (price !== undefined) updates.price = price;
    if (quantity !== undefined) updates.quantity = quantity;
    if (categoryId !== undefined) updates.categoryId = categoryId;

    await product.update(updates);
    const updated = await Product.findByPk(product.id, { include: withCategory });
    res.json({ message: 'Product updated', data: updated });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/products/:id
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    await product.destroy();
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
};
