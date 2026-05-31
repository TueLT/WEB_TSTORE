const productPageService = require('../services/productPage.service');

const listProductPages = async (req, res) => {
  return res.status(200).json(await productPageService.getProductPages(req.query));
};

const getProductPage = async (req, res) => {
  return res.status(200).json(await productPageService.getProductPageById(req.params.id));
};

module.exports = {
  getProductPage,
  listProductPages,
};
