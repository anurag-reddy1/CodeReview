const router = require('express').Router();
const { validate, schemas } = require('../middleware/requestValidator');
const { register, login, refresh, logout } = require('../controllers/authController');

router.post('/register', validate(schemas.register), register);
router.post('/login', validate(schemas.login), login);
router.post('/refresh', refresh);
router.post('/logout', logout);

module.exports = router;
