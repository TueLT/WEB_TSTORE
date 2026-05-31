import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import useAuthStore from '../store/useAuthStore';
import useCartStore from '../store/useCartStore';
import { PHONE_BRANDS, GENERATED_BRAND_PHONES, GENERATED_BRAND_PHONES_MAP } from '../data/PhoneBrandCatalog';
import { GENERATED_ACCESSORIES } from '../data/AccessoryCatalog';
import { getProducts } from '../services/api';
import AiChatbot from './AiChatbot';
import Footer from './Footer';
import {
  isAccessoryCategory,
  isPhoneCategory,
  mergeProductsById,
  normalizeRemoteAccessoryProduct,
  normalizeRemotePhoneProduct,
} from '../utils/catalogProductHelpers';
import '../styles/main.scss';

const normalizeText = (v = '') =>
  String(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();

export default function Layout() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isAccountMenuPinned, setIsAccountMenuPinned] = useState(false);
  const [authToast, setAuthToast] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [remoteSearchProducts, setRemoteSearchProducts] = useState([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchContainerRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const accountMenuRef = useRef(null);
  const { user, isAuthenticated, logout } = useAuthStore();
  const cartItemCount = useCartStore((state) =>
    state.cartItems.reduce((sum, item) => sum + Number(item.qty || 0), 0)
  );
  const isHome = location.pathname === '/';
  const isCategoryPage = location.pathname.startsWith('/category/');
  const isProductPage = location.pathname.startsWith('/product/');
  const phoneBrandMenuItems = [
    {
      slug: 'all',
      name: 'Tất cả điện thoại',
      highlight: 'Showroom đa thương hiệu',
      imageUrl: 'images/catalog/Samsung s25 ultra.jpg',
    },
    ...PHONE_BRANDS,
  ];
  const accountDisplayName = user?.fullName || user?.name || user?.username || user?.phone || user?.email || 'Tài khoản';
  const accountInitial = accountDisplayName.trim().charAt(0).toUpperCase();
  const accountMetaLabel = isAuthenticated ? 'Đang đăng nhập' : 'Khách truy cập';

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    setIsScrolled(false);
    setIsHidden(false);
  }, [location.pathname]);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (window.location.pathname === '/') {
        // Tùy chỉnh trang chủ
        setIsScrolled(currentScrollY > 50);

        if (currentScrollY > lastScrollY && currentScrollY > 50) {
          setIsHidden(true); // Cuộn xuống ẩn
        } else {
          setIsHidden(false); // Cuộn lên hiện
        }
      } else if (isCategoryPage || isProductPage) {
        // Trang danh mục / sản phẩm: chỉ hiện header Samsung khi ở đầu trang,
        // cuộn xuống thì để sticky header của trang con làm header chính.
        setIsScrolled(currentScrollY > 50);
        setIsHidden(currentScrollY > 0);
      } else {
        // Trang con khác: luôn giữ header trên cùng
        setIsScrolled(currentScrollY > 50);
        setIsHidden(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname, isCategoryPage, isProductPage]);

  useEffect(() => {
    setIsAccountMenuOpen(false);
    setIsAccountMenuPinned(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setIsAccountMenuOpen(false);
        setIsAccountMenuPinned(false);
      }
    };

    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        setIsAccountMenuOpen(false);
        setIsAccountMenuPinned(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    const rawToast = sessionStorage.getItem('authToast');

    if (!rawToast) {
      return;
    }

    try {
      const parsedToast = JSON.parse(rawToast);
      if (parsedToast?.message) {
        setAuthToast(parsedToast);
      }
    } catch {
      setAuthToast({ type: 'success', message: rawToast });
    } finally {
      sessionStorage.removeItem('authToast');
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!authToast) {
      return undefined;
    }

    const toastTimer = window.setTimeout(() => {
      setAuthToast(null);
    }, 2500);

    return () => {
      window.clearTimeout(toastTimer);
    };
  }, [authToast]);

  useEffect(() => {
    if (location.pathname === '/category/search') {
      const searchParams = new URLSearchParams(location.search);
      setSearchKeyword(searchParams.get('q') || '');
      return;
    }

    setSearchKeyword('');
  }, [location.pathname, location.search]);

  useEffect(() => {
    let isMounted = true;

    getProducts()
      .then((response) => {
        if (!isMounted) return;
        setRemoteSearchProducts(Array.isArray(response) ? response : []);
      })
      .catch(() => {
        if (isMounted) setRemoteSearchProducts([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const keyword = normalizeText(searchKeyword);
    if (!keyword) {
      setSearchSuggestions([]);
      return;
    }

    const remotePhones = remoteSearchProducts
      .filter((product) => isPhoneCategory(product?.category))
      .map((product) => normalizeRemotePhoneProduct(product));
    const remoteAccessories = remoteSearchProducts
      .filter((product) => isAccessoryCategory(product?.category))
      .map((product) => normalizeRemoteAccessoryProduct(product));
    const phoneCatalog = mergeProductsById(remotePhones, GENERATED_BRAND_PHONES);
    const accessoryCatalog = mergeProductsById(remoteAccessories, GENERATED_ACCESSORIES);

    const phoneResults = phoneCatalog
      .filter((p) => normalizeText(p.name).includes(keyword) || normalizeText(p.brand).includes(keyword))
      .map((p) => ({
        ...p,
        type: 'phone',
        linkUrl: GENERATED_BRAND_PHONES_MAP[p.id] ? `/phones/${p.brand}/${p.id}` : `/product/${p.id}`,
      }));
    const accResults = accessoryCatalog
      .filter((p) => normalizeText(p.name).includes(keyword) || normalizeText(p.brand).includes(keyword))
      .map((p) => ({ ...p, type: 'accessory', linkUrl: `/accessories/detail/${p.id}` }));

    setSearchSuggestions([...phoneResults, ...accResults].slice(0, 6));
  }, [remoteSearchProducts, searchKeyword]);

  useEffect(() => {
    const handleGlobalClick = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleGlobalClick);
    return () => document.removeEventListener('mousedown', handleGlobalClick);
  }, []);

  const handleLogout = () => {
    logout();
    setIsAccountMenuOpen(false);
    setIsAccountMenuPinned(false);
    setAuthToast({
      type: 'success',
      message: 'Đăng xuất thành công.',
    });
  };

  const handleAccountTriggerClick = () => {
    setIsAccountMenuPinned((prevPinned) => {
      const nextPinned = !prevPinned;
      setIsAccountMenuOpen(nextPinned);
      return nextPinned;
    });
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();

    const keyword = searchKeyword.trim();

    if (!keyword) {
      setAuthToast({
        type: 'error',
        message: 'Vui lòng nhập từ khóa để tìm kiếm.',
      });
      return;
    }

    navigate(`/category/search?q=${encodeURIComponent(keyword)}`);
  };

  const getPhoneBrandRoute = (slug) => (slug === 'all' ? '/phones' : `/phones/${slug}`);

  return (
    <div className="app-container">
      {authToast && (
        <div className={`auth-toast auth-toast--${authToast.type || 'success'}`} role="status" aria-live="polite">
          {authToast.message}
        </div>
      )}

      {/* HEADER TRONG SUỐT NẰM TRÊN NỀN ẢNH (CHỈ TRANG CHỦ MỚI TRONG SUỐT LÚC ĐẦU) */}
      <header className={`samsung-transparent-header ${isHome ? 'is-home' : ''} ${isScrolled ? 'scrolled' : ''} ${isHidden ? 'hidden' : ''}`}>

        {/* TẦNG 1: UTILITY BAR */}
        <div className="utility-bar">
          <div className="container utility-inner">
            <Link to="/support" className="utility-link">Hỗ trợ</Link>
            <Link to="/for-business" className="utility-link">Doanh nghiệp ↗</Link>
          </div>
        </div>

        {/* TẦNG 2: HEADER CHÍNH */}
        <div className="main-header">
          <div className="container main-header-inner">

            <div className="logo-group">
              <Link to="/" className="main-logo">TSTORE</Link>
            </div>

            <nav className="main-nav">
              <div className="nav-item has-mega-menu">
                <Link to="/phones" className="nav-link">Điện thoại</Link>

                <div className="mega-menu">
                  <div className="mega-menu-inner">
                    <div className="mega-products">
                      {phoneBrandMenuItems.map((brandItem, index) => (
                        <Link
                          key={brandItem.slug}
                          to={getPhoneBrandRoute(brandItem.slug)}
                          className="mega-product-item"
                        >
                          {index === 0 && <span className="badge-new">NỔI BẬT</span>}
                          <img src={brandItem.imageUrl} alt={brandItem.name} />
                          <span>{brandItem.name}</span>
                        </Link>
                      ))}
                    </div>

                    <div className="mega-links">
                      <h4 className="mega-title">THEO THƯƠNG HIỆU</h4>
                      <ul>
                        <li><Link to="/phones">Tất cả điện thoại</Link></li>
                        {PHONE_BRANDS.map((brand) => (
                          <li key={brand.slug}>
                            <Link to={getPhoneBrandRoute(brand.slug)}>{brand.name}</Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <Link to="/phones/samsung" className="nav-link">Samsung</Link>
              <Link to="/phones/apple" className="nav-link">Apple</Link>
              <Link to="/phones/xiaomi" className="nav-link">Xiaomi</Link>
              <Link to="/phones/oppo" className="nav-link">OPPO</Link>
              <Link to="/phones/realme" className="nav-link">Realme</Link>

              <div className="nav-item has-mega-menu">
                <Link to="/accessories" className="nav-link">Phụ kiện</Link>

                <div className="mega-menu">
                  <div className="mega-menu-inner">
                    <div className="mega-products">
                      <Link to="/accessories" className="mega-product-item">
                        <img src="https://images.samsung.com/is/image/samsung/p6pim/vn/ep-t2510nbegww/gallery/vn-25w-power-adapter-black-ep-t2510nbegww-thumb-541214323?$252_252_PNG$" alt="Củ sạc Samsung" />
                        <span>Sạc Samsung</span>
                      </Link>
                      <Link to="/accessories" className="mega-product-item">
                        <img src="https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r510nzaaxxv/gallery/vn-galaxy-buds2-pro-r510-sm-r510nzaaxxv-thumb-533190886?$252_252_PNG$" alt="Tai nghe Galaxy" />
                        <span>Tai nghe Galaxy</span>
                      </Link>
                      <Link to="/accessories" className="mega-product-item">
                        <img src="https://images.samsung.com/is/image/samsung/p6pim/vn/ep-dx510jbegww/gallery/vn-usb-c-to-usb-c-cable-5a-ep-dx510-ep-dx510jbegww-thumb-543014777?$252_252_PNG$" alt="Dây sạc USB-C" />
                        <span>Dây sạc USB-C</span>
                      </Link>
                      <Link to="/accessories" className="mega-product-item">
                        <img src="https://images.samsung.com/is/image/samsung/p6pim/vn/eb-p5300xjegww/gallery/vn-25w-portable-battery-eb-p5300-eb-p5300xjegww-thumb-542847547?$252_252_PNG$" alt="Pin dự phòng" />
                        <span>Pin dự phòng</span>
                      </Link>
                      <Link to="/accessories" className="mega-product-item">
                        <img src="https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r940nzsaxxv/gallery/vn-galaxy-watch6-sm-r940-sm-r940nzsaxxv-thumb-537407000?$252_252_PNG$" alt="Galaxy Watch" />
                        <span>Galaxy Watch</span>
                      </Link>
                    </div>

                    <div className="mega-links">
                      <h4 className="mega-title">KHÁM PHÁ</h4>
                      <ul>
                        <li><Link to="/accessories">Tất cả phụ kiện Samsung</Link></li>
                        <li><Link to="/accessories">Sạc nhanh & Không dây</Link></li>
                        <li><Link to="/accessories">Tai nghe & Âm thanh</Link></li>
                        <li><Link to="/accessories">Dây sạc & Cáp kết nối</Link></li>
                        <li><Link to="/accessories">Pin dự phòng</Link></li>
                      </ul>
                    </div>
                  </div>
                </div>

              </div>
            </nav>

            <div className="header-actions">
              <div className="search-bar-wrapper" ref={searchContainerRef} style={{ position: 'relative' }}>
                <form className="search-bar" onSubmit={handleSearchSubmit} role="search" aria-label="Tìm kiếm sản phẩm">
                  <button type="submit" className="search-submit-btn" aria-label="Tìm kiếm">
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                  </button>
                  <input
                    type="search"
                    placeholder="Tìm điện thoại, phụ kiện..."
                    value={searchKeyword}
                    onChange={(event) => {
                      setSearchKeyword(event.target.value);
                      setIsSearchFocused(true);
                    }}
                    onFocus={() => setIsSearchFocused(true)}
                  />
                </form>

                {isSearchFocused && searchKeyword.trim().length > 0 && (
                  <div className="search-autocomplete-dropdown" style={{
                    position: 'absolute', top: '100%', right: 0, width: '360px',
                    backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                    marginTop: '8px', overflow: 'hidden', zIndex: 1000, border: '1px solid rgba(0,0,0,0.05)'
                  }}>
                    {searchSuggestions.length > 0 ? (
                      <ul style={{ listStyle: 'none', margin: 0, padding: '8px 0' }}>
                        <li style={{ padding: '8px 16px', fontSize: '0.75rem', fontWeight: 600, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          Gợi ý sản phẩm
                        </li>
                        {searchSuggestions.map(item => (
                          <li key={item.id}>
                            <Link
                              to={item.linkUrl}
                              onClick={() => { setIsSearchFocused(false); setSearchKeyword(''); }}
                              style={{ display: 'flex', alignItems: 'center', padding: '10px 16px', textDecoration: 'none', color: '#1a1a1a', gap: '12px', transition: 'background 0.2s' }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f7'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                              <img src={item.imageUrl} alt={item.name} style={{ width: '40px', height: '40px', objectFit: 'contain', borderRadius: '4px', backgroundColor: '#f1f1f1' }} />
                              <div style={{ flex: 1, overflow: 'hidden' }}>
                                <div style={{ fontSize: '0.9rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
                                <div style={{ fontSize: '0.8rem', color: '#666' }}>{item.type === 'phone' ? 'Điện thoại' : 'Phụ kiện'} {item.brand}</div>
                              </div>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div style={{ padding: '24px', textAlign: 'center', color: '#666', fontSize: '0.9rem' }}>
                        Không tìm thấy kết quả nào cho "{searchKeyword}"
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="action-icons">
                <Link to="/cart" className="icon cart" aria-label={`Giỏ hàng, ${cartItemCount} sản phẩm`}>
                  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                  {cartItemCount > 0 && <span className="cart-item-count-badge">{cartItemCount}</span>}
                </Link>
                <div
                  className={`account-menu-wrapper ${isAccountMenuOpen ? 'open' : ''}`}
                  ref={accountMenuRef}
                  onMouseEnter={() => {
                    if (!isAccountMenuPinned) {
                      setIsAccountMenuOpen(true);
                    }
                  }}
                  onMouseLeave={() => {
                    if (!isAccountMenuPinned) {
                      setIsAccountMenuOpen(false);
                    }
                  }}
                  onFocusCapture={() => setIsAccountMenuOpen(true)}
                  onBlurCapture={(event) => {
                    if (!isAccountMenuPinned && !event.currentTarget.contains(event.relatedTarget)) {
                      setIsAccountMenuOpen(false);
                    }
                  }}
                >
                  <button
                    type="button"
                    className="icon account account-trigger"
                    onClick={handleAccountTriggerClick}
                    aria-haspopup="menu"
                    aria-expanded={isAccountMenuOpen}
                    aria-label="Tài khoản"
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  </button>

                  <div className="account-dropdown" role="menu" aria-label="Menu tài khoản">
                    <div className="account-dropdown-header" role="presentation">
                      <span className="account-avatar-badge" aria-hidden="true">{accountInitial}</span>
                      <div className="account-meta">
                        <span className="account-meta-label">{accountMetaLabel}</span>
                        <span className="account-user-name" title={accountDisplayName}>
                          {isAuthenticated ? accountDisplayName : 'Tài khoản Samsung'}
                        </span>
                      </div>
                    </div>

                    <div className="account-dropdown-divider" role="presentation" />

                    {isAuthenticated ? (
                      <>
                        {user?.role === 'admin' && (
                          <Link
                            to="/admin"
                            className="account-dropdown-item"
                            role="menuitem"
                            onClick={() => {
                              setIsAccountMenuOpen(false);
                              setIsAccountMenuPinned(false);
                            }}
                          >
                            <span className="account-item-icon" aria-hidden="true">
                              <svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" strokeWidth="1.7" fill="none"><path d="M12 3l2.6 5.3 5.8.8-4.2 4 1 5.9L12 16.8 6.8 19l1-5.9-4.2-4 5.8-.8L12 3z"></path></svg>
                            </span>
                            <span>Trang quản trị</span>
                          </Link>
                        )}

                        <button
                          type="button"
                          className="account-dropdown-item danger"
                          role="menuitem"
                          onClick={handleLogout}
                        >
                          <span className="account-item-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" strokeWidth="1.7" fill="none"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                          </span>
                          <span>Đăng xuất</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/login?mode=login"
                          className="account-dropdown-item"
                          role="menuitem"
                          onClick={() => {
                            setIsAccountMenuOpen(false);
                            setIsAccountMenuPinned(false);
                          }}
                        >
                          <span className="account-item-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" strokeWidth="1.7" fill="none"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                          </span>
                          <span>Đăng nhập</span>
                        </Link>
                        <Link
                          to="/login?mode=register"
                          className="account-dropdown-item primary"
                          role="menuitem"
                          onClick={() => {
                            setIsAccountMenuOpen(false);
                            setIsAccountMenuPinned(false);
                          }}
                        >
                          <span className="account-item-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" strokeWidth="1.7" fill="none"><path d="M12 5v14"></path><path d="M5 12h14"></path></svg>
                          </span>
                          <span>Tạo tài khoản</span>
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
      <AiChatbot />
    </div>
  );
}
