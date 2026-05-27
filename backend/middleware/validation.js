const { validationResult } = require('express-validator');

// Run after express-validator chains; returns 400 with field errors on failure
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Validation failed', details: errors.array() });
  }
  next();
}

module.exports = { validate };
