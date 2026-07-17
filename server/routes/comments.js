const router = require('express').Router();
const { authenticateToken } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/requestValidator');
const { getComments, createComment, resolveComment, replyToComment } = require('../controllers/commentController');

router.use(authenticateToken);
router.get('/pullrequests/:prId/comments', getComments);
router.post('/pullrequests/:prId/comments', validate(schemas.createComment), createComment);
router.patch('/comments/:commentId/resolve', resolveComment);
router.post('/comments/:commentId/reply', validate(schemas.createReply), replyToComment);

module.exports = router;
