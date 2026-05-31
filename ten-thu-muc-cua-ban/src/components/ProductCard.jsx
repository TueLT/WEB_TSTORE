import React from 'react';

const ProductCard = ({ product }) => {
  return (
    <div className="product-card">
      <div className="product-card__image-wrapper">
        {product.discount && <span className="discount-badge">{product.discount}</span>}
        <img src={product.image} alt={product.name} />
      </div>
      
      <div className="product-card__info">
        {product.tag && <span className="tag">{product.tag}</span>}
        <h3 className="name">{product.name}</h3>
        
        <div className="price-container">
          <span className="current-price">
            {product.price.toLocaleString('vi-VN')}₫
          </span>
          {product.oldPrice && (
            <span className="old-price">
              {product.oldPrice.toLocaleString('vi-VN')}₫
            </span>
          )}
        </div>
        
        <button className="add-to-cart">Thêm vào giỏ</button>
      </div>
    </div>
  );
};

export default ProductCard;