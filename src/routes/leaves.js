const express = require('express');
const { applyLeave, myLeaves, listPending, decide } = require('../controllers/leaveController');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Employee endpoints
router.post('/', auth(), applyLeave);
router.get('/mine', auth(), myLeaves);

// Admin endpoints
router.get('/pending', auth('ADMIN'), listPending);
router.patch('/:id', auth('ADMIN'), decide);

module.exports = router;
