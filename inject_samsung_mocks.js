const fs = require('fs');
const path = require('path');

const catalogPath = path.join(__dirname, 'src', 'data', 'PhoneBrandCatalog.js');
let content = fs.readFileSync(catalogPath, 'utf8');

const samsungMocks = `
  {
    id: 'samsung-galaxy-s24-ultra',
    brand: 'samsung',
    series: 'Galaxy S',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: 'https://images.samsung.com/is/image/samsung/p6pim/vn/2401/gallery/vn-galaxy-s24-s928-sm-s928bzkcxxv-thumb-539573326?$252_252_PNG$',
    name: 'Galaxy S24 Ultra',
    priceBase: 33990000,
    features: ['Khung viền Titanium', 'Snapdragon 8 Gen 3 for Galaxy', 'Bút S Pen xịn sò'],
    storages: [
      { id: '256gb', label: '256 GB', price: 33990000 },
      { id: '512gb', label: '512 GB', price: 37990000 },
      { id: '1tb', label: '1 TB', price: 44990000 },
    ],
    colors: [
      { id: 'titan-gray', name: 'Xám Titan', hex: '#636261', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/2401/gallery/vn-galaxy-s24-s928-sm-s928bzkcxxv-thumb-539573326?$252_252_PNG$'] },
      { id: 'titan-black', name: 'Đen Titan', hex: '#2e2c2f', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/sm-s928bzkqxxv/gallery/vn-galaxy-s24-s928-sm-s928bzkqxxv-thumb-539462529?$252_252_PNG$'] },
    ],
    stock: 50,
    status: 'Dang ban',
    sku: 'SS-S24U-256',
    releaseDate: '2024-01-31',
    boxContents: ['Điện thoại', 'Cáp sạc Type-C', 'Cây lấy SIM S Pen'],
    disclaimer: 'Không đi kèm củ sạc.',
  },
  {
    id: 'samsung-galaxy-z-fold6',
    brand: 'samsung',
    series: 'Galaxy Z',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f946bzkgxxv/gallery/vn-galaxy-z-fold5-f946-sm-f946bzkgxxv-thumb-537482811?$252_252_PNG$',
    name: 'Galaxy Z Fold5',
    priceBase: 40990000,
    features: ['Màn hình gập lớn', 'Bản lề Flex siêu khít', 'Công năng đa nhiệm'],
    storages: [
      { id: '256gb', label: '256 GB', price: 40990000 },
      { id: '512gb', label: '512 GB', price: 44990000 },
    ],
    colors: [
      { id: 'phantom-black', name: 'Đen Phantom', hex: '#2b2a2e', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f946bzkgxxv/gallery/vn-galaxy-z-fold5-f946-sm-f946bzkgxxv-thumb-537482811?$252_252_PNG$'] },
    ],
    stock: 25,
    status: 'Dang ban',
    sku: 'SS-ZF5-256',
    releaseDate: '2023-08-11',
    boxContents: ['Điện thoại', 'Cáp TYPE-C'],
    disclaimer: '',
  },
  {
    id: 'samsung-galaxy-a55',
    brand: 'samsung',
    series: 'Galaxy A',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-a556elbcxxv/gallery/vn-galaxy-a55-5g-sm-a556-sm-a556elbcxxv-thumb-540251760?$252_252_PNG$',
    name: 'Galaxy A55 5G',
    priceBase: 9990000,
    features: ['Lưng kính cong mượt', 'Exynos 1480 mượt mà', 'Camera OIS 50MP'],
    storages: [
      { id: '128gb', label: '128 GB', price: 9990000 },
      { id: '256gb', label: '256 GB', price: 10990000 },
    ],
    colors: [
      { id: 'iceblue', name: 'Xanh Iceblue', hex: '#bac5d3', images: ['https://images.samsung.com/is/image/samsung/p6pim/vn/sm-a556elbcxxv/gallery/vn-galaxy-a55-5g-sm-a556-sm-a556elbcxxv-thumb-540251760?$252_252_PNG$'] },
    ],
    stock: 120,
    status: 'Dang ban',
    sku: 'SS-A55-128',
    releaseDate: '2024-03-15',
    boxContents: ['Điện thoại', 'Cáp kết nối'],
    disclaimer: '',
  },
`;

if (!content.includes('samsung-galaxy-s24-ultra')) {
  content = content.replace('export const GENERATED_BRAND_PHONES = [', 'export const GENERATED_BRAND_PHONES = [\n' + samsungMocks);
  fs.writeFileSync(catalogPath, content, 'utf8');
  console.log('Successfully injected Samsung mock data!');
} else {
  console.log('Samsung mock data already exists!');
}
