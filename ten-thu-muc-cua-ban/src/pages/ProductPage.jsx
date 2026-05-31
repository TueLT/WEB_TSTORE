import React, { useEffect, useState } from 'react';

import { getProducts } from '../services/api';

const formatPrice = (value) => {
  const price = Number(value || 0);

  if (!Number.isFinite(price) || price <= 0) {
    return 'Lien he';
  }

  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(price);
};

const getStockBadgeClass = (stock) => {
  const normalizedStock = Number(stock || 0);

  if (normalizedStock > 10) return 'in-stock';
  if (normalizedStock > 0) return 'low-stock';
  return 'out-of-stock';
};

export default function ProductPage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        const productList = await getProducts();
        if (isMounted) {
          setProducts(Array.isArray(productList) ? productList : []);
          setErrorMessage('');
        }
      } catch {
        if (isMounted) {
          setErrorMessage('Khong the tai san pham tu backend.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="product-page">
      <div className="page-header">
        <div>
          <h1>Quan ly San pham</h1>
          <p>Danh sach san pham dang lay tu API backend.</p>
        </div>
        <button className="add-btn">+ Them moi</button>
      </div>

      {isLoading && <p>Dang tai san pham...</p>}
      {!isLoading && errorMessage && <p className="error-message">{errorMessage}</p>}
      {!isLoading && !errorMessage && products.length === 0 && <p>Chua co san pham nao.</p>}

      {!isLoading && !errorMessage && products.length > 0 && (
        <div className="product-grid">
          {products.map((product) => (
            <div className="product-card" key={product.id}>
              <div className="product-image">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} />
                ) : (
                  <span className="icon">{product.icon || 'SP'}</span>
                )}
                <span className={`status-badge ${getStockBadgeClass(product.stock)}`}>
                  {product.status}
                </span>
              </div>

              <div className="product-info">
                <span className="category">{product.category}</span>
                <h3>{product.name}</h3>
                <div className="price-row">
                  <span className="price">{formatPrice(product.priceBase || product.price)}</span>
                  <span className="stock">Kho: {Number(product.stock || 0)}</span>
                </div>
              </div>

              <div className="product-actions">
                <button className="edit-btn">Chinh sua</button>
                <button className="delete-btn">Xoa</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
