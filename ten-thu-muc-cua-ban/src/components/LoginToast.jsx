import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const KEYFRAMES = `
@keyframes loginToastIn {
  0%   { opacity: 0; transform: translateX(-50%) translateY(-120%); }
  60%  { transform: translateX(-50%) translateY(8px); }
  80%  { transform: translateX(-50%) translateY(-4px); }
  100% { opacity: 1; transform: translateX(-50%) translateY(0); }
}
@keyframes loginToastOut {
  0%   { opacity: 1; transform: translateX(-50%) translateY(0); }
  100% { opacity: 0; transform: translateX(-50%) translateY(-80%); }
}
`;

/**
 * Toast thông báo yêu cầu đăng nhập.
 * Props:
 *   visible  – boolean, có hiện không
 *   message  – string, nội dung thông báo
 *   onClose  – callback khi đóng
 */
export default function LoginToast({ visible, message, onClose }) {
  const [exiting, setExiting] = useState(false);

  // Mỗi lần visible → true, reset trạng thái exit
  useEffect(() => {
    if (visible) setExiting(false);
  }, [visible]);

  // Auto-dismiss sau 4 giây
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => handleClose(), 4000);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const handleClose = () => {
    setExiting(true);
    setTimeout(() => onClose?.(), 320);
  };

  if (!visible && !exiting) return null;

  return (
    <>
      {/* Inject keyframes 1 lần */}
      <style>{KEYFRAMES}</style>

      <div
        style={{
          position: 'fixed',
          top: '80px',           /* bên dưới header */
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10000,
          animation: exiting
            ? 'loginToastOut 0.32s ease forwards'
            : 'loginToastIn 0.55s cubic-bezier(0.34,1.56,0.64,1) forwards',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          color: '#fff',
          padding: '14px 22px 14px 18px',
          borderRadius: '14px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.08)',
          fontFamily: "'Inter', sans-serif",
          fontSize: '14px',
          fontWeight: 500,
          minWidth: '300px',
          maxWidth: '90vw',
          pointerEvents: 'auto',
          backdropFilter: 'blur(8px)',
        }}
        role="alert"
      >
        {/* Icon khóa */}
        <span style={{
          fontSize: '22px',
          flexShrink: 0,
          filter: 'drop-shadow(0 0 6px rgba(255,200,0,0.6))',
        }}>🔒</span>

        {/* Nội dung */}
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, marginBottom: '2px', color: '#fff' }}>
            {message || 'Vui lòng đăng nhập!'}
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.65)' }}>
            Bạn cần đăng nhập để sử dụng tính năng này.{' '}
            <Link
              to="/login?mode=login"
              style={{ color: '#60a5fa', fontWeight: 700, textDecoration: 'none' }}
            >
              Đăng nhập ngay →
            </Link>
          </div>
        </div>

        {/* Nút đóng */}
        <button
          onClick={handleClose}
          style={{
            background: 'rgba(255,255,255,0.12)',
            border: 'none',
            color: '#fff',
            width: '26px',
            height: '26px',
            borderRadius: '50%',
            cursor: 'pointer',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            lineHeight: 1,
          }}
          aria-label="Đóng"
        >
          ✕
        </button>
      </div>
    </>
  );
}
