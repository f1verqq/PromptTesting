const router = require('express').Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validation');
const ctrl = require('../controllers/testController');

const streamRules = [
  body('input_text').trim().notEmpty().withMessage('input_text is required'),
];
const rateRules = [
  body('quality_score').isInt({ min: 1, max: 5 }).withMessage('quality_score must be 1-5'),
];

// Export routes must come before /:id to avoid collision
router.get('/export/json', ctrl.exportJson);
router.get('/export/csv', ctrl.exportCsv);

router.post('/stream', streamRules, validate, ctrl.stream);
router.post('/compare', ctrl.compare);

router.get('/', ctrl.list);
router.get('/:id', ctrl.getOne);
router.delete('/:id', ctrl.remove);
router.post('/:id/rate', rateRules, validate, ctrl.rate);

module.exports = router;
