import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  GENERATED_BRAND_PHONES,
  GENERATED_BRAND_PHONES_MAP,
  PHONE_BRANDS,
} from '../data/PhoneBrandCatalog';
import {
  createProductQuestion,
  createProductReview,
  getProductQuestions,
  getProductReviews,
} from '../services/api';
import useAuthStore from '../store/useAuthStore';
import useCartStore from '../store/useCartStore';
import LoginToast from '../components/LoginToast';
import { StarRatingDisplay, StarRatingInput } from '../components/StarRating';
import {
  getStoredProductRatingSummary,
  readFavoritePhoneIds,
  readProductRatingSummaries,
  summarizeProductReviews,
  writeFavoritePhoneIds,
  writeProductRatingSummaries,
} from '../utils/productRatings';
import { trackProductView } from '../utils/recommendationBehavior';
import '../styles/main.scss';
import '../styles/_brand-phone-hero-compact.scss';

const normalizeText = (value = '') =>
  String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const formatVnd = (value = 0) => `${Number(value || 0).toLocaleString('vi-VN')} VND`;
const COMPARE_LIMIT = 3;

const getStatusLabel = (product) => {
  const normalizedStatus = normalizeText(product?.status || '');

  if (normalizedStatus.includes('het')) return 'Hết hàng';
  if (normalizedStatus.includes('sap')) return 'Sắp hết';

  if (typeof product?.stock === 'number') {
    if (product.stock <= 0) return 'Hết hàng';
    if (product.stock <= 10) return 'Sắp hết';
  }

  return 'Đang bán';
};

const getStatusTone = (statusLabel) => {
  if (statusLabel === 'Đang bán') return 'ready';
  if (statusLabel === 'Sắp hết') return 'low';
  return 'out';
};

const BRAND_SPEC_PRESETS = {
  samsung: {
    chipset: 'Snapdragon flagship 5G',
    display: 'Dynamic AMOLED 2X, 120Hz',
    camera: 'Camera đa ống kính AI',
    battery: 'Pin lớn tối ưu AI',
    os: 'Android với One UI',
    connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, NFC',
    ram: '12 GB',
  },
  apple: {
    chipset: 'Apple A18 series',
    display: 'Super Retina XDR OLED, 120Hz',
    camera: 'Hệ thống camera Pro với Smart HDR',
    battery: 'Pin tối ưu cho 1 ngày sử dụng',
    os: 'iOS',
    connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, NFC',
    ram: '8 GB',
  },
  xiaomi: {
    chipset: 'Snapdragon 8 series',
    display: 'AMOLED, tần số quét cao',
    camera: 'Camera Leica / AI imaging',
    battery: 'Pin 5000mAh+ và sạc nhanh',
    os: 'Android với HyperOS',
    connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, NFC',
    ram: '12 GB',
  },
  oppo: {
    chipset: 'Snapdragon flagship',
    display: 'AMOLED cong, 120Hz',
    camera: 'Camera chân dung Hasselblad',
    battery: 'Pin 5000mAh+ và sạc nhanh SuperVOOC',
    os: 'Android với ColorOS',
    connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, NFC',
    ram: '12 GB',
  },
  vivo: {
    chipset: 'Dimensity flagship',
    display: 'AMOLED, 120Hz',
    camera: 'Camera ZEISS portrait',
    battery: 'Pin 5000mAh+ và sạc nhanh',
    os: 'Android với Funtouch OS',
    connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, NFC',
    ram: '12 GB',
  },
  realme: {
    chipset: 'Snapdragon / Dimensity hiệu năng cao',
    display: 'AMOLED, 120Hz, độ sáng cao',
    camera: 'Camera AI đa tình huống',
    battery: 'Pin 5500-6000mAh, sạc nhanh',
    os: 'Android với realme UI',
    connectivity: '5G, Wi-Fi 6/7, Bluetooth 5.4, NFC',
    ram: '12 GB',
  },
  nothing: {
    chipset: 'Snapdragon tối ưu Nothing OS',
    display: 'AMOLED, 120Hz',
    camera: 'Camera tele + AI processing',
    battery: 'Pin 5000mAh và sạc nhanh',
    os: 'Android với Nothing OS',
    connectivity: '5G, Wi-Fi 6E, Bluetooth 5.3, NFC',
    ram: '12 GB',
  },
  default: {
    chipset: 'Chipset hiệu năng cao',
    display: 'AMOLED, tần số quét cao',
    camera: 'Camera AI thông minh',
    battery: 'Pin lớn và sạc nhanh',
    os: 'Android',
    connectivity: '5G, Wi-Fi, Bluetooth, NFC',
    ram: '8 GB',
  },
};

const BRAND_PROMOTIONS = {
  samsung: [
    {
      tag: 'Thu cũ đổi mới',
      title: 'Trợ giá đổi máy cũ lên đến 30%',
      description: 'Áp dụng cho máy đổi vào đủ điều kiện, khấu trừ trực tiếp khi thanh toán.',
    },
    {
      tag: 'Trả góp',
      title: 'Trả góp 0% tối đa 24 tháng',
      description: 'Hỗ trợ qua thẻ tín dụng hoặc công ty tài chính liên kết.',
    },
  ],
  apple: [
    {
      tag: 'Quà tặng',
      title: 'Tặng gói ecosystem combo',
      description: 'Giảm giá phụ kiện tai nghe và bảo hành khi mua kèm máy.',
    },
    {
      tag: 'Sinh viên',
      title: 'Ưu đãi học sinh - sinh viên',
      description: 'Thêm voucher online khi xác minh tài khoản học tập.',
    },
  ],
  xiaomi: [
    {
      tag: 'Flash sale',
      title: 'Giảm thêm trên khung giờ vàng',
      description: 'Số lượng ưu đãi mỗi ngày có hạn, cập nhật theo sàn.',
    },
    {
      tag: 'Phụ kiện',
      title: 'Mua kèm cáp sạc giảm đến 40%',
      description: 'Áp dụng khi mua đồng thời cáp sạc và ốp lưng chính hãng.',
    },
  ],
  oppo: [
    {
      tag: 'Portrait Pack',
      title: 'Tặng bộ quà chụp chân dung',
      description: 'Bao gồm ốp lưng, dán kính và voucher in ảnh cao cấp.',
    },
    {
      tag: 'Bảo hành',
      title: 'Gia hạn bảo hành tối đa 24 tháng',
      description: 'Hỗ trợ một đổi một trong 30 ngày đầu tiên.',
    },
  ],
  vivo: [
    {
      tag: 'ZEISS Club',
      title: 'Tặng workshop chụp ảnh mobile',
      description: 'Đăng ký suất học nhiếp ảnh với chuyên gia đối tác.',
    },
    {
      tag: 'Thu cũ',
      title: 'Đổi máy cũ trợ giá đến 6 triệu',
      description: 'Áp dụng tại hệ thống cửa hàng được chỉ định.',
    },
  ],
  realme: [
    {
      tag: 'realme Fan Day',
      title: 'Tặng voucher gaming gear',
      description: 'Nhận gói phụ kiện chơi game khi đặt mua online.',
    },
    {
      tag: 'Bảo hiểm rơi vỡ',
      title: 'Bảo hiểm màn hình 12 tháng',
      description: 'Hỗ trợ thay thế màn hình 1 lần trong thời hạn bảo hiểm.',
    },
  ],
  nothing: [
    {
      tag: 'Community',
      title: 'Tặng phiên bản theme Nothing độc quyền',
      description: 'Nhận bộ hình nền, widget và icon custom từ community.',
    },
    {
      tag: 'Combo',
      title: 'Giảm khi mua kèm tai nghe Nothing',
      description: 'Nhận ưu đãi khi mua đồng thời Phone và Ear series.',
    },
  ],
  default: [
    {
      tag: 'Online deal',
      title: 'Ưu đãi giá tốt theo từng đợt',
      description: 'Giá ưu đãi thay đổi theo chương trình mua sắm mỗi tuần.',
    },
    {
      tag: 'Trả góp',
      title: 'Hỗ trợ trả góp 0%',
      description: 'Nhiều kỳ hạn và đối tác thanh toán linh hoạt.',
    },
  ],
};

const findFeatureByKeywords = (features = [], keywords = []) => {
  if (!Array.isArray(features) || features.length === 0) {
    return '';
  }

  const normalizedKeywords = keywords.map((keyword) => normalizeText(keyword));

  return (
    features.find((feature) => {
      const normalizedFeature = normalizeText(feature);
      return normalizedKeywords.some((keyword) => normalizedFeature.includes(keyword));
    }) || ''
  );
};

const getStorageAndRam = (storageLabel = '') => {
  const parts = String(storageLabel)
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);

  return {
    storage: parts[0] || 'Đang cập nhật',
    ram: parts[1] || 'Đang cập nhật',
  };
};

const formatReviewDate = (isoDate) => {
  if (!isoDate) return 'Mới vừa đăng';

  const parsedDate = new Date(isoDate);
  if (Number.isNaN(parsedDate.getTime())) return 'Mới vừa đăng';

  return parsedDate.toLocaleDateString('vi-VN');
};

const buildTechnicalSpecs = (phone, storageOption) => {
  if (!phone) return [];

  const specPreset = BRAND_SPEC_PRESETS[phone.brand] || BRAND_SPEC_PRESETS.default;
  const extendedSpecs = phone.extendedSpecs || {};
  const storageRam = getStorageAndRam(storageOption?.label || phone.storages?.[0]?.label || '');

  const batterySpec = findFeatureByKeywords(phone.features, ['pin']) || extendedSpecs.battery || specPreset.battery;
  const displaySpec =
    findFeatureByKeywords(phone.features, ['man hinh', 'display', 'oled', 'amoled', '120hz']) ||
    extendedSpecs.display ||
    specPreset.display;
  const cameraSpec = findFeatureByKeywords(phone.features, ['camera']) || specPreset.camera;

  return [
    { label: 'Màn hình', value: displaySpec },
    { label: 'Vi xử lý', value: specPreset.chipset },
    { label: 'Tần số quét', value: extendedSpecs.refreshRate || '120Hz' },
    { label: 'Camera', value: cameraSpec },
    { label: 'Pin', value: batterySpec },
    { label: 'Sạc', value: extendedSpecs.charging || 'Sạc nhanh' },
    { label: 'Bộ nhớ trong', value: storageRam.storage },
    { label: 'RAM', value: storageRam.ram === 'Đang cập nhật' ? specPreset.ram : storageRam.ram },
    { label: 'Hệ điều hành', value: extendedSpecs.os || specPreset.os },
    { label: 'Kết nối', value: specPreset.connectivity },
    { label: 'Kháng nước', value: extendedSpecs.waterResistance || 'Đang cập nhật' },
    { label: 'Bảo hành', value: '12 tháng chính hãng' },
  ];
};

const DetailActionIcon = ({ type, filled = false }) => {
  if (type === 'heart') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"
          fill={filled ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === 'chat') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 5h14v10H8l-4 4V6a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M8 9h8M8 12h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'specs') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="7" y="7" width="10" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 8v8M8 12h8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
};

export default function BrandPhoneProductDetailPage() {
  const { brandSlug, productId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const addToCart = useCartStore((state) => state.addToCart);
  const startCheckoutFromSingleItem = useCartStore((state) => state.startCheckoutFromSingleItem);
  const product = GENERATED_BRAND_PHONES_MAP[productId] || null;

  const brandMeta = useMemo(() => {
    if (!product) {
      return null;
    }

    return (
      PHONE_BRANDS.find((brandItem) => brandItem.slug === product.brand) || {
        name: product.brand,
        highlight: 'Premium Phone Collection',
      }
    );
  }, [product]);

  const [selectedStorageId, setSelectedStorageId] = useState('');
  const [selectedColorId, setSelectedColorId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    name: '',
    rating: '5',
    comment: '',
  });
  const [reviewError, setReviewError] = useState('');
  const [reviewLoadError, setReviewLoadError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [purchaseMessage, setPurchaseMessage] = useState('');
  const [showLoginToast, setShowLoginToast] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isSpecDrawerOpen, setIsSpecDrawerOpen] = useState(false);
  const [ratingSummaries, setRatingSummaries] = useState(() => readProductRatingSummaries());
  const [compareIds, setCompareIds] = useState([]);
  const [compareNotice, setCompareNotice] = useState('');
  const [isCompareTrayVisible, setIsCompareTrayVisible] = useState(false);

  useEffect(() => {
    if (product?.id) {
      trackProductView(product);
    }
  }, [product?.id]);
  const [isCompareTrayCollapsed, setIsCompareTrayCollapsed] = useState(false);
  const [isComparePickerOpen, setIsComparePickerOpen] = useState(false);
  const [compareSearch, setCompareSearch] = useState('');
  const [questionForm, setQuestionForm] = useState({
    name: '',
    question: '',
  });
  const [questions, setQuestions] = useState([]);
  const [questionSuccess, setQuestionSuccess] = useState('');
  const [questionError, setQuestionError] = useState('');
  const [questionLoadError, setQuestionLoadError] = useState('');
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);
  const qaRef = useRef(null);

  useEffect(() => {
    if (!product) {
      return;
    }

    setSelectedStorageId(product.storages?.[0]?.id || '');
    setSelectedColorId(product.colors?.[0]?.id || '');
    setQuantity(1);
    setReviewForm({
      name: '',
      rating: '5',
      comment: '',
    });
    setReviewError('');
    setReviewLoadError('');
    setReviewSuccess('');
    setPurchaseMessage('');
    setIsSpecDrawerOpen(false);
    setCompareIds([product.id]);
    setCompareNotice('');
    setIsCompareTrayVisible(false);
    setIsCompareTrayCollapsed(false);
    setIsComparePickerOpen(false);
    setCompareSearch('');
    setQuestionForm({
      name: user?.fullName || '',
      question: '',
    });
    setQuestions([]);
    setQuestionSuccess('');
    setQuestionError('');
    setQuestionLoadError('');
    setIsLoadingQuestions(false);
    setIsSubmittingQuestion(false);
    setIsFavorite(readFavoritePhoneIds().includes(product.id));
  }, [product, user?.fullName]);

  useEffect(() => {
    if (!isAuthenticated || !user?.fullName) {
      return;
    }

    setReviewForm((prev) => ({
      ...prev,
      name: prev.name || user.fullName,
    }));
    setQuestionForm((prev) => ({
      ...prev,
      name: prev.name || user.fullName,
    }));
  }, [isAuthenticated, user?.fullName]);

  const selectedStorage = useMemo(() => {
    if (!product) return null;
    return product.storages?.find((storage) => storage.id === selectedStorageId) || product.storages?.[0] || null;
  }, [product, selectedStorageId]);

  const selectedColor = useMemo(() => {
    if (!product) return null;
    return product.colors?.find((color) => color.id === selectedColorId) || product.colors?.[0] || null;
  }, [product, selectedColorId]);

  const imageUrl = useMemo(() => {
    if (!product) return '';

    return (
      selectedColor?.images?.[0] ||
      product.imageUrl ||
      `https://placehold.co/520x520/f1f4fb/1d2b46?text=${encodeURIComponent(product.name)}`
    );
  }, [product, selectedColor]);

  const statusLabel = useMemo(() => (product ? getStatusLabel(product) : 'Đang cập nhật'), [product]);
  const subtotal = useMemo(
    () => ((selectedStorage?.price || product?.priceBase || 0) * quantity),
    [product, quantity, selectedStorage]
  );

  const relatedProducts = useMemo(
    () =>
      product
        ? GENERATED_BRAND_PHONES
            .filter((item) => item.brand === product.brand && item.id !== product.id)
            .slice(0, 4)
        : [],
    [product]
  );

  const technicalSpecs = useMemo(
    () => buildTechnicalSpecs(product, selectedStorage || product?.storages?.[0]),
    [product, selectedStorage]
  );

  const promotions = useMemo(() => {
    if (!product) return [];

    const referencePrice = selectedStorage?.price || product.priceBase || 0;
    const dynamicDiscount = Math.max(300000, Math.round((referencePrice * 0.08) / 100000) * 100000);
    const brandPromotionItems = BRAND_PROMOTIONS[product.brand] || BRAND_PROMOTIONS.default;

    return [
      {
        tag: 'Voucher online',
        title: `Giảm trực tiếp ${formatVnd(dynamicDiscount)}`,
        description: 'Áp dụng với đơn đặt online và thanh toán trước.',
      },
      {
        tag: 'Freeship',
        title: 'Miễn phí giao nhanh toàn quốc',
        description: 'Nhận máy tại nhà trong 24-72 giờ tùy khu vực.',
      },
      ...brandPromotionItems,
    ].slice(0, 5);
  }, [product, selectedStorage]);

  const heroHighlights = useMemo(() => {
    if (!product) return [];

    const storageText = selectedStorage?.label || product.storages?.[0]?.label || 'Đang cập nhật';
    const colorText = selectedColor?.name || product.colors?.[0]?.name || 'Đang cập nhật';

    return [
      `Phiên bản: ${storageText}`,
      `Màu sắc: ${colorText}`,
      `Giá từ: ${formatVnd(product.priceBase)}`,
      `Bảo hành: 12 tháng chính hãng`,
    ];
  }, [product, selectedColor, selectedStorage]);

  const detailedProductFacts = useMemo(() => {
    if (!product) return [];

    const extendedSpecs = product.extendedSpecs || {};
    const logistics = product.logistics || {};

    return [
      { label: 'Mã SKU', value: product.sku || 'Đang cập nhật' },
      { label: 'Ngày mở bán', value: product.releaseDate || 'Đang cập nhật' },
      {
        label: 'Tồn kho hiện tại',
        value: typeof product.stock === 'number' ? `${product.stock} máy` : 'Đang cập nhật',
      },
      { label: 'Danh mục', value: product.category || 'Điện thoại' },
      {
        label: 'Chính sách bảo hành',
        value: logistics.warranty || '12 tháng chính hãng, hỗ trợ 1 đổi 1 trong 30 ngày đầu',
      },
      {
        label: 'Hình thức nhận hàng',
        value: logistics.shipping || 'Giao nhanh tại nhà hoặc nhận tại cửa hàng',
      },
      { label: 'Thanh toán', value: 'COD, chuyển khoản, ví điện tử, trả góp 0%' },
      {
        label: 'Hỗ trợ sau bán',
        value: logistics.support || 'Thiết lập ban đầu miễn phí và tư vấn kỹ thuật 1:1',
      },
      { label: 'Sinh trắc học', value: extendedSpecs.biometric || 'Đang cập nhật' },
      { label: 'Cập nhật phần mềm', value: extendedSpecs.updatePolicy || 'Đang cập nhật' },
      {
        label: 'Đổi trả',
        value: logistics.returnPolicy || 'Đổi trả linh hoạt theo chính sách cửa hàng',
      },
    ];
  }, [product]);

  const compareCandidates = useMemo(() => {
    if (!product) return [];

    const sameBrandPhones = GENERATED_BRAND_PHONES.filter((item) => item.brand === product.brand);
    const otherPhones = GENERATED_BRAND_PHONES.filter((item) => item.brand !== product.brand);

    return [...sameBrandPhones, ...otherPhones];
  }, [product]);

  const compareProducts = useMemo(
    () => compareIds.map((id) => GENERATED_BRAND_PHONES_MAP[id]).filter(Boolean),
    [compareIds]
  );

  const comparePickerProducts = useMemo(() => {
    const normalizedSearch = normalizeText(compareSearch);

    if (!normalizedSearch) {
      return compareCandidates.slice(0, 12);
    }

    return compareCandidates.filter((candidate) => {
      const searchableText = normalizeText(
        `${candidate.name || ''} ${candidate.series || ''} ${candidate.brand || ''} ${(candidate.features || []).join(' ')}`
      );

      return searchableText.includes(normalizedSearch);
    });
  }, [compareCandidates, compareSearch]);

  const seededQuestions = useMemo(() => {
    if (!product) return [];

    return [
      {
        id: `${product.id}-warranty`,
        name: 'Tư vấn viên',
        question: `${product.name} bảo hành bao lâu?`,
        answer: 'Sản phẩm được bảo hành 12 tháng chính hãng và hỗ trợ kiểm tra tại cửa hàng.',
      },
      {
        id: `${product.id}-stock`,
        name: 'Tư vấn viên',
        question: 'Có hỗ trợ trả góp không?',
        answer: 'Có hỗ trợ trả góp 0% tùy ngân hàng hoặc công ty tài chính tại bước thanh toán.',
      },
    ];
  }, [product]);

  const displayQuestions = useMemo(() => [...questions, ...seededQuestions], [questions, seededQuestions]);

  const currentRatingSummary = useMemo(() => {
    if (!product) return { average: 0, count: 0 };
    if (reviews.length > 0) return summarizeProductReviews(reviews);

    return getStoredProductRatingSummary(product, ratingSummaries);
  }, [product, ratingSummaries, reviews]);

  const averageRating = currentRatingSummary.average > 0 ? currentRatingSummary.average.toFixed(1) : '0.0';

  const ratingBreakdown = useMemo(
    () =>
      [5, 4, 3, 2, 1].map((score) => {
        const count = reviews.filter((reviewItem) => Number(reviewItem.rating) === score).length;
        const percent = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;

        return { score, count, percent };
      }),
    [reviews]
  );

  useEffect(() => {
    if (!product) {
      setReviews([]);
      setIsLoadingReviews(false);
      setReviewLoadError('');
      return;
    }

    let isActive = true;
    setIsLoadingReviews(true);
    setReviewLoadError('');

    getProductReviews(product.id)
      .then((response) => {
        if (!isActive) {
          return;
        }

        const incomingReviews = Array.isArray(response?.reviews) ? response.reviews : [];
        setReviews(incomingReviews);
      })
      .catch(() => {
        if (!isActive) {
          return;
        }

        setReviews([]);
        setReviewLoadError('Không thể tải đánh giá từ máy chủ. Vui lòng thử lại sau.');
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingReviews(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [product]);

  useEffect(() => {
    if (!product) {
      setQuestions([]);
      setIsLoadingQuestions(false);
      setQuestionLoadError('');
      return;
    }

    let isActive = true;
    setIsLoadingQuestions(true);
    setQuestionLoadError('');

    getProductQuestions(product.id)
      .then((response) => {
        if (!isActive) {
          return;
        }

        const incomingQuestions = Array.isArray(response?.questions) ? response.questions : [];
        setQuestions(incomingQuestions);
      })
      .catch(() => {
        if (!isActive) {
          return;
        }

        setQuestions([]);
        setQuestionLoadError('Khong the tai hoi dap tu may chu. Vui long thu lai sau.');
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingQuestions(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [product]);

  useEffect(() => {
    if (!product || reviews.length === 0) {
      return;
    }

    const summary = summarizeProductReviews(reviews);
    setRatingSummaries((prev) => {
      const nextSummaries = {
        ...prev,
        [product.id]: summary,
      };

      writeProductRatingSummaries(nextSummaries);
      return nextSummaries;
    });
  }, [product, reviews]);

  useEffect(() => {
    if (!isSpecDrawerOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsSpecDrawerOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSpecDrawerOpen]);

  useEffect(() => {
    if (!compareNotice) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setCompareNotice('');
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [compareNotice]);

  useEffect(() => {
    if (!questionSuccess) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setQuestionSuccess('');
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [questionSuccess]);

  useEffect(() => {
    if (!reviewSuccess) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setReviewSuccess('');
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [reviewSuccess]);

  useEffect(() => {
    if (!purchaseMessage) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setPurchaseMessage('');
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [purchaseMessage]);

  const currentProductStock = Number(product?.stock || 0);
  const isProductOutOfStock = currentProductStock <= 0;
  const maxPurchasableQty = isProductOutOfStock ? 1 : Math.min(5, currentProductStock);

  const buildCheckoutItem = (qty = 1) => ({
    productId: product.id,
    name: product.name,
    brand: product.brand,
    series: product.series || '',
    category: product.category || 'Điện thoại',
    imageUrl: imageUrl || product.imageUrl || '',
    detailPath: `/phones/${product.brand}/${product.id}`,
    storageId: selectedStorage?.id || 'standard',
    storageLabel: selectedStorage?.label || 'Phiên bản tiêu chuẩn',
    colorId: selectedColor?.id || 'default',
    colorName: selectedColor?.name || 'Màu mặc định',
    sku: product.sku || '',
    price: Number(selectedStorage?.price || product.priceBase || 0),
    stock: currentProductStock,
    qty,
  });

  const handleAddToCart = () => {
    if (!product) return;
    if (!isAuthenticated) {
      setShowLoginToast(true);
      return;
    }
    if (isProductOutOfStock) {
      setPurchaseMessage(`${product.name} hiện đã hết hàng.`);
      return;
    }
    addToCart(buildCheckoutItem(quantity));
    setPurchaseMessage(`Đã thêm ${product.name} vào giỏ hàng.`);
  };

  const handleBuyNow = () => {
    if (!product) return;
    if (!isAuthenticated) {
      setShowLoginToast(true);
      return;
    }
    if (isProductOutOfStock) {
      setPurchaseMessage(`${product.name} hiện đã hết hàng.`);
      return;
    }
    startCheckoutFromSingleItem(buildCheckoutItem(quantity));
    navigate('/checkout');
  };

  const handleToggleFavorite = () => {
    if (!product) return;

    const favoriteIds = readFavoritePhoneIds();
    const nextFavoriteIds = favoriteIds.includes(product.id)
      ? favoriteIds.filter((favoriteId) => favoriteId !== product.id)
      : [...favoriteIds, product.id];

    writeFavoritePhoneIds(nextFavoriteIds);
    setIsFavorite(nextFavoriteIds.includes(product.id));
  };

  const handleQuestionShortcut = () => {
    qaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCompareShortcut = () => {
    setIsCompareTrayVisible(true);
    setIsCompareTrayCollapsed(false);
    setIsComparePickerOpen(false);
    setCompareNotice('');
  };

  const handleOpenComparePicker = () => {
    setIsCompareTrayVisible(true);
    setIsCompareTrayCollapsed(false);
    setIsComparePickerOpen(true);
    setCompareSearch('');
  };

  const handleSelectCompareProduct = (candidate) => {
    if (!product || !candidate || compareIds.includes(candidate.id)) {
      return;
    }

    setCompareIds((prev) => {
      if (prev.length >= COMPARE_LIMIT) {
        setCompareNotice('Chỉ chọn tối đa 2 điện thoại để so sánh.');
        return prev;
      }

      const nextIds = [...prev, candidate.id];
      setCompareNotice(`Đã thêm ${candidate.name} vào danh sách so sánh.`);

      if (nextIds.length >= COMPARE_LIMIT) {
        setIsComparePickerOpen(false);
      }

      return nextIds;
    });
  };

  const handleRemoveCompareProduct = (compareId) => {
    setCompareIds((prev) => prev.filter((id) => id !== compareId));
    setCompareNotice('');
  };

  const handleCollapseCompareTray = () => {
    setIsComparePickerOpen(false);
    setIsCompareTrayCollapsed(true);
  };

  const handleCloseCompareTray = () => {
    setIsComparePickerOpen(false);
    setIsCompareTrayCollapsed(false);
    setIsCompareTrayVisible(false);
    setCompareNotice('');
  };

  const handleRunCompare = () => {
    if (compareProducts.length < 2) {
      setCompareNotice('Vui lòng chọn ít nhất 2 sản phẩm để so sánh.');
      setIsComparePickerOpen(true);
      return;
    }

    navigate(`/phones/compare?ids=${compareProducts.map((item) => item.id).join(',')}`);
  };

  const handleQuestionSubmit = async (event) => {
    event.preventDefault();

    const askerName = (questionForm.name || user?.fullName || 'Khách hàng').trim();
    const questionText = questionForm.question.trim();

    if (!questionText) {
      setQuestionError('Vui long nhap cau hoi truoc khi gui.');
      return;
    }

    setQuestionError('');
    setIsSubmittingQuestion(true);

    try {
      const response = await createProductQuestion(product.id, {
        name: askerName,
        question: questionText,
      });

      if (response?.question) {
        setQuestions((prev) => [
          response.question,
          ...prev.filter((questionItem) => questionItem.id !== response.question.id),
        ]);
      } else {
        const questionListResponse = await getProductQuestions(product.id);
        setQuestions(Array.isArray(questionListResponse?.questions) ? questionListResponse.questions : []);
      }

      setQuestionForm({
        name: askerName,
        question: '',
      });
      setQuestionSuccess(response?.message || 'Đã gửi câu hỏi cho tư vấn viên.');
    } catch (err) {
      setQuestionError(err?.response?.data?.message || 'Không thể gửi câu hỏi lúc này. Vui lòng thử lại.');
    } finally {
      setIsSubmittingQuestion(false);
    }
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();

    if (!product) {
      return;
    }

    if (!isAuthenticated) {
      setReviewError('Bạn cần đăng nhập để gửi đánh giá.');
      return;
    }

    const reviewerName = (user?.fullName || reviewForm.name || '').trim();
    const reviewComment = reviewForm.comment.trim();
    const ratingValue = Number(reviewForm.rating);

    if (reviewerName.length < 2) {
      setReviewError('Vui lòng nhập tên tối thiểu 2 ký tự.');
      return;
    }

    if (!Number.isFinite(ratingValue) || ratingValue < 1 || ratingValue > 5) {
      setReviewError('Số sao đánh giá không hợp lệ.');
      return;
    }

    setIsSubmittingReview(true);
    setReviewError('');

    try {
      const response = await createProductReview(product.id, {
        name: reviewerName,
        rating: ratingValue,
        comment: reviewComment,
      });

      if (response?.review) {
        setReviews((prev) => [response.review, ...prev.filter((reviewItem) => reviewItem.id !== response.review.id)]);
      } else {
        const reviewListResponse = await getProductReviews(product.id);
        setReviews(Array.isArray(reviewListResponse?.reviews) ? reviewListResponse.reviews : []);
      }

      setReviewForm({
        name: reviewerName,
        rating: '5',
        comment: '',
      });
      setReviewSuccess(response?.message || 'Cảm ơn bạn đã gửi đánh giá cho sản phẩm.');
      setReviewLoadError('');
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      setReviewError(apiMessage || 'Không thể gửi đánh giá lúc này. Vui lòng thử lại.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (!product) {
    return <Navigate to="/phones" replace />;
  }

  if (product.brand !== brandSlug) {
    return <Navigate to={`/phones/${product.brand}/${product.id}`} replace />;
  }

  const techExperienceCards = [
    {
      eyebrow: 'Neural Engine',
      title: technicalSpecs[1]?.value || 'Chipset hiệu năng cao',
      detail: product.features?.[0] || 'Tối ưu hiệu năng, hình ảnh và các tác vụ AI hằng ngày.',
    },
    {
      eyebrow: 'Display Lab',
      title: technicalSpecs[0]?.value || 'Màn hình AMOLED 120Hz',
      detail: 'Không gian hiển thị được tinh chỉnh cho nội dung, chơi game và xem phim.',
    },
    {
      eyebrow: 'Imaging Core',
      title: technicalSpecs[3]?.value || 'Camera AI thông minh',
      detail: product.features?.find((feature) => normalizeText(feature).includes('camera')) || 'Xử lý hình ảnh bằng thuật toán AI đa ngữ cảnh.',
    },
  ];

  const techTelemetryRows = [
    { label: 'Phiên bản đang chọn', value: selectedStorage?.label || 'Đang cập nhật' },
    { label: 'Màu sắc', value: selectedColor?.name || 'Đang cập nhật' },
    { label: 'Tình trạng', value: statusLabel },
    { label: 'Tạm tính', value: formatVnd(subtotal) },
  ];

  return (
    <div className="brand-phone-detail-page">
      <LoginToast
        visible={showLoginToast}
        message="Bạn phải đăng nhập mới thêm vào giỏ / mua hàng!"
        onClose={() => setShowLoginToast(false)}
      />
      <section className="brand-detail-hero">
        <div className="container">
          <div className="brand-detail-hero-shell">
            <div className="brand-detail-breadcrumb">
              <Link to="/phones">Điện thoại</Link>
              <span>/</span>
              <Link to={`/phones/${product.brand}`}>{brandMeta?.name || product.brand}</Link>
              <span>/</span>
              <strong>{product.name}</strong>
            </div>

            <p className="brand-detail-kicker">DESIGN COLLECTION</p>
            <p className="brand-detail-subtitle">
              {brandMeta?.highlight || 'Premium Phone Collection'}. Trang chi tiết được tối ưu riêng theo từng
              thương hiệu, bố cục rõ ràng và dễ theo dõi khi chọn phiên bản phù hợp.
            </p>

            <div className="brand-hero-highlights">
              {heroHighlights.map((highlight) => (
                <span key={highlight}>{highlight}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container brand-detail-layout">
        <section className="phone-showcase-card">
          <span className={`status-chip status-chip--${getStatusTone(statusLabel)}`}>{statusLabel}</span>
          <div className="showcase-image-wrap">
            <img
              key={imageUrl}
              src={imageUrl}
              alt={product.name}
              onError={(event) => {
                event.target.onerror = null;
                event.target.src = `https://placehold.co/520x520/f1f4fb/1d2b46?text=${encodeURIComponent(product.name)}`;
              }}
            />
          </div>
          <div className="showcase-note">SKU: {product.sku || 'Đang cập nhật'}</div>
        </section>

        <section className="phone-config-card">
          <div className="config-head">
            <span className="brand-pill">{brandMeta?.name || product.brand}</span>
            <p className="base-price">Từ {formatVnd(product.priceBase)}</p>
          </div>

          <h2>{product.name}</h2>

          <div className="detail-rating-summary">
            <StarRatingDisplay rating={currentRatingSummary.average} size="md" />
            <strong>{averageRating}</strong>
            <span>({currentRatingSummary.count} đánh giá)</span>
          </div>

          <div className="product-action-strip" aria-label="Thao tác nhanh">
            <button
              type="button"
              className={`detail-action-button ${isFavorite ? 'active' : ''}`}
              onClick={handleToggleFavorite}
            >
              <DetailActionIcon type="heart" filled={isFavorite} />
              <span>{isFavorite ? 'Đã yêu thích' : 'Yêu thích'}</span>
            </button>

            <button type="button" className="detail-action-button" onClick={handleQuestionShortcut}>
              <DetailActionIcon type="chat" />
              <span>Hỏi đáp</span>
            </button>

            <button
              type="button"
              className={`detail-action-button ${isSpecDrawerOpen ? 'active' : ''}`}
              onClick={() => setIsSpecDrawerOpen(true)}
            >
              <DetailActionIcon type="specs" />
              <span>Thông số</span>
            </button>

            <button type="button" className="detail-action-button" onClick={handleCompareShortcut}>
              <DetailActionIcon type="compare" />
              <span>So sánh</span>
            </button>
          </div>

          <ul className="feature-stack">
            {product.features?.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>

          <div className="option-block">
            <h3>Bộ nhớ</h3>
            <div className="option-grid">
              {product.storages?.map((storage) => (
                <button
                  key={storage.id}
                  type="button"
                  className={`option-card ${selectedStorage?.id === storage.id ? 'active' : ''}`}
                  onClick={() => setSelectedStorageId(storage.id)}
                >
                  <span>{storage.label}</span>
                  <strong>{formatVnd(storage.price)}</strong>
                </button>
              ))}
            </div>
          </div>

          <div className="option-block">
            <h3>Màu sắc</h3>
            <div className="color-row">
              {product.colors?.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  className={`color-dot ${selectedColor?.id === color.id ? 'active' : ''}`}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                  aria-label={color.name}
                  onClick={() => setSelectedColorId(color.id)}
                />
              ))}
            </div>
            <p className="selected-color">Đang chọn: {selectedColor?.name || 'Mặc định'}</p>
          </div>

          <div className="purchase-panel">
            <label>
              Số lượng
              <input
                type="number"
                min={1}
                max={maxPurchasableQty}
                value={quantity}
                onChange={(event) => {
                  const nextValue = Number(event.target.value) || 1;
                  setQuantity(Math.max(1, Math.min(maxPurchasableQty, nextValue)));
                }}
              />
            </label>

            <div className="purchase-price">
              <span>Tạm tính</span>
              <strong>{formatVnd(subtotal)}</strong>
            </div>

            <div className="purchase-actions">
              <button type="button" className="btn-primary" onClick={handleBuyNow} disabled={isProductOutOfStock}>Mua ngay</button>
              <button type="button" className="btn-secondary" onClick={handleAddToCart} disabled={isProductOutOfStock}>
                {isProductOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}
              </button>
            </div>

            {purchaseMessage && (
              <p className="purchase-message" role="status" aria-live="polite">{purchaseMessage}</p>
            )}
          </div>
        </section>
      </div>

      <section className="container detail-wow-strip" aria-label="Điểm nổi bật sản phẩm">
        {technicalSpecs.slice(0, 4).map((specItem, index) => (
          <article className="wow-metric-card" key={`${specItem.label}-${index}`}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <h3>{specItem.label}</h3>
            <p>{specItem.value}</p>
          </article>
        ))}
      </section>

      <section className="container detail-tech-lab">
        <div className="tech-lab-visual" aria-hidden="true">
          <span className="tech-lab-badge">AI PHONE LAB</span>
          <div className="tech-lab-radar tech-lab-radar--one" />
          <div className="tech-lab-radar tech-lab-radar--two" />
          <div className="tech-lab-device">
            <img src={imageUrl} alt="" />
            <i className="scan-line scan-line--one" />
            <i className="scan-line scan-line--two" />
          </div>
          <div className="tech-lab-node tech-lab-node--left">
            <span>AI</span>
            <strong>Adaptive</strong>
          </div>
          <div className="tech-lab-node tech-lab-node--right">
            <span>5G</span>
            <strong>Ready</strong>
          </div>
        </div>

        <div className="tech-lab-panel">
          <p className="section-eyebrow">Experience System</p>
          <h2>Smart power. Instant response.</h2>
          <p className="tech-lab-copy">
            Bảng điều khiển nhanh cho hiệu năng, màn hình, camera và phiên bản đang chọn.
          </p>

          <div className="tech-card-grid">
            {techExperienceCards.map((item) => (
              <article className="tech-feature-card" key={item.eyebrow}>
                <span>{item.eyebrow}</span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>

          <div className="tech-telemetry">
            {techTelemetryRows.map((item) => (
              <div className="telemetry-row" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container detail-enrichment-grid">
        <article className="detail-pane">
          <div className="pane-head">
            <h3>Thông số kỹ thuật</h3>
            <p>Thông số cập nhật theo phiên bản bộ nhớ bạn đang chọn</p>
          </div>

          <div className="spec-list-grid">
            {technicalSpecs.map((specItem) => (
              <div className="spec-row" key={specItem.label}>
                <span>{specItem.label}</span>
                <strong>{specItem.value}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="detail-pane">
          <div className="pane-head">
            <h3>Khuyến mãi hiện có</h3>
            <p>Ưu đãi cập nhật theo từng thương hiệu và giá trị đơn hàng</p>
          </div>

          <div className="promo-list">
            {promotions.map((promotion) => (
              <article className="promo-item" key={`${promotion.tag}-${promotion.title}`}>
                <span className="promo-tag">{promotion.tag}</span>
                <h4>{promotion.title}</h4>
                <p>{promotion.description}</p>
              </article>
            ))}
          </div>
        </article>
      </section>

      <section className="container brand-spec-grid">
        <article className="spec-card">
          <h3>Hộp sản phẩm</h3>
          <ul>
            {(product.boxContents || []).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>

        <article className="spec-card">
          <h3>Thông tin nhanh</h3>
          <p>Ngày mở bán: {product.releaseDate || 'Đang cập nhật'}</p>
          <p>Tồn kho: {typeof product.stock === 'number' ? `${product.stock} máy` : 'Đang cập nhật'}</p>
          <p>Bảo hành: 12 tháng chính hãng</p>
        </article>

        <article className="spec-card">
          <h3>Lý do nên mua</h3>
          <p>Trang chi tiết riêng theo thương hiệu, bố cục mua hàng trực quan và dễ so sánh phiên bản trong cùng dòng máy.</p>
        </article>

        <article className="spec-card spec-card--wide">
          <h3>Dữ liệu sản phẩm mở rộng</h3>
          <div className="fact-grid">
            {detailedProductFacts.map((factItem) => (
              <div key={factItem.label} className="fact-row">
                <span>{factItem.label}</span>
                <strong>{factItem.value}</strong>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="container product-qa-section" ref={qaRef}>
        <div className="qa-shell">
          <div className="qa-head">
            <div>
              <h3>Hỏi đáp về sản phẩm</h3>
              <p>Đặt câu hỏi nhanh về phiên bản, bảo hành, trả góp hoặc tình trạng hàng.</p>
            </div>
            <span>{displayQuestions.length} câu hỏi</span>
          </div>

          <div className="qa-layout">
            <form className="qa-form" onSubmit={handleQuestionSubmit}>
              <label>
                Tên của bạn
                <input
                  type="text"
                  value={questionForm.name}
                  placeholder="Nhập tên để tư vấn viên dễ phản hồi"
                  onChange={(event) =>
                    setQuestionForm((prev) => ({
                      ...prev,
                      name: event.target.value,
                    }))
                  }
                />
              </label>

              <label>
                Câu hỏi
                <textarea
                  rows={4}
                  value={questionForm.question}
                  placeholder={`Bạn muốn hỏi gì về ${product.name}?`}
                  onChange={(event) =>
                    setQuestionForm((prev) => ({
                      ...prev,
                      question: event.target.value,
                    }))
                  }
                />
              </label>

              {questionLoadError && <p className="qa-feedback qa-feedback--error" role="alert">{questionLoadError}</p>}
              {questionError && <p className="qa-feedback qa-feedback--error" role="alert">{questionError}</p>}
              {questionSuccess && <p className="qa-feedback" role="status">{questionSuccess}</p>}
              <button type="submit" disabled={isSubmittingQuestion}>
                {isSubmittingQuestion ? 'Đang gửi...' : 'Gửi câu hỏi'}
              </button>
            </form>

            <div className="qa-list">
              {isLoadingQuestions && <p className="qa-empty-state">Đang tải hỏi đáp...</p>}
              {!isLoadingQuestions && displayQuestions.length === 0 && (
                <p className="qa-empty-state">Chưa có câu hỏi nào. Hãy đặt câu hỏi đầu tiên cho sản phẩm này.</p>
              )}
              {displayQuestions.map((item) => (
                <article className="qa-item" key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <p>{item.question}</p>
                  </div>
                  <span className={item.answer ? 'qa-answer' : 'qa-answer qa-answer--pending'}>
                    {item.answer || 'Câu hỏi đã được ghi nhận. Tư vấn viên sẽ phản hồi sớm nhất.'}
                  </span>
                  {item.answeredByName && (
                    <small>Trả lời bởi {item.answeredByName} · {formatReviewDate(item.answeredAt)}</small>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container product-review-section">
        <div className="review-shell">
          <div className="review-header">
            <div>
              <h3>Đánh giá người dùng</h3>
              <p>{reviews.length} đánh giá đã được ghi nhận cho {product.name}</p>
            </div>
            <div className="review-score-wrap">
              <StarRatingDisplay rating={currentRatingSummary.average} size="md" />
              <strong>{averageRating}</strong>
              <span>/ 5</span>
            </div>
          </div>

          <div className="review-layout">
            <aside className="review-metrics">
              {ratingBreakdown.map((item) => (
                <div className="rating-row" key={item.score}>
                  <span>{item.score} sao</span>
                  <div className="rating-meter" role="presentation">
                    <i style={{ width: `${item.percent}%` }} />
                  </div>
                  <small>{item.count}</small>
                </div>
              ))}
            </aside>

            <div className="review-content">
              {reviewLoadError && <p className="review-feedback review-feedback--error">{reviewLoadError}</p>}

              {!isAuthenticated && (
                <div className="review-login-note">
                  <p>Bạn cần đăng nhập để gửi đánh giá cho sản phẩm này.</p>
                  <Link to="/login?mode=login">Đăng nhập ngay</Link>
                </div>
              )}

              <form className="review-form" onSubmit={handleReviewSubmit}>
                <div className="form-row">
                  <label>
                    Tên hiển thị
                    <input
                      type="text"
                      value={reviewForm.name}
                      placeholder="Nhập tên của bạn"
                      disabled={!isAuthenticated}
                      onChange={(event) =>
                        setReviewForm((prev) => ({
                          ...prev,
                          name: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <div className="review-rating-field">
                    <span>Đánh giá</span>
                    <StarRatingInput
                      value={reviewForm.rating}
                      disabled={!isAuthenticated}
                      onChange={(rating) =>
                        setReviewForm((prev) => ({
                          ...prev,
                          rating,
                        }))
                      }
                    />
                    <small>{reviewForm.rating}/5 sao</small>
                  </div>
                </div>

                <label>
                  Nội dung đánh giá (không bắt buộc)
                  <textarea
                    rows={4}
                    value={reviewForm.comment}
                    placeholder="Bạn có thể để trống và chỉ chấm sao."
                    disabled={!isAuthenticated}
                    onChange={(event) =>
                      setReviewForm((prev) => ({
                        ...prev,
                        comment: event.target.value,
                      }))
                    }
                  />
                </label>

                {reviewError && <p className="review-feedback review-feedback--error">{reviewError}</p>}
                {reviewSuccess && <p className="review-feedback review-feedback--success">{reviewSuccess}</p>}

                <button type="submit" className="review-submit-btn" disabled={!isAuthenticated || isSubmittingReview}>
                  {isSubmittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                </button>
              </form>

              <div className="review-list">
                {isLoadingReviews && <p className="review-empty-state">Đang tải đánh giá...</p>}

                {!isLoadingReviews && reviews.length === 0 && (
                  <p className="review-empty-state">Chưa có đánh giá nào. Hãy trở thành người đánh giá đầu tiên.</p>
                )}

                {!isLoadingReviews && reviews.map((reviewItem) => (
                  <article className="review-card" key={reviewItem.id}>
                    <div className="review-card-head">
                      <strong>{reviewItem.name}</strong>
                      <span>{formatReviewDate(reviewItem.createdAt)}</span>
                    </div>
                    <p className="review-rating">
                      <StarRatingDisplay rating={reviewItem.rating} />
                      <span>{reviewItem.rating}/5</span>
                    </p>
                    {reviewItem.comment && <p className="review-comment">{reviewItem.comment}</p>}
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {isComparePickerOpen && (
        <div className="compare-picker-modal" role="dialog" aria-label="Chọn sản phẩm so sánh">
          <div className="compare-search-box">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="m16.5 16.5 4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={compareSearch}
              placeholder="Tìm sản phẩm muốn so sánh"
              autoFocus
              onChange={(event) => setCompareSearch(event.target.value)}
            />
            <button type="button" className="compare-picker-close" onClick={() => setIsComparePickerOpen(false)}>
              Đóng
            </button>
          </div>

          <div className="compare-product-list">
            {comparePickerProducts.length === 0 && (
              <p className="compare-empty">Không tìm thấy sản phẩm phù hợp.</p>
            )}

            {comparePickerProducts.map((candidate) => {
              const isSelected = compareIds.includes(candidate.id);
              const oldPrice = Math.round((Number(candidate.priceBase || 0) * 1.08) / 10000) * 10000;

              return (
                <article className="compare-product-row" key={candidate.id}>
                  <img
                    src={candidate.imageUrl}
                    alt={candidate.name}
                    onError={(event) => {
                      event.target.onerror = null;
                      event.target.src = `https://placehold.co/120x120/f1f4fb/1d2b46?text=${encodeURIComponent(candidate.name)}`;
                    }}
                  />
                  <div className="compare-product-info">
                    <h4>{candidate.name}</h4>
                    <p>
                      <strong>{formatVnd(candidate.priceBase)}</strong>
                      <span>{formatVnd(oldPrice)}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isSelected || (!isSelected && compareIds.length >= COMPARE_LIMIT)}
                    onClick={() => handleSelectCompareProduct(candidate)}
                  >
                    {isSelected ? 'Đã chọn' : 'Chọn'}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {isCompareTrayVisible && isCompareTrayCollapsed && (
        <div className="compare-tray-mini" aria-label="So sánh đã thu gọn">
          <button type="button" className="compare-tray-mini-open" onClick={() => setIsCompareTrayCollapsed(false)}>
            So sánh ({compareProducts.length})
          </button>
          <button type="button" className="compare-tray-mini-close" aria-label="Đóng so sánh" onClick={handleCloseCompareTray}>
            ×
          </button>
        </div>
      )}

      {isCompareTrayVisible && !isCompareTrayCollapsed && (
        <div className="compare-tray" aria-label="Sản phẩm đang chọn để so sánh">
          <div className="compare-tray-products">
            {compareProducts.map((compareProduct) => (
              <article className="compare-selected-card" key={compareProduct.id}>
                <button
                  type="button"
                  className="compare-remove"
                  aria-label={`Bỏ ${compareProduct.name} khỏi so sánh`}
                  onClick={() => handleRemoveCompareProduct(compareProduct.id)}
                >
                  ×
                </button>
                <img
                  src={compareProduct.imageUrl}
                  alt={compareProduct.name}
                  onError={(event) => {
                    event.target.onerror = null;
                    event.target.src = `https://placehold.co/140x140/f1f4fb/1d2b46?text=${encodeURIComponent(compareProduct.name)}`;
                  }}
                />
                <strong>{compareProduct.name}</strong>
              </article>
            ))}

            {Array.from({ length: Math.max(0, COMPARE_LIMIT - compareProducts.length) }).map((_, index) => (
              <button
                type="button"
                className="compare-add-card"
                key={`compare-empty-slot-${index}`}
                onClick={handleOpenComparePicker}
              >
                <span>+</span>
                <strong>Chọn sản phẩm so sánh</strong>
              </button>
            ))}
          </div>

          <div className="compare-tray-actions">
            <p>Đã chọn {compareProducts.length} sản phẩm</p>
            {compareNotice && <span role="status">{compareNotice}</span>}
            <div>
              <button type="button" className="compare-collapse-btn" onClick={handleCollapseCompareTray}>
                Thu gọn
              </button>
              <button type="button" className="compare-run-btn" onClick={handleRunCompare}>
                So sánh
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className={`spec-drawer-backdrop ${isSpecDrawerOpen ? 'open' : ''}`}
        aria-hidden="true"
        onClick={() => setIsSpecDrawerOpen(false)}
      />
      <aside className={`spec-drawer ${isSpecDrawerOpen ? 'open' : ''}`} aria-hidden={!isSpecDrawerOpen}>
        <div className="spec-drawer-head">
          <div>
            <span>Thông số kỹ thuật</span>
            <h3>{product.name}</h3>
          </div>
          <button type="button" aria-label="Đóng thông số" onClick={() => setIsSpecDrawerOpen(false)}>
            ×
          </button>
        </div>

        <div className="spec-drawer-product">
          <img key={imageUrl} src={imageUrl} alt={product.name} />
          <div>
            <strong>{selectedStorage?.label || 'Phiên bản tiêu chuẩn'}</strong>
            <span>{selectedColor?.name || 'Màu mặc định'}</span>
          </div>
        </div>

        <div className="spec-drawer-list">
          {technicalSpecs.map((specItem) => (
            <div className="spec-drawer-row" key={specItem.label}>
              <span>{specItem.label}</span>
              <strong>{specItem.value}</strong>
            </div>
          ))}
        </div>
      </aside>

      {relatedProducts.length > 0 && (
        <section className="container related-brand-section">
          <div className="section-head">
            <h3>Cùng thương hiệu {brandMeta?.name || product.brand}</h3>
            <Link to={`/phones/${product.brand}`}>Xem tất cả</Link>
          </div>

          <div className="related-grid">
            {relatedProducts.map((item) => {
              const itemRatingSummary = getStoredProductRatingSummary(item, ratingSummaries);

              return (
                <Link key={item.id} to={`/phones/${item.brand}/${item.id}`} className="related-card">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    onError={(event) => {
                      event.target.onerror = null;
                      event.target.src = `https://placehold.co/360x360/f1f4fb/1d2b46?text=${encodeURIComponent(item.name)}`;
                    }}
                  />
                  <div>
                    <p>{item.name}</p>
                    <div className="related-rating">
                      <StarRatingDisplay rating={itemRatingSummary.average} />
                      <span>
                        {itemRatingSummary.count > 0
                          ? `${itemRatingSummary.average.toFixed(1)} (${itemRatingSummary.count})`
                          : 'Chưa có đánh giá'}
                      </span>
                    </div>
                    <strong>Từ {formatVnd(item.priceBase)}</strong>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
