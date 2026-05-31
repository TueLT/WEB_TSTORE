export const normalizeStockQuantity = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : null;
};

const getStockFromEntry = (entry) => {
  if (entry == null) return null;
  if (typeof entry === 'number') return normalizeStockQuantity(entry);
  return normalizeStockQuantity(entry.stock ?? entry.stockAvailable);
};

export const getQuantityByProductId = (items = []) =>
  items.reduce((summary, item) => {
    const productId = String(item.productId || item.id || '').trim();
    if (!productId) return summary;

    const current = summary.get(productId) || {
      productId,
      name: item.name || 'Sản phẩm',
      requestedQty: 0,
      stock: normalizeStockQuantity(item.stock ?? item.stockAvailable),
    };

    const parsedQty = Number(item.qty || 1);
    current.requestedQty += Number.isFinite(parsedQty) ? Math.max(1, Math.round(parsedQty)) : 1;
    if (current.stock == null) {
      current.stock = normalizeStockQuantity(item.stock ?? item.stockAvailable);
    }

    summary.set(productId, current);
    return summary;
  }, new Map());

export const findStockIssue = (items = [], stockByProductId = null) => {
  const quantityByProductId = getQuantityByProductId(items);

  for (const item of items) {
    if (!String(item.productId || item.id || '').trim()) {
      return {
        type: 'missing-product',
        name: item.name || 'Sản phẩm',
        message: 'Có sản phẩm trong đơn chưa có mã hợp lệ. Vui lòng xóa sản phẩm đó và chọn lại.',
      };
    }
  }

  for (const [productId, summary] of quantityByProductId.entries()) {
    const latestEntry = stockByProductId?.get(productId);
    const latestStock = stockByProductId ? getStockFromEntry(latestEntry) : summary.stock;
    const latestName = latestEntry?.name || summary.name;

    if (stockByProductId && !latestEntry) {
      return {
        type: 'missing-product',
        productId,
        name: summary.name,
        message: `Sản phẩm "${summary.name}" không còn tồn tại trong hệ thống.`,
      };
    }

    if (latestStock == null) {
      continue;
    }

    if (latestStock <= 0) {
      return {
        type: 'out-of-stock',
        productId,
        name: latestName,
        stock: latestStock,
        requestedQty: summary.requestedQty,
        message: `Sản phẩm "${latestName}" đã hết hàng. Vui lòng xóa khỏi giỏ hoặc chọn sản phẩm khác.`,
      };
    }

    if (summary.requestedQty > latestStock) {
      return {
        type: 'not-enough-stock',
        productId,
        name: latestName,
        stock: latestStock,
        requestedQty: summary.requestedQty,
        message: `Sản phẩm "${latestName}" chỉ còn ${latestStock} sản phẩm trong kho, nhưng bạn đang đặt ${summary.requestedQty}.`,
      };
    }
  }

  return null;
};

export const formatStockIssueMessage = (issue) =>
  issue?.message || 'Có sản phẩm không đủ tồn kho. Vui lòng kiểm tra lại giỏ hàng.';
