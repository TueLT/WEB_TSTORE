const aiService = require('../services/ai.service');
const { getAuthUserFromRequest } = require('../services/auth.service');

const getRecommendations = async (req, res) => {
  const authenticatedUser = await getAuthUserFromRequest(req);
  const result = await aiService.getAiRecommendations(req.body, authenticatedUser);
  return res.status(result.statusCode).json(result.body);
};

const getLegacyRecommendations = async (req, res) => {
  const result = await aiService.getLegacyAiRecommendations(req.body);
  return res.status(result.statusCode).json(result.body);
};

const chat = async (req, res) => {
  const result = await aiService.getAiChatResponse(req.body);
  return res.status(result.statusCode).json(result.body);
};

module.exports = {
  chat,
  getLegacyRecommendations,
  getRecommendations,
};
