const orderService = require('../services/order.service');
const { getAuthUserFromRequest } = require('../services/auth.service');

const createOrder = async (req, res) => {
  const authenticatedUser = await getAuthUserFromRequest(req);
  return res.status(201).json(await orderService.createOrder(req.body, authenticatedUser));
};

const getOrder = async (req, res) => {
  return res.status(200).json(await orderService.getOrderByCode(req.params.code));
};

module.exports = {
  createOrder,
  getOrder,
};
