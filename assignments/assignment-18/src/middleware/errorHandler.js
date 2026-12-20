// Central error handler: turns Sequelize errors into clean JSON responses
module.exports = (err, req, res, next) => {
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors.map((e) => e.message),
    });
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: 'Duplicate value',
      details: err.errors.map((e) => e.message),
    });
  }
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({
      error: 'Operation blocked by a related record (invalid categoryId, or category still has products)',
    });
  }
  if (err.name === 'SequelizeDatabaseError') {
    // e.g. a non-numeric id such as /api/products/abc
    return res.status(400).json({ error: 'Invalid input', details: err.message });
  }

  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
};
