const authService = require('../services/auth.service');

const register = async (req, res) => {
  const payload = await authService.registerUser(req.body);
  return res.status(201).json(payload);
};

const login = async (req, res) => {
  const payload = await authService.loginUser(req.body);
  return res.status(200).json(payload);
};

const forgotPassword = async (req, res) => {
  const payload = await authService.requestPasswordReset(req.body);
  return res.status(200).json(payload);
};

const resetPassword = async (req, res) => {
  const payload = await authService.resetPassword(req.body);
  return res.status(200).json(payload);
};

module.exports = {
  forgotPassword,
  login,
  register,
  resetPassword,
};
