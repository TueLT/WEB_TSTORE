import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  createAdminProduct,
  deleteAdminProduct,
  deleteAdminQuestion,
  deleteAdminReview,
  getAdminQuestions,
  getAdminOrders,
  getAdminOverview,
  getAdminProducts,
  getAdminReviews,
  getAdminUsers,
  replyAdminQuestion,
  updateAdminOrderStatus,
  updateAdminProduct,
} from '../services/api';
import useAuthStore from '../store/useAuthStore';

const formatCurrency = (value = 0) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 })
    .format(Number(value || 0));

const formatDateTime = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleString('vi-VN', {
    hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric',
  });
};

const normalizeAdminText = (value = '') =>
  String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0111/g, 'd')
    .trim();

const getCategoryGroupKey = (category = '') => {
  const normalizedCategory = normalizeAdminText(category);

  if (normalizedCategory.includes('dien thoai')) return 'dien-thoai';
  if (normalizedCategory.includes('phu kien')) return 'phu-kien';
  if (normalizedCategory.includes('may tinh bang')) return 'may-tinh-bang';
  if (normalizedCategory.includes('laptop')) return 'laptop';

  return normalizedCategory || 'khac';
};

const slugifyAdminValue = (value = '') =>
  normalizeAdminText(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

const CATEGORY_GROUP_LABELS = {
  'dien-thoai': 'Điện thoại',
  'phu-kien': 'Phụ kiện',
  'may-tinh-bang': 'Máy tính bảng',
  laptop: 'Laptop',
  khac: 'Khác',
};

const getCategoryFormValue = (category = '') => {
  const categoryKey = getCategoryGroupKey(category);
  return CATEGORY_GROUP_LABELS[categoryKey] || category || 'Điện thoại';
};

const toTextLines = (items = []) => (Array.isArray(items) ? items.filter(Boolean).join('\n') : '');

const createDefaultProductForm = () => ({
  id: '',
  name: '',
  brand: 'samsung',
  series: 'Galaxy S',
  category: 'Điện thoại',
  priceBase: '',
  stock: '',
  imageUrl: '',
  sku: '',
  releaseDate: new Date().toISOString().slice(0, 10),
  disclaimer: '',
  featuresText: 'Thiết kế cao cấp\nHiệu năng mạnh mẽ',
  boxContentsText: 'Điện thoại\nCáp USB-C\nQue lấy SIM',
  storages: [{ id: '256gb', label: '256 GB | 12 GB RAM', price: '' }],
  colors: [{ id: 'black', name: 'Đen', hex: '#242424', imageUrl: '' }],
});

const initialProductForm = createDefaultProductForm();

const normalizeStorageFormRows = (storages = [], priceBase = '') => {
  if (!Array.isArray(storages) || storages.length === 0) {
    return [{ id: 'standard', label: 'Phiên bản tiêu chuẩn', price: String(priceBase || '') }];
  }

  return storages.map((storageItem, index) => ({
    id: storageItem.id || slugifyAdminValue(storageItem.label || `option-${index + 1}`),
    label: storageItem.label || `Phiên bản ${index + 1}`,
    price: String(storageItem.price || priceBase || ''),
  }));
};

const normalizeColorFormRows = (colors = [], imageUrl = '') => {
  if (!Array.isArray(colors) || colors.length === 0) {
    return [{ id: 'default', name: 'Mặc định', hex: '#242424', imageUrl: imageUrl || '' }];
  }

  return colors.map((colorItem, index) => ({
    id: colorItem.id || slugifyAdminValue(colorItem.name || `color-${index + 1}`),
    name: colorItem.name || `Màu ${index + 1}`,
    hex: colorItem.hex || '#242424',
    imageUrl: Array.isArray(colorItem.images) ? colorItem.images.join('\n') : imageUrl || '',
  }));
};

const buildProductFormFromRecord = (product = {}) => ({
  id: product.id || '',
  name: product.name || '',
  brand: product.brand || 'samsung',
  series: product.series || 'Galaxy S',
  category: getCategoryFormValue(product.category),
  priceBase: String(product.priceBase || ''),
  stock: String(product.stock || ''),
  imageUrl: product.imageUrl || '',
  sku: product.sku || '',
  releaseDate: product.releaseDate || new Date().toISOString().slice(0, 10),
  disclaimer: product.disclaimer || '',
  featuresText: toTextLines(product.features) || 'Thiết kế cao cấp\nHiệu năng mạnh mẽ',
  boxContentsText: toTextLines(product.boxContents) || 'Điện thoại\nCáp USB-C\nQue lấy SIM',
  storages: normalizeStorageFormRows(product.storages, product.priceBase),
  colors: normalizeColorFormRows(product.colors, product.imageUrl),
});

const splitTextLines = (value = '') =>
  String(value)
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);

const BRAND_OPTIONS = [
  { value: 'samsung', label: 'Samsung' },
  { value: 'apple', label: 'Apple' },
  { value: 'xiaomi', label: 'Xiaomi' },
  { value: 'oppo', label: 'OPPO' },
  { value: 'vivo', label: 'vivo' },
  { value: 'realme', label: 'realme' },
  { value: 'nothing', label: 'Nothing' },
  { value: 'other', label: 'Khác' },
];

const ORDER_STATUS_OPTIONS = [
  { value: 'pending', label: 'Đang xử lý' },
  { value: 'awaiting_payment', label: 'Chờ chuyển khoản' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'shipping', label: 'Đang vận chuyển' },
  { value: 'completed', label: 'Hoàn tất' },
  { value: 'cancelled', label: 'Đã hủy' },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'unpaid', label: 'Chưa thanh toán' },
  { value: 'pending', label: 'Chờ thanh toán' },
  { value: 'paid', label: 'Đã thanh toán' },
];

/* ─── SVG Line / Area Chart ─────────────────────────────────────────────── */
function LineChart({ data = [] }) {
  const W = 780, H = 220, PAD = { top: 16, right: 20, bottom: 36, left: 60 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const maxVal = Math.max(...data.map((d) => d.revenue || 0), 1);
  const pts = data.map((d, i) => ({
    x: PAD.left + (i / Math.max(data.length - 1, 1)) * innerW,
    y: PAD.top + innerH - ((d.revenue || 0) / maxVal) * innerH,
    label: d.month,
    value: d.revenue || 0,
  }));

  const polyline = pts.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath = pts.length < 2 ? '' :
    `M${pts[0].x},${PAD.top + innerH} ` +
    pts.map((p) => `L${p.x},${p.y}`).join(' ') +
    ` L${pts[pts.length - 1].x},${PAD.top + innerH} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => ({
    y: PAD.top + innerH - r * innerH,
    label: formatCurrency(r * maxVal),
  }));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: '100%', height: 'auto', overflow: 'visible' }}
      role="img"
      aria-label="Biểu đồ doanh thu"
    >
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1259c3" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#1259c3" stopOpacity="0.02" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Y-axis grid lines */}
      {yTicks.map((t) => (
        <g key={t.y}>
          <line x1={PAD.left} x2={PAD.left + innerW} y1={t.y} y2={t.y}
            stroke="rgba(35,74,116,0.12)" strokeWidth="1" strokeDasharray="4 4" />
          <text x={PAD.left - 8} y={t.y + 4} textAnchor="end"
            fontSize="10" fill="rgba(45,71,103,0.62)">{t.label}</text>
        </g>
      ))}

      {/* Area fill */}
      {areaPath && <path d={areaPath} fill="url(#areaGrad)" />}

      {/* Line */}
      {pts.length >= 2 && (
        <polyline
          points={polyline}
          fill="none"
          stroke="#1259c3"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          filter="url(#glow)"
        />
      )}

      {/* Data points + labels */}
      {pts.map((p) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r="5" fill="#fff" stroke="#1259c3" strokeWidth="2.5" />
          <text x={p.x} y={PAD.top + innerH + 18} textAnchor="middle"
            fontSize="11" fill="rgba(45,71,103,0.72)">{p.label}</text>
          {/* Tooltip on hover via title */}
          <title>{p.label}: {formatCurrency(p.value)}</title>
        </g>
      ))}
    </svg>
  );
}

/* ─── Mini donut for rating distribution ───────────────────────────────── */
function MiniDonut({ value = 0, max = 5, color = '#1259c3', size = 56 }) {
  const r = 20, cx = 28, cy = 28;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  return (
    <svg width={size} height={size} viewBox="0 0 56 56">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(35,74,116,0.14)" strokeWidth="7" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="7"
        strokeDasharray={`${pct * circ} ${circ}`}
        strokeLinecap="round" transform="rotate(-90 28 28)" />
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#17345f">
        {value}
      </text>
    </svg>
  );
}

/* ════════════════════════════════════════════════════════════════════════ */
export default function AdminDashboard() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [productForm, setProductForm] = useState(initialProductForm);
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [reviewFilter, setReviewFilter] = useState('all');
  const [questionFilter, setQuestionFilter] = useState('pending');
  const [questionReplies, setQuestionReplies] = useState({});
  const [savingQuestionId, setSavingQuestionId] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  const isAdmin = user?.role === 'admin';

  const loadAdminData = async () => {
    setLoading(true); setErrorMessage('');
    try {
      const [overviewRes, productsRes, reviewsRes, ordersRes, questionsRes, usersRes] = await Promise.all([
        getAdminOverview(), getAdminProducts(), getAdminReviews(), getAdminOrders(), getAdminQuestions(), getAdminUsers(),
      ]);
      setOverview(overviewRes || null);
      setProducts(Array.isArray(productsRes) ? productsRes : []);
      setReviews(Array.isArray(reviewsRes) ? reviewsRes : []);
      setOrders(Array.isArray(ordersRes) ? ordersRes : []);
      setUsers(Array.isArray(usersRes) ? usersRes : []);
      const normalizedQuestions = Array.isArray(questionsRes) ? questionsRes : [];
      setQuestions(normalizedQuestions);
      setQuestionReplies(
        normalizedQuestions.reduce((accumulator, questionItem) => {
          accumulator[questionItem.id] = questionItem.answer || '';
          return accumulator;
        }, {})
      );
    } catch (err) {
      setErrorMessage(err?.response?.data?.message || 'Không thể tải dữ liệu quản trị. Vui lòng thử lại.');
    } finally { setLoading(false); }
  };

  useEffect(() => { if (isAuthenticated && isAdmin) loadAdminData(); }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    if (!actionMessage) return;
    const t = setTimeout(() => setActionMessage(''), 2500);
    return () => clearTimeout(t);
  }, [actionMessage]);

  /* ── Product form handlers ── */
  const handleProductFormChange = (e) => {
    const { name, value } = e.target;
    setProductForm((p) => ({ ...p, [name]: value }));
  };
  const handleProductVariantChange = (fieldName, index, key, value) => {
    setProductForm((currentForm) => ({
      ...currentForm,
      [fieldName]: currentForm[fieldName].map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item
      ),
    }));
  };
  const addProductVariantRow = (fieldName) => {
    setProductForm((currentForm) => ({
      ...currentForm,
      [fieldName]: [
        ...currentForm[fieldName],
        fieldName === 'storages'
          ? { id: '', label: '', price: currentForm.priceBase || '' }
          : { id: '', name: '', hex: '#242424', imageUrl: currentForm.imageUrl || '' },
      ],
    }));
  };
  const removeProductVariantRow = (fieldName, index) => {
    setProductForm((currentForm) => {
      if (currentForm[fieldName].length <= 1) return currentForm;
      return {
        ...currentForm,
        [fieldName]: currentForm[fieldName].filter((_, itemIndex) => itemIndex !== index),
      };
    });
  };
  const openCreateProductForm = () => {
    setEditingProductId('');
    setProductForm(createDefaultProductForm());
    setIsProductFormOpen(true);
  };
  const resetProductForm = () => { setEditingProductId(''); setProductForm(createDefaultProductForm()); setIsProductFormOpen(false); };
  const handleEditProduct = (p) => {
    setEditingProductId(p.id);
    setProductForm(buildProductFormFromRecord(p));
    setIsProductFormOpen(true);
    setActiveTab('products');
  };
  const handleSubmitProduct = async (e) => {
    e.preventDefault(); setSavingProduct(true); setErrorMessage('');
    try {
      const basePrice = Number(productForm.priceBase);
      const mainImageUrl = productForm.imageUrl.trim();
      const storages = productForm.storages.map((storageItem, index) => {
        const label = storageItem.label.trim() || `Phiên bản ${index + 1}`;
        const price = Number(storageItem.price || basePrice);
        return {
          id: slugifyAdminValue(storageItem.id || label) || `option-${index + 1}`,
          label,
          price: Number.isFinite(price) && price > 0 ? Math.round(price) : Math.round(basePrice || 0),
        };
      });
      const colors = productForm.colors.map((colorItem, index) => {
        const name = colorItem.name.trim() || `Màu ${index + 1}`;
        const images = splitTextLines(colorItem.imageUrl || mainImageUrl);
        return {
          id: slugifyAdminValue(colorItem.id || name) || `color-${index + 1}`,
          name,
          hex: colorItem.hex || '#242424',
          images: images.length > 0 ? images : mainImageUrl ? [mainImageUrl] : [],
        };
      });
      const payload = {
        id: productForm.id.trim(),
        name: productForm.name.trim(),
        brand: productForm.brand.trim(),
        series: productForm.series.trim(),
        category: productForm.category.trim(),
        imageUrl: mainImageUrl || colors[0]?.images?.[0] || '',
        priceBase: basePrice,
        stock: Number(productForm.stock),
        sku: productForm.sku.trim(),
        releaseDate: productForm.releaseDate,
        disclaimer: productForm.disclaimer.trim(),
        features: splitTextLines(productForm.featuresText),
        boxContents: splitTextLines(productForm.boxContentsText),
        storages,
        colors,
      };
      if (editingProductId) { await updateAdminProduct(editingProductId, payload); setActionMessage('✅ Đã cập nhật sản phẩm.'); }
      else { await createAdminProduct(payload); setActionMessage('✅ Đã thêm sản phẩm mới.'); }
      resetProductForm(); await loadAdminData();
    } catch (err) { setErrorMessage(err?.response?.data?.message || 'Không thể lưu sản phẩm.'); }
    finally { setSavingProduct(false); }
  };
  const handleDeleteProduct = async (p) => {
    if (!window.confirm(`Xóa sản phẩm "${p.name}"?`)) return;
    try { await deleteAdminProduct(p.id); setActionMessage('🗑️ Đã xóa sản phẩm thành công.'); await loadAdminData(); }
    catch (err) { setErrorMessage(err?.response?.data?.message || 'Không thể xóa sản phẩm.'); }
  };
  const handleDeleteReview = async (r) => {
    if (!window.confirm('Xóa đánh giá này?')) return;
    try { await deleteAdminReview(r.id); setActionMessage('🗑️ Đã xóa đánh giá thành công.'); await loadAdminData(); }
    catch (err) { setErrorMessage(err?.response?.data?.message || 'Không thể xóa đánh giá.'); }
  };

  /* ── Derived data ── */
  const handleReplyQuestionChange = (questionId, value) => {
    setQuestionReplies((currentReplies) => ({ ...currentReplies, [questionId]: value }));
  };

  const handleReplyQuestion = async (questionItem) => {
    const answer = String(questionReplies[questionItem.id] || '').trim();
    if (!answer) {
      setErrorMessage('Vui lòng nhập nội dung trả lời trước khi gửi.');
      return;
    }

    setSavingQuestionId(questionItem.id);
    setErrorMessage('');

    try {
      const response = await replyAdminQuestion(questionItem.id, { answer });
      const updatedQuestion = response?.question;
      if (updatedQuestion) {
        setQuestions((currentQuestions) =>
          currentQuestions.map((item) => (item.id === updatedQuestion.id ? {
            ...item,
            ...updatedQuestion,
            productName: item.productName || updatedQuestion.productName,
          } : item))
        );
        setQuestionReplies((currentReplies) => ({
          ...currentReplies,
          [updatedQuestion.id]: updatedQuestion.answer || answer,
        }));
      }
      setActionMessage('Đã gửi câu trả lời cho người dùng.');
    } catch (err) {
      setErrorMessage(err?.response?.data?.message || 'Không thể trả lời câu hỏi lúc này.');
    } finally {
      setSavingQuestionId('');
    }
  };

  const handleDeleteQuestion = async (questionItem) => {
    if (!window.confirm('Xóa câu hỏi này?')) return;

    try {
      await deleteAdminQuestion(questionItem.id);
      setQuestions((currentQuestions) => currentQuestions.filter((item) => item.id !== questionItem.id));
      setQuestionReplies((currentReplies) => {
        const nextReplies = { ...currentReplies };
        delete nextReplies[questionItem.id];
        return nextReplies;
      });
      setActionMessage('Đã xóa câu hỏi thành công.');
    } catch (err) {
      setErrorMessage(err?.response?.data?.message || 'Không thể xóa câu hỏi.');
    }
  };

  const handleUpdateOrderStatus = async (order, payload) => {
    try {
      const response = await updateAdminOrderStatus(order.id, payload);
      const updatedOrder = response?.order;
      if (updatedOrder) {
        setOrders((currentOrders) =>
          currentOrders.map((orderItem) => (orderItem.id === updatedOrder.id ? updatedOrder : orderItem))
        );
      }
      setActionMessage('Đã cập nhật trạng thái đơn hàng.');
    } catch (err) {
      setErrorMessage(err?.response?.data?.message || 'Không thể cập nhật trạng thái đơn hàng.');
    }
  };

  const filteredProducts = useMemo(() => {
    const q = productSearch.toLowerCase();
    return q ? products.filter((p) => (p.name || '').toLowerCase().includes(q) || (p.id || '').toLowerCase().includes(q)) : products;
  }, [products, productSearch]);

  const lowStockProducts = useMemo(() => products.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= 10), [products]);
  const outOfStockProducts = useMemo(() => products.filter((p) => Number(p.stock) <= 0), [products]);
  const totalStockCount = useMemo(
    () => products.reduce((sum, productItem) => sum + Math.max(0, Number(productItem.stock || 0)), 0),
    [products]
  );
  const inventoryByCategory = useMemo(() => {
    const groupedInventory = new Map();

    products.forEach((productItem) => {
      const categoryKey = getCategoryGroupKey(productItem.category);
      const currentGroup = groupedInventory.get(categoryKey) || {
        key: categoryKey,
        label: CATEGORY_GROUP_LABELS[categoryKey] || productItem.category || 'Khác',
        totalStock: 0,
        totalProducts: 0,
      };

      currentGroup.totalStock += Math.max(0, Number(productItem.stock || 0));
      currentGroup.totalProducts += 1;
      groupedInventory.set(categoryKey, currentGroup);
    });

    return Array.from(groupedInventory.values());
  }, [products]);

  const filteredReviews = useMemo(() => {
    if (reviewFilter === 'all') return reviews;
    const score = Number(reviewFilter);
    return reviews.filter((r) => Number(r.rating) === score);
  }, [reviews, reviewFilter]);

  const filteredQuestions = useMemo(() => {
    if (questionFilter === 'all') return questions;
    if (questionFilter === 'answered') return questions.filter((questionItem) => questionItem.status === 'answered' || questionItem.answer);
    return questions.filter((questionItem) => questionItem.status !== 'answered' && !questionItem.answer);
  }, [questions, questionFilter]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders;
    return orders.filter((order) => order.orderStatus === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const avgRating = useMemo(() => {
    if (!reviews.length) return 0;
    return (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1);
  }, [reviews]);

  const ratingCounts = useMemo(() =>
    [5, 4, 3, 2, 1].map((s) => ({ star: s, count: reviews.filter((r) => Number(r.rating) === s).length }))
  , [reviews]);

  const pendingQuestionCount = useMemo(
    () => questions.filter((questionItem) => questionItem.status !== 'answered' && !questionItem.answer).length,
    [questions]
  );

  /* ── NAV items ── */
  const userStats = useMemo(() => ({
    total: users.length,
    admin: users.filter((item) => item.role === 'admin').length,
    user: users.filter((item) => item.role !== 'admin').length,
  }), [users]);

  const NAV = [
    { key: 'overview',   label: '📊 Tổng quan' },
    { key: 'orders',     label: '🧾 Đơn hàng' },
    { key: 'products',   label: '📦 Sản phẩm' },
    { key: 'reviews',    label: '⭐ Đánh giá' },
    { key: 'questions',  label: `💬 Hỏi đáp${pendingQuestionCount ? ` (${pendingQuestionCount})` : ''}` },
    { key: 'inventory',  label: '🔔 Tồn kho' },
    { key: 'users',      label: '👥 Người dùng' },
  ];

  const selectedBrandLabel = BRAND_OPTIONS.find((brandOption) => brandOption.value === productForm.brand)?.label
    || productForm.brand
    || 'Thương hiệu';
  const productPreviewImageUrl = productForm.imageUrl.trim()
    || productForm.colors
      .flatMap((colorItem) => splitTextLines(colorItem.imageUrl))
      .find(Boolean)
    || '';
  const productPreviewPrice = Number(productForm.priceBase || productForm.storages?.[0]?.price || 0);
  const productPreviewStock = Number(productForm.stock || 0);
  const productPreviewStockMeta = productPreviewStock <= 0
    ? { label: 'Chưa nhập kho', tone: 'danger' }
    : productPreviewStock <= 10
      ? { label: `Sắp hết · ${productPreviewStock} sp`, tone: 'warning' }
      : { label: `Sẵn hàng · ${productPreviewStock} sp`, tone: 'success' };

  if (!isAuthenticated) return <Navigate to="/login?mode=login" replace />;

  if (!isAdmin) return (
    <section className="admin-denied-page">
      <div className="admin-denied-card">
        <h1>Chỉ tài khoản quản trị mới được truy cập</h1>
        <p>Tài khoản hiện tại không có quyền vào trang này.</p>
        <div className="admin-denied-actions">
          <button type="button" onClick={logout}>Đăng xuất</button>
          <Link to="/">Về trang chủ</Link>
        </div>
      </div>
    </section>
  );

  return (
    <div className="admin-layout">
      {/* ── SIDEBAR ── */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <span className="icon">👑</span>
          <h2>TSTORE Admin</h2>
        </div>

        <nav className="admin-nav">
          {NAV.map((item) => (
            <button
              key={item.key}
              type="button"
              className={activeTab === item.key ? 'active' : ''}
              onClick={() => setActiveTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <p>{user?.fullName || 'Quản trị viên'}</p>
          <button type="button" onClick={logout}>Đăng xuất</button>
          <Link to="/">← Về cửa hàng</Link>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p className="admin-kicker">Hệ thống quản trị</p>
            <h1>Điều hành cửa hàng điện thoại</h1>
          </div>
          <button type="button" className="admin-refresh-btn" onClick={loadAdminData}>
            🔄 Làm mới
          </button>
        </header>

        {actionMessage && <div className="admin-banner success">{actionMessage}</div>}
        {errorMessage  && <div className="admin-banner error">{errorMessage}</div>}

        {loading ? (
          <div className="admin-loading-card">⏳ Đang đồng bộ dữ liệu...</div>
        ) : (
          <>
            {/* ════════ TAB: OVERVIEW ════════ */}
            {activeTab === 'overview' && (
              <section className="admin-overview-tab">
                {/* KPI row */}
                <div className="admin-stat-grid">
                  {[
                    { label: 'Doanh thu 6 tháng', value: formatCurrency(overview?.totals?.totalRevenue || 0), icon: '💰', color: '#1259c3' },
                    { label: 'Đơn hàng đã lưu', value: Number(overview?.totals?.totalOrders || 0).toLocaleString('vi-VN'), icon: '🛒', color: '#0ea56a' },
                    { label: 'Sản phẩm sắp hết', value: Number(overview?.totals?.lowStockCount ?? lowStockProducts.length), icon: '⚠️', color: '#f5a623' },
                    { label: 'Sản phẩm hết hàng', value: Number(overview?.totals?.outOfStockCount ?? outOfStockProducts.length), icon: '🚫', color: '#e74c3c' },
                    { label: 'Tổng đánh giá', value: Number(overview?.totals?.totalReviews || 0), icon: '⭐', color: '#9b59b6' },
                    { label: 'Tổng tồn kho', value: Number(overview?.totals?.totalStock ?? totalStockCount).toLocaleString('vi-VN'), icon: '📦', color: '#e74c3c' },
                    { label: 'Mã sản phẩm', value: Number(overview?.totals?.totalProducts ?? products.length).toLocaleString('vi-VN'), icon: '🏷️', color: '#7f8c8d' },
                    { label: 'Đánh giá trung bình', value: `${avgRating} / 5`, icon: '📊', color: '#1abc9c' },
                    { label: 'Hỏi đáp chờ trả lời', value: Number(overview?.totals?.unansweredQuestions ?? pendingQuestionCount), icon: '💬', color: '#00d2ff' },
                  ].map((kpi) => (
                    <article className="admin-stat-card" key={kpi.label} style={{ borderTop: `3px solid ${kpi.color}` }}>
                      <span style={{ fontSize: '26px' }}>{kpi.icon}</span>
                      <h3>{kpi.label}</h3>
                      <p style={{ color: kpi.color }}>{kpi.value}</p>
                    </article>
                  ))}
                </div>

                {/* Line chart */}
                <section className="admin-revenue-chart">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <h2>📈 Biểu đồ doanh thu 6 tháng gần nhất</h2>
                    <span style={{ fontSize: '12px', color: 'rgba(45,71,103,0.62)' }}>Di chuột lên điểm để xem chi tiết</span>
                  </div>
                  <LineChart data={overview?.revenueSeries || []} />
                </section>

                {/* Top products table */}
                <section className="admin-revenue-chart" style={{ marginTop: '20px' }}>
                  <h2>🏆 Top sản phẩm theo tồn kho & trạng thái</h2>
                  <div className="admin-table-shell" style={{ marginTop: '14px' }}>
                    <table className="admin-table">
                      <thead><tr><th>Sản phẩm</th><th>Dòng</th><th>Giá</th><th>Tồn</th><th>Trạng thái</th></tr></thead>
                      <tbody>
                        {products.slice(0, 8).map((p) => (
                          <tr key={p.id}>
                            <td>{p.name}</td>
                            <td>{p.series}</td>
                            <td>{formatCurrency(p.priceBase)}</td>
                            <td>
                              <span style={{ color: Number(p.stock) <= 0 ? '#e74c3c' : Number(p.stock) <= 10 ? '#f5a623' : '#0ea56a', fontWeight: 700 }}>
                                {p.stock}
                              </span>
                            </td>
                            <td>
                              <span className={`status-tag ${p.status === 'Hết hàng' ? 'danger' : p.status === 'Sắp hết' ? 'warning' : 'success'}`}>
                                {p.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </section>
            )}

            {/* ════════ TAB: ORDERS ════════ */}
            {activeTab === 'orders' && (
              <section className="admin-reviews-tab">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '18px', flexWrap: 'wrap' }}>
                  <div>
                    <h2 style={{ margin: 0 }}>Đơn hàng đã lưu</h2>
                    <p style={{ margin: '6px 0 0', color: 'rgba(45,71,103,0.68)', fontSize: '13px' }}>
                      Dữ liệu được đọc từ Server/database/orders.json
                    </p>
                  </div>

                  <select
                    value={orderStatusFilter}
                    onChange={(event) => setOrderStatusFilter(event.target.value)}
                    style={{ minWidth: '190px', padding: '9px 12px', borderRadius: '10px', border: '1px solid rgba(98,128,170,0.28)', background: '#ffffff', color: '#163255' }}
                  >
                    <option value="all">Tất cả trạng thái</option>
                    {ORDER_STATUS_OPTIONS.map((status) => (
                      <option key={status.value} value={status.value}>{status.label}</option>
                    ))}
                  </select>
                </div>

                <div className="admin-table-shell">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Mã đơn</th>
                        <th>Khách hàng</th>
                        <th>Sản phẩm</th>
                        <th>Tổng tiền</th>
                        <th>Thanh toán</th>
                        <th>Trạng thái</th>
                        <th>Ngày tạo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((order) => (
                        <tr key={order.id}>
                          <td style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>#{order.code}</td>
                          <td>
                            <div style={{ fontWeight: 700 }}>{order.customer?.fullName || '-'}</div>
                            <div style={{ color: 'rgba(45,71,103,0.68)', fontSize: '12px' }}>{order.customer?.phone || '-'}</div>
                            <div style={{ color: 'rgba(45,71,103,0.56)', fontSize: '12px', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.customer?.address || '-'}</div>
                          </td>
                          <td style={{ maxWidth: '220px' }}>
                            {(order.items || []).map((item) => (
                              <div key={`${order.id}-${item.cartItemId}`} style={{ marginBottom: '6px' }}>
                                <strong>{item.name}</strong>
                                <div style={{ color: 'rgba(45,71,103,0.64)', fontSize: '12px' }}>
                                  {item.qty} x {formatCurrency(item.price)}
                                </div>
                              </div>
                            ))}
                          </td>
                          <td style={{ whiteSpace: 'nowrap', fontWeight: 800 }}>{formatCurrency(order.amount || order.totals?.finalAmount || 0)}</td>
                          <td>
                            <div>{order.paymentMethodLabel || order.paymentMethod}</div>
                            <select
                              value={order.paymentStatus || 'pending'}
                              onChange={(event) => handleUpdateOrderStatus(order, { paymentStatus: event.target.value })}
                              style={{ marginTop: '6px', maxWidth: '150px', padding: '6px 8px', borderRadius: '8px', border: '1px solid rgba(98,128,170,0.28)', background: '#ffffff', color: '#163255' }}
                            >
                              {PAYMENT_STATUS_OPTIONS.map((status) => (
                                <option key={status.value} value={status.value}>{status.label}</option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <select
                              value={order.orderStatus || 'pending'}
                              onChange={(event) => handleUpdateOrderStatus(order, { orderStatus: event.target.value })}
                              style={{ maxWidth: '170px', padding: '6px 8px', borderRadius: '8px', border: '1px solid rgba(98,128,170,0.28)', background: '#ffffff', color: '#163255' }}
                            >
                              {ORDER_STATUS_OPTIONS.map((status) => (
                                <option key={status.value} value={status.value}>{status.label}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(order.createdAt)}</td>
                        </tr>
                      ))}

                      {filteredOrders.length === 0 && (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '28px', color: 'rgba(45,71,103,0.62)' }}>
                            Chưa có đơn hàng phù hợp.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ════════ TAB: PRODUCTS ════════ */}
            {activeTab === 'products' && (
              <section className="admin-products-tab">
                <div className="admin-panel-title admin-panel-title--products">
                  <div>
                    <h2>{editingProductId ? '✏️ Cập nhật sản phẩm' : '📦 Quản lý sản phẩm'}</h2>
                    <p>Thêm sản phẩm mới, cập nhật giá, tồn kho và thông tin hiển thị ở cửa hàng.</p>
                  </div>
                  <div className="admin-panel-actions">
                    <button type="button" className="admin-panel-primary-action" onClick={openCreateProductForm}>
                      {isProductFormOpen && !editingProductId ? 'Đang thêm sản phẩm' : 'Thêm sản phẩm'}
                    </button>
                    {(editingProductId || isProductFormOpen) && (
                      <button type="button" className="admin-panel-secondary-action" onClick={resetProductForm}>Đóng form</button>
                    )}
                  </div>
                </div>

                {isProductFormOpen && (
                  <form className="admin-product-form" onSubmit={handleSubmitProduct}>
                    <div className="admin-product-form-hero full-row">
                      <div className="admin-product-form-heading">
                        <span>{editingProductId ? 'Đang chỉnh sửa' : 'Tạo sản phẩm mới'}</span>
                        <h3>{editingProductId ? 'Làm mới thông tin bán hàng' : 'Thêm sản phẩm đẹp và đầy đủ hơn'}</h3>
                        <p>Điền thông tin theo từng nhóm, xem nhanh ảnh - giá - tồn kho trước khi lưu.</p>
                      </div>
                      <div className="admin-product-preview" aria-label="Xem trước sản phẩm">
                        <div className="admin-product-preview__image">
                          {productPreviewImageUrl ? (
                            <img
                              src={productPreviewImageUrl}
                              alt={productForm.name || 'Ảnh xem trước sản phẩm'}
                              onError={(event) => { event.currentTarget.style.display = 'none'; }}
                            />
                          ) : (
                            <span>Ảnh</span>
                          )}
                        </div>
                        <div className="admin-product-preview__body">
                          <span>{selectedBrandLabel} · {productForm.category || 'Danh mục'}</span>
                          <strong>{productForm.name || 'Tên sản phẩm'}</strong>
                          <p>{productForm.series || 'Dòng sản phẩm'}</p>
                          <div className="admin-product-preview__meta">
                            <b>{productPreviewPrice > 0 ? formatCurrency(productPreviewPrice) : 'Chưa nhập giá'}</b>
                            <em className={productPreviewStockMeta.tone}>{productPreviewStockMeta.label}</em>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="admin-form-section full-row">
                      <div className="admin-form-section-title">
                        <span>01</span>
                        <div>
                          <h3>Thông tin hiển thị</h3>
                          <p>Những trường này sẽ xuất hiện ở danh sách sản phẩm và phần đầu trang chi tiết.</p>
                        </div>
                      </div>
                    </div>

                    <label>Mã sản phẩm
                      <input type="text" name="id" value={productForm.id} onChange={handleProductFormChange}
                        placeholder="vd: samsung-galaxy-s26-ultra" disabled={Boolean(editingProductId)} />
                    </label>
                    <label>Tên sản phẩm
                      <input type="text" name="name" value={productForm.name} onChange={handleProductFormChange} required />
                    </label>
                    <label>Thương hiệu
                      <select name="brand" value={productForm.brand} onChange={handleProductFormChange}>
                        {BRAND_OPTIONS.map((brandOption) => (
                          <option key={brandOption.value} value={brandOption.value}>{brandOption.label}</option>
                        ))}
                      </select>
                    </label>
                    <label>Dòng máy
                      <input type="text" name="series" value={productForm.series} onChange={handleProductFormChange} required />
                    </label>
                    <label>Danh mục
                      <select name="category" value={productForm.category} onChange={handleProductFormChange}>
                        <option>Điện thoại</option>
                        <option>Phụ kiện</option>
                        <option>Máy tính bảng</option>
                        <option>Laptop</option>
                      </select>
                    </label>
                    <label>Giá gốc (VND)
                      <input type="number" min="50000" step="1000" name="priceBase" value={productForm.priceBase} onChange={handleProductFormChange} required />
                    </label>
                    <label>Tồn kho
                      <input type="number" min="0" name="stock" value={productForm.stock} onChange={handleProductFormChange} required />
                    </label>
                    <label>SKU
                      <input type="text" name="sku" value={productForm.sku} onChange={handleProductFormChange} placeholder="vd: SS-S26U-256" />
                    </label>
                    <label>Ngày mở bán
                      <input type="date" name="releaseDate" value={productForm.releaseDate} onChange={handleProductFormChange} />
                    </label>
                    <label className="full-row">Ảnh đại diện sản phẩm
                      <input type="text" name="imageUrl" value={productForm.imageUrl} onChange={handleProductFormChange} placeholder="https://... hoặc /images/catalog/ten-anh.jpg" />
                    </label>
                    {productForm.imageUrl && (
                      <div className="admin-product-image-note full-row">
                        <img src={productForm.imageUrl} alt="Ảnh đại diện sản phẩm" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                        <span>Ảnh này dùng làm ảnh mặc định ở danh sách và trang chi tiết.</span>
                      </div>
                    )}

                    <div className="admin-form-section full-row">
                      <div className="admin-form-section-title">
                        <span>02</span>
                        <div>
                          <h3>Thông tin trang chi tiết</h3>
                          <p>Nhập mỗi dòng một ý để hiển thị thành badge/từng dòng trong trang sản phẩm.</p>
                        </div>
                      </div>
                    </div>

                    <label className="full-row">Đặc điểm nổi bật
                      <textarea name="featuresText" value={productForm.featuresText} onChange={handleProductFormChange} rows={4} />
                    </label>
                    <label className="full-row">Hộp sản phẩm gồm
                      <textarea name="boxContentsText" value={productForm.boxContentsText} onChange={handleProductFormChange} rows={4} />
                    </label>
                    <label className="full-row">Ghi chú / disclaimer
                      <textarea name="disclaimer" value={productForm.disclaimer} onChange={handleProductFormChange} rows={3} placeholder="vd: Không đi kèm củ sạc." />
                    </label>

                    <div className="admin-form-section full-row">
                      <div className="admin-form-section-title">
                        <span>03</span>
                        <div>
                          <h3>Phiên bản bộ nhớ</h3>
                          <p>Quản lý từng cấu hình và mức giá bán tương ứng.</p>
                        </div>
                      </div>
                      <button type="button" className="admin-small-action" onClick={() => addProductVariantRow('storages')}>Thêm phiên bản</button>
                    </div>
                    <div className="admin-dynamic-list full-row">
                      {productForm.storages.map((storageItem, index) => (
                        <div className="admin-variant-row admin-variant-row--storage" key={`storage-${index}`}>
                          <label>ID
                            <input value={storageItem.id} onChange={(event) => handleProductVariantChange('storages', index, 'id', event.target.value)} placeholder="256gb" />
                          </label>
                          <label>Tên phiên bản
                            <input value={storageItem.label} onChange={(event) => handleProductVariantChange('storages', index, 'label', event.target.value)} placeholder="256 GB | 12 GB RAM" />
                          </label>
                          <label>Giá phiên bản
                            <input type="number" min="0" step="1000" value={storageItem.price} onChange={(event) => handleProductVariantChange('storages', index, 'price', event.target.value)} />
                          </label>
                          <button type="button" className="admin-remove-row" onClick={() => removeProductVariantRow('storages', index)} disabled={productForm.storages.length <= 1}>Xóa</button>
                        </div>
                      ))}
                    </div>

                    <div className="admin-form-section full-row">
                      <div className="admin-form-section-title">
                        <span>04</span>
                        <div>
                          <h3>Màu sắc và ảnh</h3>
                          <p>Mỗi màu có thể có một hoặc nhiều URL ảnh, mỗi dòng một ảnh.</p>
                        </div>
                      </div>
                      <button type="button" className="admin-small-action" onClick={() => addProductVariantRow('colors')}>Thêm màu</button>
                    </div>
                    <div className="admin-dynamic-list full-row">
                      {productForm.colors.map((colorItem, index) => (
                        <div className="admin-variant-row admin-variant-row--color" key={`color-${index}`}>
                          <label>ID
                            <input value={colorItem.id} onChange={(event) => handleProductVariantChange('colors', index, 'id', event.target.value)} placeholder="titan-black" />
                          </label>
                          <label>Tên màu
                            <input value={colorItem.name} onChange={(event) => handleProductVariantChange('colors', index, 'name', event.target.value)} placeholder="Đen Titan" />
                          </label>
                          <label>Mã màu
                            <input type="color" value={colorItem.hex || '#242424'} onChange={(event) => handleProductVariantChange('colors', index, 'hex', event.target.value)} />
                          </label>
                          <label>Ảnh màu
                            <textarea value={colorItem.imageUrl} onChange={(event) => handleProductVariantChange('colors', index, 'imageUrl', event.target.value)} rows={2} placeholder="Mỗi dòng 1 đường dẫn ảnh" />
                          </label>
                          <button type="button" className="admin-remove-row" onClick={() => removeProductVariantRow('colors', index)} disabled={productForm.colors.length <= 1}>Xóa</button>
                        </div>
                      ))}
                    </div>

                    <button type="submit" className="admin-form-primary" disabled={savingProduct}>
                      {savingProduct ? 'Đang lưu...' : editingProductId ? 'Lưu cập nhật' : 'Tạo sản phẩm'}
                    </button>
                  </form>
                )}

                {/* Search */}
                <div className="admin-product-toolbar">
                  <label className="admin-product-search">
                    <span>Tìm sản phẩm</span>
                    <input
                      type="search"
                      placeholder="Tên, mã hoặc SKU..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                    />
                  </label>
                  <div className="admin-product-count">
                    <strong>{filteredProducts.length}</strong>
                    <span>sản phẩm</span>
                  </div>
                </div>

                <div className="admin-table-shell">
                  <table className="admin-table">
                    <thead><tr><th>Ảnh</th><th>Tên sản phẩm</th><th>Thương hiệu</th><th>Dòng</th><th>Giá</th><th>Tồn</th><th>Trạng thái</th><th>ĐG</th><th>Thao tác</th></tr></thead>
                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p.id}>
                          <td><img src={p.imageUrl} alt={p.name} style={{ width: '42px', height: '42px', objectFit: 'contain', borderRadius: '6px', background: '#f5f5f5' }} onError={(e) => { e.target.src = 'https://placehold.co/42x42/eee/999?text=?'; }} /></td>
                          <td style={{ maxWidth: '160px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</td>
                          <td>{p.brand || '-'}</td>
                          <td>{p.series}</td>
                          <td>{formatCurrency(p.priceBase)}</td>
                          <td><span style={{ fontWeight: 700, color: Number(p.stock) <= 0 ? '#e74c3c' : Number(p.stock) <= 10 ? '#f5a623' : '#0ea56a' }}>{p.stock}</span></td>
                          <td><span className={`status-tag ${p.status === 'Hết hàng' ? 'danger' : p.status === 'Sắp hết' ? 'warning' : 'success'}`}>{p.status}</span></td>
                          <td>{p.reviewCount || 0}</td>
                          <td className="actions">
                            <button type="button" onClick={() => handleEditProduct(p)}>Sửa</button>
                            <button type="button" className="danger" onClick={() => handleDeleteProduct(p)}>Xóa</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ════════ TAB: REVIEWS ════════ */}
            {activeTab === 'reviews' && (
              <section className="admin-reviews-tab">
                {/* Rating summary */}
                <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap' }}>
                  <div style={{ background: 'rgba(255,255,255,0.86)', border: '1px solid rgba(98,128,170,0.18)', borderRadius: '16px', padding: '20px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: '120px' }}>
                    <span style={{ fontSize: '40px', fontWeight: 800, color: '#f5a623', lineHeight: 1 }}>{avgRating}</span>
                    <span style={{ fontSize: '22px' }}>{'⭐'.repeat(Math.round(Number(avgRating)))}</span>
                    <span style={{ fontSize: '12px', color: 'rgba(45,71,103,0.62)' }}>{reviews.length} đánh giá</span>
                  </div>
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    {ratingCounts.map(({ star, count }) => (
                      <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <span style={{ width: '20px', fontSize: '12px', color: 'rgba(45,71,103,0.68)', textAlign: 'right' }}>{star}★</span>
                        <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: 'rgba(35,74,116,0.12)', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${reviews.length ? (count / reviews.length) * 100 : 0}%`, background: '#f5a623', borderRadius: '4px', transition: 'width 0.5s' }} />
                        </div>
                        <span style={{ width: '28px', fontSize: '12px', color: 'rgba(45,71,103,0.64)' }}>{count}</span>
                      </div>
                    ))}
                  </div>
                  {/* Filter */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignSelf: 'center' }}>
                    {['all', '5', '4', '3', '2', '1'].map((f) => (
                      <button key={f} type="button"
                        onClick={() => setReviewFilter(f)}
                        style={{ padding: '6px 14px', borderRadius: '20px', border: '1px solid rgba(98,128,170,0.2)', cursor: 'pointer', fontWeight: 600, fontSize: '13px', background: reviewFilter === f ? '#0877d9' : '#ffffff', color: reviewFilter === f ? '#fff' : '#163255', transition: 'background 0.2s' }}>
                        {f === 'all' ? 'Tất cả' : `${f}★`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="admin-table-shell">
                  <table className="admin-table">
                    <thead><tr><th>Sản phẩm</th><th>Người đánh giá</th><th>Sao</th><th>Nội dung</th><th>Thời gian</th><th>Thao tác</th></tr></thead>
                    <tbody>
                      {filteredReviews.map((r) => (
                        <tr key={r.id}>
                          <td style={{ maxWidth: '130px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.productName || r.productId}</td>
                          <td>{r.name}</td>
                          <td>
                            <MiniDonut value={Number(r.rating || 0)} max={5}
                              color={Number(r.rating) >= 4 ? '#0ea56a' : Number(r.rating) >= 3 ? '#f5a623' : '#e74c3c'} />
                          </td>
                          <td className="review-comment" style={{ maxWidth: '200px' }}>{r.comment}</td>
                          <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(r.createdAt)}</td>
                          <td className="actions">
                            <button type="button" className="danger" onClick={() => handleDeleteReview(r)}>Xóa</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activeTab === 'questions' && (
              <section className="admin-questions-tab">
                <div className="admin-panel-title">
                  <div>
                    <h2>💬 Hỏi đáp sản phẩm</h2>
                    <p>Trả lời các câu hỏi người dùng gửi ở trang chi tiết sản phẩm.</p>
                  </div>
                  <div className="admin-filter-pills">
                    {[
                      { key: 'pending', label: `Chờ trả lời (${pendingQuestionCount})` },
                      { key: 'answered', label: 'Đã trả lời' },
                      { key: 'all', label: 'Tất cả' },
                    ].map((filterItem) => (
                      <button
                        key={filterItem.key}
                        type="button"
                        className={questionFilter === filterItem.key ? 'active' : ''}
                        onClick={() => setQuestionFilter(filterItem.key)}
                      >
                        {filterItem.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="admin-question-grid">
                  {filteredQuestions.map((questionItem) => {
                    const hasAnswer = Boolean(questionItem.answer);
                    return (
                      <article className="admin-question-card" key={questionItem.id}>
                        <div className="admin-question-card__head">
                          <div>
                            <span className="admin-question-product">{questionItem.productName || questionItem.productId}</span>
                            <h3>{questionItem.question}</h3>
                          </div>
                          <span className={`status-tag ${hasAnswer ? 'success' : 'warning'}`}>
                            {hasAnswer ? 'Đã trả lời' : 'Chờ trả lời'}
                          </span>
                        </div>

                        <div className="admin-question-meta">
                          <span>{questionItem.name || 'Khách hàng'}</span>
                          <span>{formatDateTime(questionItem.createdAt)}</span>
                        </div>

                        {hasAnswer && (
                          <div className="admin-question-answer">
                            <strong>Phản hồi hiện tại</strong>
                            <p>{questionItem.answer}</p>
                            {questionItem.answeredByName && <small>{questionItem.answeredByName} · {formatDateTime(questionItem.answeredAt)}</small>}
                          </div>
                        )}

                        <label className="admin-question-reply">
                          Trả lời của admin
                          <textarea
                            rows={4}
                            value={questionReplies[questionItem.id] || ''}
                            onChange={(event) => handleReplyQuestionChange(questionItem.id, event.target.value)}
                            placeholder="Nhập câu trả lời rõ ràng, ngắn gọn và hữu ích cho khách hàng..."
                          />
                        </label>

                        <div className="admin-question-actions">
                          <button
                            type="button"
                            onClick={() => handleReplyQuestion(questionItem)}
                            disabled={savingQuestionId === questionItem.id}
                          >
                            {savingQuestionId === questionItem.id ? 'Đang gửi...' : hasAnswer ? 'Cập nhật trả lời' : 'Gửi trả lời'}
                          </button>
                          <button type="button" className="danger" onClick={() => handleDeleteQuestion(questionItem)}>
                            Xóa
                          </button>
                        </div>
                      </article>
                    );
                  })}

                  {filteredQuestions.length === 0 && (
                    <div className="admin-empty-state">
                      <strong>Không có câu hỏi phù hợp.</strong>
                      <p>Các câu hỏi mới từ trang chi tiết sản phẩm sẽ xuất hiện ở đây để admin phản hồi.</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ════════ TAB: INVENTORY ════════ */}
            {activeTab === 'inventory' && (
              <section className="admin-overview-tab">
                <h2 style={{ marginBottom: '20px' }}>🔔 Cảnh báo tồn kho</h2>

                {outOfStockProducts.length > 0 && (
                  <div style={{ background: 'rgba(231,76,60,0.12)', border: '1px solid rgba(231,76,60,0.35)', borderRadius: '12px', padding: '16px 20px', marginBottom: '20px' }}>
                    <h3 style={{ color: '#e74c3c', marginBottom: '12px' }}>🚫 Hết hàng ({outOfStockProducts.length} sản phẩm)</h3>
                    <div className="admin-table-shell">
                      <table className="admin-table">
                        <thead><tr><th>Sản phẩm</th><th>Dòng</th><th>Giá</th><th>Thao tác</th></tr></thead>
                        <tbody>
                          {outOfStockProducts.map((p) => (
                            <tr key={p.id}>
                              <td>{p.name}</td><td>{p.series}</td><td>{formatCurrency(p.priceBase)}</td>
                              <td><button type="button" onClick={() => handleEditProduct(p)}>Nhập kho</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {lowStockProducts.length > 0 && (
                  <div style={{ background: 'rgba(245,166,35,0.10)', border: '1px solid rgba(245,166,35,0.32)', borderRadius: '12px', padding: '16px 20px', marginBottom: '20px' }}>
                    <h3 style={{ color: '#f5a623', marginBottom: '12px' }}>⚠️ Sắp hết ({lowStockProducts.length} sản phẩm — tồn ≤ 10)</h3>
                    <div className="admin-table-shell">
                      <table className="admin-table">
                        <thead><tr><th>Sản phẩm</th><th>Dòng</th><th>Giá</th><th>Còn lại</th><th>Thao tác</th></tr></thead>
                        <tbody>
                          {lowStockProducts.map((p) => (
                            <tr key={p.id}>
                              <td>{p.name}</td><td>{p.series}</td><td>{formatCurrency(p.priceBase)}</td>
                              <td><span style={{ color: '#f5a623', fontWeight: 700 }}>{p.stock}</span></td>
                              <td><button type="button" onClick={() => handleEditProduct(p)}>Bổ sung</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {outOfStockProducts.length === 0 && lowStockProducts.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(45,71,103,0.62)' }}>
                    <div style={{ fontSize: '52px', marginBottom: '12px' }}>✅</div>
                    <p style={{ fontSize: '16px' }}>Tất cả sản phẩm đều còn hàng đầy đủ!</p>
                  </div>
                )}

                {/* Category breakdown */}
                <h3 style={{ marginTop: '28px', marginBottom: '14px' }}>📂 Phân bổ tồn kho theo danh mục</h3>
                <div className="admin-stat-grid">
                  {inventoryByCategory.map((categoryGroup) => (
                    <article className="admin-stat-card" key={categoryGroup.key} style={{ borderTop: '3px solid #1259c3' }}>
                      <h3>{categoryGroup.label}</h3>
                      <p style={{ color: '#1259c3' }}>{categoryGroup.totalStock.toLocaleString('vi-VN')} sp</p>
                      <small style={{ color: 'rgba(45,71,103,0.62)', fontSize: '12px' }}>{categoryGroup.totalProducts} loại</small>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* ════════ TAB: USERS ════════ */}
            {activeTab === 'users' && (
              <section className="admin-reviews-tab">
                <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
                  {[
                    { label: 'Tổng người dùng', value: userStats.total, color: '#1259c3' },
                    { label: 'Tài khoản Admin', value: userStats.admin, color: '#9b59b6' },
                    { label: 'Tài khoản User', value: userStats.user, color: '#0ea56a' },
                  ].map((kpi) => (
                    <article className="admin-stat-card" key={kpi.label} style={{ borderTop: `3px solid ${kpi.color}`, flex: '1 1 140px' }}>
                      <h3>{kpi.label}</h3>
                      <p style={{ color: kpi.color }}>{kpi.value}</p>
                    </article>
                  ))}
                </div>

                <div className="admin-table-shell">
                  <table className="admin-table">
                    <thead>
                      <tr><th>Họ tên</th><th>Email</th><th>SĐT</th><th>Vai trò</th><th>Ngày tạo</th></tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td style={{ fontWeight: 600 }}>{u.fullName}</td>
                          <td>{u.email}</td>
                          <td>{u.phone}</td>
                          <td>
                            <span className={`status-tag ${u.role === 'admin' ? 'warning' : 'success'}`}>
                              {u.role === 'admin' ? '👑 Admin' : '👤 User'}
                            </span>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(u.createdAt)}</td>
                        </tr>
                      ))}
                      {users.length === 0 && (
                        <tr>
                          <td colSpan={5} style={{ textAlign: 'center', color: 'rgba(45,71,103,0.62)', padding: '24px' }}>
                            Chưa có dữ liệu người dùng.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <p style={{ marginTop: '16px', fontSize: '12px', color: 'rgba(45,71,103,0.58)', textAlign: 'center' }}>
                  * Dữ liệu người dùng được tải trực tiếp từ database. Bấm Làm mới để cập nhật danh sách mới nhất.
                </p>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
