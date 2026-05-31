const { User } = require('../models');
const {
  createAccessToken,
  createPasswordResetToken,
  decodeBase64Url,
  hashPassword,
  hashToken,
} = require('../utils/security');
const { createHttpError } = require('../utils/httpError');
const { stripMongoFields } = require('../utils/mongo');
const { sendPasswordResetEmail } = require('./email.service');

const PASSWORD_RESET_TTL_MINUTES = Math.max(1, Number(process.env.PASSWORD_RESET_TTL_MINUTES || 15) || 15);

const sanitizeUser = (user = {}) => ({
  id: user.id,
  fullName: user.fullName,
  phone: user.phone,
  email: user.email,
  role: user.role || 'user',
  createdAt: user.createdAt,
});

const normalizeIdentifier = (identifier = '') => {
  const rawIdentifier = String(identifier || '').trim();
  return {
    rawIdentifier,
    normalizedIdentifier: rawIdentifier.toLowerCase(),
  };
};

const findUserByIdentifier = (identifier = '') => {
  const { rawIdentifier, normalizedIdentifier } = normalizeIdentifier(identifier);

  if (!rawIdentifier) {
    return null;
  }

  return User.findOne({
    $or: [{ phone: rawIdentifier }, { email: normalizedIdentifier }],
  });
};

const shouldExposeResetToken = () =>
  process.env.PASSWORD_RESET_EXPOSE_TOKEN === 'true' || process.env.NODE_ENV !== 'production';

const buildPasswordResetUrl = (resetToken = '') => {
  const configuredBaseUrl =
    process.env.PASSWORD_RESET_CLIENT_URL ||
    process.env.FRONTEND_URL ||
    String(process.env.CORS_ORIGIN || '').split(',')[0] ||
    'http://localhost:5173';
  const baseUrl = String(configuredBaseUrl).trim().replace(/\/+$/, '');
  return `${baseUrl}/login?mode=reset&token=${encodeURIComponent(resetToken)}`;
};

const getAuthUserFromRequest = async (req) => {
  const authHeader = req.headers?.authorization || '';
  const [scheme, token] = String(authHeader).split(' ');

  if (scheme !== 'Bearer' || !token) {
    return null;
  }

  try {
    const decodedToken = decodeBase64Url(token);
    const [userId] = decodedToken.split(':');

    if (!userId) {
      return null;
    }

    return stripMongoFields(await User.findOne({ id: userId }).lean());
  } catch {
    return null;
  }
};

const registerUser = async ({ fullName, phone, email, password } = {}) => {
  if (!fullName || !phone || !email || !password) {
    throw createHttpError(400, 'Vui lòng nhập đầy đủ họ tên, số điện thoại, email và mật khẩu.');
  }

  const normalizedPhone = String(phone).trim();
  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedFullName = String(fullName).trim();

  if (!/^0\d{9,10}$/.test(normalizedPhone)) {
    throw createHttpError(400, 'Số điện thoại không hợp lệ.');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw createHttpError(400, 'Email không hợp lệ.');
  }

  if (String(password).length < 6) {
    throw createHttpError(400, 'Mật khẩu phải có ít nhất 6 ký tự.');
  }

  const phoneExists = await User.exists({ phone: normalizedPhone });
  if (phoneExists) {
    throw createHttpError(409, 'Số điện thoại này đã được đăng ký.');
  }

  const emailExists = await User.exists({ email: normalizedEmail });
  if (emailExists) {
    throw createHttpError(409, 'Email này đã được đăng ký.');
  }

  const newUser = stripMongoFields(
    await User.create({
      id: `u_${Date.now()}`,
      fullName: normalizedFullName,
      phone: normalizedPhone,
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      role: 'user',
      createdAt: new Date().toISOString(),
    })
  );

  return {
    message: 'Đăng ký thành công!',
    token: createAccessToken(newUser.id),
    user: sanitizeUser(newUser),
  };
};

const loginUser = async ({ identifier, password } = {}) => {
  const { rawIdentifier } = normalizeIdentifier(identifier);

  if (!rawIdentifier || !password) {
    throw createHttpError(400, 'Vui lòng nhập số điện thoại hoặc email và mật khẩu.');
  }

  const user = stripMongoFields(await findUserByIdentifier(rawIdentifier).lean());

  if (!user) {
    throw createHttpError(401, 'Tài khoản không tồn tại.');
  }

  const incomingHash = hashPassword(password);
  if (incomingHash !== user.passwordHash) {
    throw createHttpError(401, 'Mật khẩu không chính xác.');
  }

  return {
    message: 'Đăng nhập thành công!',
    token: createAccessToken(user.id),
    user: sanitizeUser(user),
  };
};

const requestPasswordReset = async ({ identifier } = {}) => {
  const { rawIdentifier } = normalizeIdentifier(identifier);

  if (!rawIdentifier) {
    throw createHttpError(400, 'Vui lòng nhập email hoặc số điện thoại đã đăng ký.');
  }

  const genericMessage = `Nếu tài khoản tồn tại, mã đặt lại mật khẩu đã được tạo. Mã có hiệu lực trong ${PASSWORD_RESET_TTL_MINUTES} phút.`;
  const user = await findUserByIdentifier(rawIdentifier);

  if (!user) {
    return {
      message: genericMessage,
    };
  }

  const resetToken = createPasswordResetToken();
  const resetTokenHash = hashToken(resetToken);
  const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MINUTES * 60 * 1000);
  const resetUrl = buildPasswordResetUrl(resetToken);

  user.resetPasswordTokenHash = resetTokenHash;
  user.resetPasswordExpiresAt = expiresAt;
  await user.save();

  let emailResult = null;
  try {
    emailResult = await sendPasswordResetEmail({
      expiresInMinutes: PASSWORD_RESET_TTL_MINUTES,
      fullName: user.fullName,
      resetUrl,
      to: user.email,
    });
  } catch (error) {
    console.error('[Auth] Password reset email failed:', {
      email: user.email,
      message: error.message,
    });
    throw createHttpError(502, 'Không gửi được email đặt lại mật khẩu. Vui lòng thử lại sau.');
  }

  if (emailResult?.skipped && !shouldExposeResetToken()) {
    throw createHttpError(503, 'Chưa cấu hình dịch vụ gửi email đặt lại mật khẩu.');
  }

  const payload = {
    emailSent: !emailResult?.skipped,
    expiresAt: expiresAt.toISOString(),
    message: emailResult?.skipped
      ? genericMessage
      : 'Hướng dẫn đặt lại mật khẩu đã được gửi tới email của bạn.',
  };

  if (shouldExposeResetToken()) {
    payload.resetToken = resetToken;
    payload.resetUrl = resetUrl;
    if (emailResult?.skipped) {
      payload.message = `Mã đặt lại mật khẩu đã được tạo. Mã có hiệu lực trong ${PASSWORD_RESET_TTL_MINUTES} phút.`;
    }
  }

  return payload;
};

const resetPassword = async ({ token, password, confirmPassword } = {}) => {
  const normalizedToken = String(token || '').trim();

  if (!normalizedToken) {
    throw createHttpError(400, 'Vui lòng nhập mã đặt lại mật khẩu.');
  }

  if (!password) {
    throw createHttpError(400, 'Vui lòng nhập mật khẩu mới.');
  }

  if (String(password).length < 6) {
    throw createHttpError(400, 'Mật khẩu mới phải có ít nhất 6 ký tự.');
  }

  if (confirmPassword !== undefined && String(password) !== String(confirmPassword)) {
    throw createHttpError(400, 'Mật khẩu xác nhận không khớp.');
  }

  const user = await User.findOne({
    resetPasswordTokenHash: hashToken(normalizedToken),
    resetPasswordExpiresAt: { $gt: new Date() },
  });

  if (!user) {
    throw createHttpError(400, 'Mã đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.');
  }

  user.passwordHash = hashPassword(password);
  user.resetPasswordTokenHash = '';
  user.resetPasswordExpiresAt = null;
  user.passwordChangedAt = new Date().toISOString();
  await user.save();

  return {
    message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.',
  };
};

module.exports = {
  getAuthUserFromRequest,
  loginUser,
  requestPasswordReset,
  resetPassword,
  registerUser,
  sanitizeUser,
};
