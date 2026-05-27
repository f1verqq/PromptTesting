const router = require('express').Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validation');
const ctrl = require('../controllers/promptController');

const promptRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
];

router.get('/', ctrl.list);
router.get('/:id', ctrl.getOne);
router.post('/', promptRules, validate, ctrl.create);
router.put('/:id', promptRules, validate, ctrl.update);
router.delete('/:id', ctrl.remove);
router.post('/:id/duplicate', ctrl.duplicate);

module.exports = router;
