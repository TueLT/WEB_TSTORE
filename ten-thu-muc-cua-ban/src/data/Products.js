// File: src/data/Products.js

export const productsDB = {
  // 📍 ĐỔI KEY Ở ĐÂY: Từ "galaxy-z-fold7" thành "z-fold7" theo đúng chuẩn của bác
  "z-fold7": {
    name: "Galaxy Z Fold7",
    priceBase: 46990000,
    features: ["Siêu Mỏng", "Camera Ultra 200 MP", "Galaxy AI"],
    storages: [
      { id: "256", label: "256 GB | 12 GB", price: 46990000 },
      { id: "512", label: "512 GB | 12 GB", price: 50990000 },
      { id: "1tb", label: "1 TB | 16 GB", price: 58990000 },
    ],
    colors: [
      {
        id: "navy", name: "Xanh Navy", hex: "#27364b",
        images: [
          "https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f946bzbbxxv/gallery/vn-galaxy-z-fold5-f946-sm-f946bzbbxxv-thumb-537409247",
          "https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f946bzbbxxv/gallery/vn-galaxy-z-fold5-f946-sm-f946bzbbxxv-537409244",
        ]
      },
      {
        id: "black", name: "Đen Phantom", hex: "#242424",
        images: [
          "https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f946bzkbxxv/gallery/vn-galaxy-z-fold5-f946-sm-f946bzkbxxv-thumb-537409268",
        ]
      }
    ]
  },

  "z-flip6": {
    name: "Galaxy Z Flip6",
    sku: "SM-F731BLZAXXV",
    disclaimer: "Galaxy Z Flip6 không bao gồm củ sạc.",
    priceBase: 25990000,
    features: ["Thiết kế gập nhỏ gọn", "FlexCam", "Galaxy AI"],
    storages: [
      { id: "256gb", label: "256 GB | 12 GB RAM", price: 25990000 },
      { id: "512gb", label: "512 GB | 12 GB RAM", price: 27990000 }
    ],
    colors: [
      {
        id: "blue", name: "Xanh Mint", hex: "#a8d8c0",
        images: [
          "https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f731blzaxxv/gallery/vn-galaxy-z-flip5-f731-sm-f731blzaxxv-537433604"
        ]
      },
      {
        id: "yellow", name: "Vàng Lemon", hex: "#f5e56b",
        images: [
          "https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f731byeaxxv/gallery/vn-galaxy-z-flip5-f731-sm-f731byeaxxv-thumb-537433614"
        ]
      }
    ]
  },

  // 📍 ĐỔI KEY: Từ "galaxy-s24-ultra" thành "s24-ultra"
  "s24-ultra": {
    name: "Galaxy S24 Ultra",
    priceBase: 33990000,
    features: ["Khung Titan", "Bút S Pen", "Màn hình phẳng"],
    // ... (Giữ nguyên ruột bên trong)
  }
};