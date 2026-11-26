const { checkOllamaStatus, queryAI } = require('../services/aiService');

// GET /api/ai/status - Check Ollama connection status
const getStatus = async (req, res, next) => {
  try {
    const status = await checkOllamaStatus();
    res.status(200).json({
      success: true,
      status,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/ai/assistant - Unified AI endpoint for all features
const handleAIAssistant = async (req, res, next) => {
  try {
    const { feature, params } = req.body;

    const validFeatures = [
      'abstract',
      'suggest-title',
      'tech-recommend',
      'dev-plan',
      'explain-concept',
      'review-description',
      'progress-summary',
    ];

    if (!feature || !validFeatures.includes(feature)) {
      return res.status(400).json({
        success: false,
        message: `Invalid AI feature requested. Allowed: ${validFeatures.join(', ')}`,
      });
    }

    const aiResponse = await queryAI(feature, params || {});

    res.status(200).json({
      success: true,
      feature,
      ...aiResponse,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStatus,
  handleAIAssistant,
};
