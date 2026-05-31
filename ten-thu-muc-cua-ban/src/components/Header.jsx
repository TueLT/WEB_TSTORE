import React from 'react';

const Header = () => {
  return (
    <header className="header">
      <div className="header__container">
        <div className="header__logo">
          <h2>Tech<span>Store</span></h2>
        </div>
        
        <div className="header__search">
          <input type="text" placeholder="Bạn cần tìm điện thoại gì?" />
          <button>Tìm kiếm</button>
        </div>

        <div className="header__actions">
          <div className="cart-icon">
            🛒 <span className="cart-count">3</span>
          </div>
          <button className="login-btn">Đăng nhập</button>
        </div>
      </div>
    </header>
  );
};

export default Header;