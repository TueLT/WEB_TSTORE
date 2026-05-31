// ============================================================
//  ACCESSORY CATALOG — Dữ liệu mẫu cho trang Phụ Kiện
//  Cấu trúc giống PhoneBrandCatalog để dùng chung layout xịn
// ============================================================

export const ACCESSORY_CATEGORIES = [
  { slug: 'all',          name: 'Tất cả phụ kiện' },
  { slug: 'sac',          name: 'Sạc' },
  { slug: 'tai-nghe',     name: 'Tai nghe' },
  { slug: 'day-sac',      name: 'Dây sạc' },
  { slug: 'pin-du-phong', name: 'Pin dự phòng' },
  { slug: 'op-lung',      name: 'Ốp lưng' },
];

export const GENERATED_ACCESSORIES = [
  // ─────────────────── SẠC ────────────────────────────────
  {
    id: 'acc-charger-65w-trio',
    accSlug: 'sac',
    brand: 'Samsung',
    series: 'Sạc',
    category: 'Phụ kiện',
    imageUrl: 'https://images.samsung.com/is/image/samsung/p6pim/vn/ep-t6530nbegww/gallery/vn-power-adapter-trio-65w-ep-t6530-ep-t6530nbegww-thumb-530932585?$252_252_PNG$',
    name: 'Củ sạc siêu nhanh 65W Trio',
    priceBase: 1490000,
    features: ['Sạc 3 thiết bị cùng lúc', 'Công suất tối đa 65W', '2x Type-C + 1x Type-A'],
    storages: [
      { id: 'ep-t6530', label: 'Phiên bản tiêu chuẩn', price: 1490000 },
    ],
    colors: [
      { id: 'black', name: 'Đen', hex: '#1a1a1a', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/ep-t6530nbegww/gallery/vn-power-adapter-trio-65w-ep-t6530-ep-t6530nbegww-thumb-530932585?$252_252_PNG$'] },
      { id: 'white', name: 'Trắng', hex: '#f5f5f5', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/ep-t6530nbegww/gallery/vn-power-adapter-trio-65w-ep-t6530-ep-t6530nbegww-thumb-530932585?$252_252_PNG$'] },
    ],
    stock: 120,
    status: 'Dang ban',
    sku: 'EP-T6530NBEG',
    releaseDate: '2023-09-01',
    boxContents: ['Củ sạc 65W Trio', 'Hướng dẫn sử dụng'],
    disclaimer: 'Không kèm cáp sạc.',
  },
  {
    id: 'acc-charger-45w',
    accSlug: 'sac',
    brand: 'Samsung',
    series: 'Sạc',
    category: 'Phụ kiện',
    imageUrl: 'https://images.samsung.com/is/image/samsung/p6pim/vn/ep-t4510xbegww/gallery/vn-45w-power-adapter-ep-t4510-ep-t4510xbegww-thumb-530933333?$252_252_PNG$',
    name: 'Củ sạc nhanh Super Fast 45W',
    priceBase: 690000,
    features: ['Sạc siêu nhanh 45W', 'An toàn chống quá nhiệt', 'Công nghệ PPS'],
    storages: [
      { id: 'ep-t4510', label: 'Phiên bản tiêu chuẩn', price: 690000 },
    ],
    colors: [
      { id: 'black', name: 'Đen', hex: '#1a1a1a', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/ep-t4510xbegww/gallery/vn-45w-power-adapter-ep-t4510-ep-t4510xbegww-thumb-530933333?$252_252_PNG$'] },
    ],
    stock: 200,
    status: 'Dang ban',
    sku: 'EP-T4510XBEG',
    releaseDate: '2023-01-01',
    boxContents: ['Củ sạc 45W'],
    disclaimer: 'Không kèm cáp sạc.',
  },
  {
    id: 'acc-charger-25w',
    accSlug: 'sac',
    brand: 'Samsung',
    series: 'Sạc',
    category: 'Phụ kiện',
    imageUrl: 'https://images.samsung.com/is/image/samsung/p6pim/vn/ep-t2510nbegww/gallery/vn-25w-power-adapter-black-ep-t2510nbegww-thumb-541214323?$252_252_PNG$',
    name: 'Củ sạc nhanh 25W',
    priceBase: 340000,
    features: ['Sạc nhanh 25W', 'Thiết kế gọn nhẹ', 'Tương thích rộng rãi'],
    storages: [
      { id: 'ep-t2510', label: 'Phiên bản tiêu chuẩn', price: 340000 },
    ],
    colors: [
      { id: 'black', name: 'Đen', hex: '#1a1a1a', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/ep-t2510nbegww/gallery/vn-25w-power-adapter-black-ep-t2510nbegww-thumb-541214323?$252_252_PNG$'] },
    ],
    stock: 350,
    status: 'Dang ban',
    sku: 'EP-T2510NBEG',
    releaseDate: '2022-06-01',
    boxContents: ['Củ sạc 25W'],
    disclaimer: 'Không kèm cáp sạc.',
  },

  // ─────────────────── TAI NGHE ────────────────────────────
  {
    id: 'acc-buds2-pro',
    accSlug: 'tai-nghe',
    brand: 'Samsung',
    series: 'Tai nghe',
    category: 'Phụ kiện',
    imageUrl: 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r510nzaaxxv/gallery/vn-galaxy-buds2-pro-r510-sm-r510nzaaxxv-thumb-533190886?$252_252_PNG$',
    name: 'Galaxy Buds2 Pro',
    priceBase: 3990000,
    features: ['Chống ồn ANC thế hệ mới', 'Âm thanh Hi-Fi 24bit', 'Kháng nước IPX7'],
    storages: [
      { id: 'standard', label: 'Bộ tai nghe đơn lẻ', price: 3990000 },
    ],
    colors: [
      { id: 'white', name: 'Trắng Phantom', hex: '#efefef', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r510nzaaxxv/gallery/vn-galaxy-buds2-pro-r510-sm-r510nzaaxxv-thumb-533190886?$252_252_PNG$'] },
      { id: 'black', name: 'Đen Graphite', hex: '#2e2e2e', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r510nzaaxxv/gallery/vn-galaxy-buds2-pro-r510-sm-r510nzaaxxv-thumb-533190886?$252_252_PNG$'] },
      { id: 'purple', name: 'Tím Bora', hex: '#6a5acd', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r510nzaaxxv/gallery/vn-galaxy-buds2-pro-r510-sm-r510nzaaxxv-thumb-533190886?$252_252_PNG$'] },
    ],
    stock: 45,
    status: 'Dang ban',
    sku: 'SM-R510NZAA',
    releaseDate: '2022-08-10',
    boxContents: ['Tai nghe Buds2 Pro', 'Hộp sạc', 'Cáp USB-C', 'Bộ đầu tai dự phòng S/M/L'],
    disclaimer: '',
  },
  {
    id: 'acc-buds-fe',
    accSlug: 'tai-nghe',
    brand: 'Samsung',
    series: 'Tai nghe',
    category: 'Phụ kiện',
    imageUrl: 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r400nzawxxv/gallery/vn-galaxy-buds-fe-r400-sm-r400nzawxxv-thumb-538356976?$252_252_PNG$',
    name: 'Galaxy Buds FE',
    priceBase: 1990000,
    features: ['Thiết kế tiện dụng nhỏ gọn', 'Chống ồn ANC', 'Pin 30 giờ (hộp + tai nghe)'],
    storages: [
      { id: 'standard', label: 'Bộ tai nghe tiêu chuẩn', price: 1990000 },
    ],
    colors: [
      { id: 'white', name: 'Trắng', hex: '#f3f3f3', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r400nzawxxv/gallery/vn-galaxy-buds-fe-r400-sm-r400nzawxxv-thumb-538356976?$252_252_PNG$'] },
      { id: 'graphite', name: 'Graphite', hex: '#3d3d3d', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r400nzawxxv/gallery/vn-galaxy-buds-fe-r400-sm-r400nzawxxv-thumb-538356976?$252_252_PNG$'] },
    ],
    stock: 88,
    status: 'Dang ban',
    sku: 'SM-R400NZAW',
    releaseDate: '2023-10-01',
    boxContents: ['Tai nghe Buds FE', 'Hộp sạc', 'Cáp USB-C'],
    disclaimer: '',
  },

  // ─────────────────── DÂY SẠC ────────────────────────────
  {
    id: 'acc-cable-usbc-5a',
    accSlug: 'day-sac',
    brand: 'Samsung',
    series: 'Dây sạc',
    category: 'Phụ kiện',
    imageUrl: 'https://images.samsung.com/is/image/samsung/p6pim/vn/ep-dx510jbegww/gallery/vn-usb-c-to-usb-c-cable-5a-ep-dx510-ep-dx510jbegww-thumb-543014777?$252_252_PNG$',
    name: 'Cáp USB-C to USB-C 5A (1.8m)',
    priceBase: 290000,
    features: ['Hỗ trợ dòng điện 5A 100W', 'Độ dài 1.8m siêu bền', 'Truyền dữ liệu tốc độ cao'],
    storages: [
      { id: '1m', label: 'Dài 1m', price: 190000 },
      { id: '1.8m', label: 'Dài 1.8m', price: 290000 },
    ],
    colors: [
      { id: 'black', name: 'Đen', hex: '#1a1a1a', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/ep-dx510jbegww/gallery/vn-usb-c-to-usb-c-cable-5a-ep-dx510-ep-dx510jbegww-thumb-543014777?$252_252_PNG$'] },
    ],
    stock: 500,
    status: 'Dang ban',
    sku: 'EP-DX510JBEG',
    releaseDate: '2023-01-01',
    boxContents: ['Cáp USB-C 5A'],
    disclaimer: '',
  },

  // ─────────────────── PIN DỰ PHÒNG ───────────────────────
  {
    id: 'acc-powerbank-20000',
    accSlug: 'pin-du-phong',
    brand: 'Samsung',
    series: 'Pin dự phòng',
    category: 'Phụ kiện',
    imageUrl: 'https://images.samsung.com/is/image/samsung/p6pim/vn/eb-p5300xjegww/gallery/vn-25w-portable-battery-eb-p5300-eb-p5300xjegww-thumb-542847547?$252_252_PNG$',
    name: 'Pin dự phòng 20.000mAh 25W',
    priceBase: 1490000,
    features: ['Dung lượng siêu lớn 20.000mAh', 'Sạc nhanh 25W', 'Sạc 3 thiết bị cùng lúc'],
    storages: [
      { id: 'standard', label: 'Phiên bản tiêu chuẩn', price: 1490000 },
    ],
    colors: [
      { id: 'white', name: 'Trắng', hex: '#f5f5f5', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/eb-p5300xjegww/gallery/vn-25w-portable-battery-eb-p5300-eb-p5300xjegww-thumb-542847547?$252_252_PNG$'] },
    ],
    stock: 0,
    status: 'Het hang',
    sku: 'EB-P5300XJEG',
    releaseDate: '2023-05-01',
    boxContents: ['Pin dự phòng', 'Cáp USB-C'],
    disclaimer: '',
  },
  {
    id: 'acc-powerbank-10000',
    accSlug: 'pin-du-phong',
    brand: 'Samsung',
    series: 'Pin dự phòng',
    category: 'Phụ kiện',
    imageUrl: 'https://images.samsung.com/is/image/samsung/p6pim/vn/eb-p3400xuegww/gallery/vn-10-000-mah-battery-pack-eb-p3400xuegww-thumb-534720973?$252_252_PNG$',
    name: 'Pin dự phòng 10.000mAh 25W',
    priceBase: 990000,
    features: ['Nhỏ gọn tiện mang theo', 'Sạc nhanh 25W', 'Vỏ thân thiện môi trường'],
    storages: [
      { id: 'standard', label: 'Phiên bản tiêu chuẩn', price: 990000 },
    ],
    colors: [
      { id: 'beige', name: 'Be', hex: '#cbbfa0', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/eb-p3400xuegww/gallery/vn-10-000-mah-battery-pack-eb-p3400xuegww-thumb-534720973?$252_252_PNG$'] },
      { id: 'navy', name: 'Xanh Navy', hex: '#2b3a55', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/eb-p3400xuegww/gallery/vn-10-000-mah-battery-pack-eb-p3400xuegww-thumb-534720973?$252_252_PNG$'] },
    ],
    stock: 150,
    status: 'Dang ban',
    sku: 'EB-P3400XUEG',
    releaseDate: '2022-10-01',
    boxContents: ['Pin dự phòng', 'Cáp USB-C'],
    disclaimer: '',
  },

  // ─────────────────── ỐP LƯNG ────────────────────────────
  {
    id: 'acc-case-s25-grip',
    accSlug: 'op-lung',
    brand: 'Samsung',
    series: 'Ốp lưng',
    category: 'Phụ kiện',
    imageUrl: 'https://images.samsung.com/is/image/samsung/p6pim/vn/ef-ms928cwegvn/gallery/vn-galaxy-s24-ultra-standing-grip-case-ef-ms928-ef-ms928cwegvn-thumb-539304323?$252_252_PNG$',
    name: 'Ốp lưng Standing Grip Galaxy S25 Ultra',
    priceBase: 890000,
    features: ['Dây đai chắc chắn', 'Đứng máy xem phim', 'Bảo vệ 4 góc máy'],
    storages: [
      { id: 's25-ultra', label: 'Cho Galaxy S25 Ultra', price: 890000 },
      { id: 's25plus', label: 'Cho Galaxy S25+', price: 790000 },
      { id: 's25', label: 'Cho Galaxy S25', price: 690000 },
    ],
    colors: [
      { id: 'white', name: 'Trắng', hex: '#f5f5f5', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/ef-ms928cwegvn/gallery/vn-galaxy-s24-ultra-standing-grip-case-ef-ms928-ef-ms928cwegvn-thumb-539304323?$252_252_PNG$'] },
      { id: 'navy', name: 'Xanh', hex: '#2b4a7a', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/ef-ms928cwegvn/gallery/vn-galaxy-s24-ultra-standing-grip-case-ef-ms928-ef-ms928cwegvn-thumb-539304323?$252_252_PNG$'] },
    ],
    stock: 60,
    status: 'Dang ban',
    sku: 'EF-MS928CWEG',
    releaseDate: '2025-01-22',
    boxContents: ['Ốp lưng', 'Hướng dẫn lắp đặt'],
    disclaimer: '',
  },
];

export const GENERATED_ACCESSORIES_MAP = GENERATED_ACCESSORIES.reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {});
