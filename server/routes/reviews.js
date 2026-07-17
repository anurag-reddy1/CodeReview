const router = require('express').Router();
const { authenticateToken } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/requestValidator');
const { getReviews, createReview } = require('../controllers/reviewController');

router.use(authenticateToken);
router.get('/pullrequests/:prId/reviews', getReviews);
router.post('/pullrequests/:prId/reviews', validate(schemas.createReview), createReview);

module.exports = router;
