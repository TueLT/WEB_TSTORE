import React from 'react';

function Footer() {
  return (
    <footer className="samsung-footer">
      <div className="container-narrow">
        <div className="footer-top">
          <div className="footer-info">
            <p>Bản quyền ©2026 TSTORE. Bảo lưu mọi quyền.</p>
            <p>TSTORE - Cửa hàng điện thoại và phụ kiện công nghệ chính hãng.</p>
            <p>Hỗ trợ khách hàng: 8:00 - 21:30 mỗi ngày.</p>
            <p>Địa chỉ: TP. Hồ Chí Minh, Việt Nam.</p>
            <p>Hotline: 1900 6868 · Email: support@tstore.vn</p>
          </div>

          <div className="footer-service-grid" aria-label="Thông tin hỗ trợ TSTORE">
            <section>
              <h3>Mua hàng</h3>
              <p>Giao nhanh nội thành trong ngày</p>
              <p>Thanh toán COD, chuyển khoản, ví điện tử</p>
            </section>

            <section>
              <h3>Hỗ trợ</h3>
              <p>Tư vấn chọn máy theo nhu cầu</p>
              <p>Kiểm tra đơn hàng và bảo hành</p>
            </section>

            <section>
              <h3>Cam kết</h3>
              <p>Sản phẩm chính hãng, nguồn gốc rõ ràng</p>
              <p>Đổi trả minh bạch theo chính sách cửa hàng</p>
            </section>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-lang-links">
            <div className="footer-lang">
              <span>Việt Nam/Tiếng Việt</span>
            </div>
            
            <div className="footer-links">
              <a href="#">Bảo Mật</a>
              <a href="#">Pháp Lý</a>
              <a href="#">Điều Khoản</a>
            </div>
          </div>
          
          <div className="footer-social">
            <span className="social-text">Kết Nối với Chúng Tôi</span>
            <div className="social-icons">
              <a href="#" className="icon-link" aria-label="Facebook">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14.3 8.4V6.9c0-.8.2-1.2 1.3-1.2h1.5V3.1c-.7-.1-1.5-.1-2.2-.1-2.4 0-4.1 1.5-4.1 4.2v1.2H8.1v3h2.7V21h3.5v-9.6h2.6l.4-3h-3z" />
                </svg>
              </a>
              <a href="#" className="icon-link" aria-label="YouTube">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21.6 7.1a3 3 0 0 0-2.1-2.1C17.6 4.5 12 4.5 12 4.5s-5.6 0-7.5.5a3 3 0 0 0-2.1 2.1C2 9 2 12 2 12s0 3 .4 4.9A3 3 0 0 0 4.5 19c1.9.5 7.5.5 7.5.5s5.6 0 7.5-.5a3 3 0 0 0 2.1-2.1C22 15 22 12 22 12s0-3-.4-4.9zM10 15.5v-7l6 3.5-6 3.5z" />
                </svg>
              </a>
              <a href="#" className="icon-link" aria-label="Instagram">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7.7 2h8.6A5.7 5.7 0 0 1 22 7.7v8.6a5.7 5.7 0 0 1-5.7 5.7H7.7A5.7 5.7 0 0 1 2 16.3V7.7A5.7 5.7 0 0 1 7.7 2zm0 2A3.7 3.7 0 0 0 4 7.7v8.6A3.7 3.7 0 0 0 7.7 20h8.6a3.7 3.7 0 0 0 3.7-3.7V7.7A3.7 3.7 0 0 0 16.3 4H7.7zM12 7.3a4.7 4.7 0 1 1 0 9.4 4.7 4.7 0 0 1 0-9.4zm0 2a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4zm5-2.2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z" />
                </svg>
              </a>
              <a href="#" className="icon-link icon-link--zalo" aria-label="Zalo">Zalo</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
