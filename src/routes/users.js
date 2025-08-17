const express = require('express');
const { listUsers } = require('../controllers/userController');
const { auth } = require('../middleware/auth');
const router = express.Router();

router.get('/', auth('ADMIN'), listUsers);

module.exports = router;
