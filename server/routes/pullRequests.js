const router = require('express').Router();
const { authenticateToken } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/requestValidator');
const { getPullRequests, createPullRequest, getPullRequest, updateStatus } = require('../controllers/pullRequestController');

router.use(authenticateToken);
router.get('/repositories/:repoId/pullrequests', getPullRequests);
router.post('/repositories/:repoId/pullrequests', validate(schemas.createPullRequest), createPullRequest);
router.get('/repositories/:repoId/pullrequests/:prId', getPullRequest);
router.patch('/repositories/:repoId/pullrequests/:prId/status', validate(schemas.updateStatus), updateStatus);

module.exports = router;
