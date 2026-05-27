const router = require('express').Router();

router.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

router.use('/prompts', require('./prompts'));
router.use('/tests', require('./tests'));

module.exports = router;
