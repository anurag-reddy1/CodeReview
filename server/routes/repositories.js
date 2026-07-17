const router = require('express').Router();
const { authenticateToken } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/requestValidator');
const { getRepositories, createRepository, getRepository, deleteRepository } = require('../controllers/repositoryController');

router.use(authenticateToken);
router.get('/', getRepositories);
router.post('/', validate(schemas.createRepository), createRepository);
router.get('/:id', getRepository);
router.delete('/:id', deleteRepository);

module.exports = router;
