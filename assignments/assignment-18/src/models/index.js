const sequelize = require('../config/database');
const Category = require('./Category');
const Product = require('./Product');

// One-to-many: one Category has many Products; each Product belongs to one Category
Category.hasMany(Product, {
  foreignKey: { name: 'categoryId', allowNull: false },
  as: 'products',
  onDelete: 'RESTRICT', // a category with products cannot be deleted
});
Product.belongsTo(Category, {
  foreignKey: { name: 'categoryId', allowNull: false },
  as: 'category',
});

module.exports = { sequelize, Category, Product };
