const { getAuthUserFromRequest } = require('../services/auth.service');

const requireAuthenticatedUser = async (req, res, next) => {
  try {
    const authenticatedUser = await getAuthUserFromRequest(req);

    if (!authenticatedUser) {
      return res.status(401).json({ message: 'Vui long dang nhap de thuc hien thao tac nay.' });
    }

    req.authUser = authenticatedUser;
    return next();
  } catch (error) {
    return next(error);
  }
};

const requireAdmin = async (req, res, next) => {
  try {
    const authenticatedUser = await getAuthUserFromRequest(req);

    if (!authenticatedUser) {
      return res.status(401).json({ message: 'Vui long dang nhap de truy cap trang quan tri.' });
    }

    if (authenticatedUser.role !== 'admin') {
      return res.status(403).json({ message: 'Ban khong co quyen truy cap chuc nang quan tri.' });
    }

    req.authUser = authenticatedUser;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  requireAdmin,
  requireAuthenticatedUser,
};
