const getEmailConfig = () => {
  const provider = String(process.env.EMAIL_PROVIDER || '').trim().toLowerCase();
  const from = String(process.env.EMAIL_FROM || '').trim();
  const resendApiKey = String(process.env.RESEND_API_KEY || '').trim();

  return {
    from,
    isConfigured: provider === 'resend' && Boolean(from && resendApiKey),
    provider,
    resendApiKey,
  };
};

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const sendEmailWithResend = async ({ from, to, subject, html, text, apiKey }) => {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to,
      subject,
      html,
      text,
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMessage = payload?.message || payload?.error || JSON.stringify(payload);
    throw new Error(errorMessage || 'Không gửi được email.');
  }

  return payload;
};

const sendEmail = async ({ to, subject, html, text }) => {
  const config = getEmailConfig();

  if (!config.isConfigured) {
    return {
      skipped: true,
      reason: 'Email chưa được cấu hình.',
    };
  }

  if (config.provider === 'resend') {
    const payload = await sendEmailWithResend({
      apiKey: config.resendApiKey,
      from: config.from,
      html,
      subject,
      text,
      to,
    });

    return {
      id: payload?.id,
      provider: 'resend',
      skipped: false,
    };
  }

  return {
    skipped: true,
    reason: `Provider email "${config.provider}" chưa được hỗ trợ.`,
  };
};

const sendPasswordResetEmail = async ({ to, fullName, resetUrl, expiresInMinutes }) => {
  const safeName = escapeHtml(fullName || 'bạn');
  const safeResetUrl = escapeHtml(resetUrl);
  const safeExpires = escapeHtml(String(expiresInMinutes));
  const subject = 'Đặt lại mật khẩu TSTORE';
  const text = [
    `Xin chào ${fullName || 'bạn'},`,
    '',
    `Bạn vừa yêu cầu đặt lại mật khẩu TSTORE. Link này có hiệu lực trong ${expiresInMinutes} phút:`,
    resetUrl,
    '',
    'Nếu bạn không yêu cầu thao tác này, hãy bỏ qua email này.',
  ].join('\n');
  const html = `
    <div style="margin:0;padding:32px;background:#f5f7fb;font-family:Arial,sans-serif;color:#171717">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:18px;padding:32px;border:1px solid #e5e7eb">
        <p style="margin:0 0 8px;color:#d10019;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">TSTORE</p>
        <h1 style="margin:0 0 14px;font-size:26px;line-height:1.25">Đặt lại mật khẩu</h1>
        <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:#3f4654">Xin chào ${safeName}, bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản TSTORE.</p>
        <a href="${safeResetUrl}" style="display:inline-block;margin:6px 0 18px;padding:14px 22px;border-radius:12px;background:#d10019;color:#ffffff;text-decoration:none;font-weight:700">Đặt lại mật khẩu</a>
        <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#606775">Link có hiệu lực trong ${safeExpires} phút. Nếu nút không hoạt động, hãy sao chép đường dẫn bên dưới và dán vào trình duyệt.</p>
        <p style="margin:0 0 18px;padding:12px;border-radius:10px;background:#f3f4f6;color:#333;word-break:break-all;font-size:13px">${safeResetUrl}</p>
        <p style="margin:0;font-size:13px;line-height:1.6;color:#8a91a0">Nếu bạn không yêu cầu thao tác này, hãy bỏ qua email này.</p>
      </div>
    </div>
  `;

  return sendEmail({
    html,
    subject,
    text,
    to,
  });
};

module.exports = {
  getEmailConfig,
  sendEmail,
  sendPasswordResetEmail,
};
