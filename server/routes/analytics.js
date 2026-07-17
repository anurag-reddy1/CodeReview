const router = require('express').Router();
const { authenticateToken } = require('../middleware/auth');
const { getOverview, getActivity } = require('../controllers/analyticsController');

router.use(authenticateToken);
router.get('/overview', getOverview);
router.get('/activity', getActivity);

module.exports = router;
