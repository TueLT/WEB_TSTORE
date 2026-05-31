const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'Server', 'database', 'products.json');

try {
  let products = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

  const newAccessories = [
    {
      "id": "acc-charger-65w",
      "name": "Củ sạc siêu nhanh 65W Trio",
      "category": "Phụ kiện",
      "series": "Sạc",
      "brand": "Samsung",
      "priceBase": 1490000,
      "imageUrl": "https://images.samsung.com/is/image/samsung/p6pim/vn/ep-t6530nbegww/gallery/vn-power-adapter-trio-65w-ep-t6530-ep-t6530nbegww-thumb-530932585?$252_252_PNG$",
      "features": ["Sạc 3 thiết bị cùng lúc", "Công suất tối đa 65W", "Cổng Type-C và Type-A"],
      "stock": 120
    },
    {
      "id": "acc-charger-45w",
      "name": "Củ sạc nhanh 45W kèm cáp",
      "category": "Phụ kiện",
      "series": "Sạc",
      "brand": "Samsung",
      "priceBase": 990000,
      "imageUrl": "https://images.samsung.com/is/image/samsung/p6pim/vn/ep-t4510xbegww/gallery/vn-45w-power-adapter-ep-t4510-ep-t4510xbegww-thumb-530933333?$252_252_PNG$",
      "features": ["Kèm cáp 5A dài 1.8m", "An toàn chống sạc quá dòng"],
      "stock": 200
    },
    {
      "id": "acc-buds-2-pro",
      "name": "Tai nghe Galaxy Buds2 Pro",
      "category": "Phụ kiện",
      "series": "Tai nghe",
      "brand": "Samsung",
      "priceBase": 3990000,
      "imageUrl": "https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r510nzaaxxv/gallery/vn-galaxy-buds2-pro-r510-sm-r510nzaaxxv-thumb-533190886?$252_252_PNG$",
      "features": ["Chống ồn ANC đỉnh cao", "Âm thanh Hi-Fi 24bit", "Kháng nước IPX7"],
      "stock": 45
    },
    {
      "id": "acc-buds-fe",
      "name": "Tai nghe Galaxy Buds FE",
      "category": "Phụ kiện",
      "series": "Tai nghe",
      "brand": "Samsung",
      "priceBase": 1990000,
      "imageUrl": "https://images.samsung.com/is/image/samsung/p6pim/vn/sm-r400nzawxxv/gallery/vn-galaxy-buds-fe-r400-sm-r400nzawxxv-thumb-538356976?$252_252_PNG$",
      "features": ["Thiết kế tiện dụng", "Chống ồn thông minh", "Pin 30 giờ"],
      "stock": 88
    },
    {
      "id": "acc-cable-type-c",
      "name": "Cáp Type-C to Type-C 5A cao cấp",
      "category": "Phụ kiện",
      "series": "Dây sạc",
      "brand": "Samsung",
      "priceBase": 290000,
      "imageUrl": "https://images.samsung.com/is/image/samsung/p6pim/vn/ep-dx510jbegww/gallery/vn-usb-c-to-usb-c-cable-5a-ep-dx510-ep-dx510jbegww-thumb-543014777?$252_252_PNG$",
      "features": ["Hỗ trợ dòng 5A 100W", "Độ dài 1.8m siêu bền", "Sạc và đồng bộ tốc độ cao"],
      "stock": 500
    },
    {
      "id": "acc-powerbank-10000",
      "name": "Pin dự phòng 10.000mAh 25W",
      "category": "Phụ kiện",
      "series": "Pin dự phòng",
      "brand": "Samsung",
      "priceBase": 990000,
      "imageUrl": "https://images.samsung.com/is/image/samsung/p6pim/vn/eb-p3400xuegww/gallery/vn-10-000-mah-battery-pack-eb-p3400xuegww-thumb-534720973?$252_252_PNG$",
      "features": ["Vỏ thân thiện môi trường", "Sạc siêu nhanh 25W", "Hai cổng kép"],
      "stock": 150
    },
    {
      "id": "acc-powerbank-20000",
      "name": "Pin dự phòng 20.000mAh 25W",
      "category": "Phụ kiện",
      "series": "Pin dự phòng",
      "brand": "Samsung",
      "priceBase": 1490000,
      "imageUrl": "https://images.samsung.com/is/image/samsung/p6pim/vn/eb-p5300xjegww/gallery/vn-25w-portable-battery-eb-p5300-eb-p5300xjegww-thumb-542847547?$252_252_PNG$",
      "features": ["Dung lượng siêu lớn", "Sạc ba đầu cùng lúc", "Sạc nhanh an toàn"],
      "stock": 0
    },
    {
      "id": "acc-case-s24-grip",
      "name": "Ốp lưng silicone S24 Ultra có đứng",
      "category": "Phụ kiện",
      "series": "Ốp lưng",
      "brand": "Samsung",
      "priceBase": 890000,
      "imageUrl": "https://images.samsung.com/is/image/samsung/p6pim/vn/ef-ms928cwegvn/gallery/vn-galaxy-s24-ultra-standing-grip-case-ef-ms928-ef-ms928cwegvn-thumb-539304323?$252_252_PNG$",
      "features": ["Dây đai chắc chắn", "Đứng máy xem phim tiện lợi"],
      "stock": 60
    }
  ];

  // Also add some apple accessories
  const appleAccessories = [
    {
      "id": "acc-apple-charger-20w",
      "name": "Củ sạc Apple USB-C 20W",
      "category": "Phụ kiện",
      "series": "Sạc",
      "brand": "Apple",
      "priceBase": 550000,
      "imageUrl": "https://placehold.co/300x300/e9edf5/1a2238?text=Apple+20W",
      "features": ["Sạc nhanh chuẩn Power Delivery"],
      "stock": 300
    },
    {
      "id": "acc-airpods-pro-2",
      "name": "Tai nghe AirPods Pro Gen 2",
      "category": "Phụ kiện",
      "series": "Tai nghe",
      "brand": "Apple",
      "priceBase": 5990000,
      "imageUrl": "https://placehold.co/300x300/e9edf5/1a2238?text=AirPods+Pro+2",
      "features": ["Chống ồn thông minh", "Spatial Audio", "Cổng sạc Type-C"],
      "stock": 100
    }
  ];

  let added = 0;
  for (const acc of [...newAccessories, ...appleAccessories]) {
    if (!products.find(p => p.id === acc.id)) {
      products.unshift(acc);
      added++;
    }
  }

  fs.writeFileSync(dbPath, JSON.stringify(products, null, 2), 'utf8');
  console.log('Successfully added ' + added + ' accessories to products.json');

} catch (err) {
  console.error(err);
}
