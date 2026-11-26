const express = require('express');
const router = express.Router();
const { getStatus, handleAIAssistant } = require('../controllers/aiController');
const { verifyToken } = require('../middleware/auth');

// Check status (public or authenticated)
router.get('/status', getStatus);

// AI assistant query (allow authenticated user or demo)
router.post('/assistant', handleAIAssistant);

module.exports = router;
