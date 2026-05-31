const express = require('express');

const aiController = require('../controllers/ai.controller');
const { asyncHandler } = require('../middleware/error.middleware');

const router = express.Router();

router.post('/recommendations', asyncHandler(aiController.getRecommendations));
router.post('/recommendations-legacy', asyncHandler(aiController.getLegacyRecommendations));
router.post('/chat', asyncHandler(aiController.chat));

module.exports = router;
