const { Category, Product } = require('../models');

// POST /api/categories
exports.createCategory = async (req, res, next) => {
  try {
    const category = await Category.create({ name: req.body.name });
    res.status(201).json({ message: 'Category created', data: category });
  } catch (err) {
    next(err);
  }
};

// GET /api/categories  (each category includes its products)
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      include: [{ model: Product, as: 'products' }],
      order: [['id', 'ASC']],
    });
    res.json({ count: categories.length, data: categories });
  } catch (err) {
    next(err);
  }
};

// GET /api/categories/:id
exports.getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id, {
      include: [{ model: Product, as: 'products' }],
    });
    if (!category) return res.status(404).json({ error: 'Category not found' });
    res.json({ data: category });
  } catch (err) {
    next(err);
  }
};
