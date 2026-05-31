export const PHONE_BRANDS = [
  {
    slug: 'samsung',
    name: 'Samsung',
    highlight: 'Galaxy S / Z / A',
    imageUrl: 'images/catalog/Samsung s25 ultra.jpg',
  },
  {
    slug: 'apple',
    name: 'Apple',
    highlight: 'iPhone 16 Series',
    imageUrl: 'https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16-pro-max.jpg',
  },
  {
    slug: 'xiaomi',
    name: 'Xiaomi',
    highlight: 'Xiaomi 15 / Redmi',
    imageUrl: 'images/catalog/xiaomi-15-ultra.webp',
  },
  {
    slug: 'oppo',
    name: 'OPPO',
    highlight: 'Find X / Reno',
    imageUrl: 'https://fdn2.gsmarena.com/vv/bigpic/oppo-find-x8-ultra.jpg',
  },
  {
    slug: 'vivo',
    name: 'vivo',
    highlight: 'X200 / V40',
    imageUrl: 'https://fdn2.gsmarena.com/vv/bigpic/vivo-x200-pro-mini.jpg',
  },
  {
    slug: 'realme',
    name: 'realme',
    highlight: 'GT / Number Series',
    imageUrl: 'https://fdn2.gsmarena.com/vv/bigpic/realme-gt7-pro.jpg',
  },
  {
    slug: 'nothing',
    name: 'Nothing',
    highlight: 'Phone (3a) Series',
    imageUrl: 'https://fdn2.gsmarena.com/vv/bigpic/nothing-phone-3a-pro.jpg',
  },
];

export const GENERATED_BRAND_PHONES = [
  // ===== SAMSUNG GALAXY S SERIES =====
  {
    id: 'samsung-galaxy-s25-ultra',
    brand: 'samsung',
    series: 'Galaxy S',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/Samsung s25 ultra.png",
    name: 'Galaxy S25 Ultra',
    priceBase: 33990000,
    features: ['Snapdragon 8 Elite', 'Bút S Pen thông minh', 'Camera 200MP AI'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 33990000 },
      { id: '512gb', label: '512 GB | 12 GB RAM', price: 37990000 },
      { id: '1tb', label: '1 TB | 12 GB RAM', price: 43990000 },
    ],
    colors: [
        {
          "id": "titan-black",
          "name": "Đen Titan",
          "hex": "#2a2c2d",
          "images": [
            "/images/catalog/đen ss25-ultra.png"
          ]
        },
        {
          "id": "titan-gray",
          "name": "Xám Titan",
          "hex": "#636261",
          "images": [
            "/images/catalog/Samsung s25 ultra.png"
          ]
        },
        {
          "id": "titan-blue",
          "name": "Xanh Titan",
          "hex": "#88a3bc",
          "images": [
            "/images/catalog/xanh galaxy-s25-ultra.png"
          ]
        }
      ],
    stock: 40,
    status: 'Dang ban',
    sku: 'SS-S25U-256',
    releaseDate: '2025-01-22',
    boxContents: ['Điện thoại', 'Cáp USB-C', 'Bút S Pen', 'Cây lấy SIM'],
    disclaimer: 'Không đi kèm củ sạc.',
  },
  {
    id: 'samsung-galaxy-s25-plus',
    brand: 'samsung',
    series: 'Galaxy S',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/đen ss25.png",
    name: 'Galaxy S25+',
    priceBase: 26990000,
    features: ['Snapdragon 8 Elite', 'Màn hình 6.7" Dynamic AMOLED', 'Sạc 45W siêu nhanh'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 26990000 },
      { id: '512gb', label: '512 GB | 12 GB RAM', price: 30990000 },
    ],
    colors: [
        {
          "id": "black",
          "name": "Đen Băng",
          "hex": "#1a1b1f",
          "images": [
            "/images/catalog/đen ss25.png"
          ]
        },
        {
          "id": "silver",
          "name": "Bạc Moonstone",
          "hex": "#d0d0d0",
          "images": [
            "/images/catalog/white ss25+.png"
          ]
        }
      ],
    stock: 60,
    status: 'Dang ban',
    sku: 'SS-S25P-256',
    releaseDate: '2025-01-22',
    boxContents: ['Điện thoại', 'Cáp USB-C'],
    disclaimer: 'Không đi kèm củ sạc.',
  },
  {
    id: 'samsung-galaxy-s25',
    brand: 'samsung',
    series: 'Galaxy S',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/s25 navy.png",
    name: 'Galaxy S25',
    priceBase: 22490000,
    features: ['Snapdragon 8 Elite', 'Camera ProVisual Engine', 'AI Galaxy AI'],
    storages: [
      { id: '128gb', label: '128 GB | 12 GB RAM', price: 22490000 },
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 24490000 },
    ],
    colors: [
        {
          "id": "navy",
          "name": "Xanh Navy",
          "hex": "#2b3e55",
          "images": [
            "/images/catalog/s25 navy.png"
          ]
        },
        {
          "id": "pink-gold",
          "name": "Vàng Hồng",
          "hex": "#d4a8a0",
          "images": [
            "/images/catalog/s25 pink.png"
          ]
        }
      ],
    stock: 85,
    status: 'Dang ban',
    sku: 'SS-S25-128',
    releaseDate: '2025-01-22',
    boxContents: ['Điện thoại', 'Cáp USB-C'],
    disclaimer: 'Không đi kèm củ sạc.',
  },
  // ===== SAMSUNG GALAXY A SERIES =====
  {
    id: 'samsung-galaxy-a56',
    brand: 'samsung',
    series: 'Galaxy A',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/a56 5g xanh.png",
    name: 'Galaxy A56 5G',
    priceBase: 11990000,
    features: ['Exynos 1580', 'Camera 50MP OIS', 'Pin 5000mAh dùng cả ngày'],
    storages: [
      { id: '128gb', label: '128 GB | 8 GB RAM', price: 11990000 },
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 13490000 },
    ],
    colors: [
        {
          "id": "iceblue",
          "name": "Xanh Nhạt",
          "hex": "#bac5d3",
          "images": [
            "/images/catalog/a56 5g xanh.png"
          ]
        },
        {
          "id": "black",
          "name": "Đen Onyx",
          "hex": "#1e1e22",
          "images": [
            "/images/catalog/a56 5g đen.png"
          ]
        }
      ],
    stock: 120,
    status: 'Dang ban',
    sku: 'SS-A56-128',
    releaseDate: '2025-03-01',
    boxContents: ['Điện thoại', 'Cáp USB-C', 'Củ sạc 25W'],
    disclaimer: '',
  },
  {
    id: 'samsung-galaxy-a36',
    brand: 'samsung',
    series: 'Galaxy A',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/a36 1.png",
    name: 'Galaxy A36 5G',
    priceBase: 8990000,
    features: ['Snapdragon 6 Gen 3', 'Super AMOLED 120Hz', 'Camera 50MP'],
    storages: [
      { id: '128gb', label: '128 GB | 6 GB RAM', price: 8990000 },
      { id: '256gb', label: '256 GB | 8 GB RAM', price: 9990000 },
    ],
    colors: [
        {
          "id": "lavender",
          "name": "Lavender",
          "hex": "#a89fc8",
          "images": [
            "/images/catalog/a36 1.png"
          ]
        },
        {
          "id": "navy",
          "name": "Xanh Navy",
          "hex": "#3a4a5f",
          "images": [
            "/images/catalog/a36 2.png"
          ]
        }
      ],
    stock: 200,
    status: 'Dang ban',
    sku: 'SS-A36-128',
    releaseDate: '2025-02-01',
    boxContents: ['Điện thoại', 'Cáp USB-C', 'Củ sạc 25W'],
    disclaimer: '',
  },

  {
    id: 'apple-iphone-16-pro-max',
    brand: 'apple',
    series: 'iPhone 16',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/apple-iphone-16-pro-max.jpg",
    name: 'iPhone 16 Pro Max',
    priceBase: 34990000,
    features: ['Apple A18 Pro', 'Camera tele 5x', 'Khung Titanium'],
    storages: [
      { id: '256gb', label: '256 GB', price: 34990000 },
      { id: '512gb', label: '512 GB', price: 40990000 },
      { id: '1tb', label: '1 TB', price: 46990000 },
    ],
    colors: [
        {
          "id": "black",
          "name": "Black Titanium",
          "hex": "#2c2d32",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16-pro-max.jpg"
          ]
        },
        {
          "id": "white",
          "name": "White Titanium",
          "hex": "#d9d9d9",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16-pro-max.jpg"
          ]
        }
      ],
    stock: 24,
    status: 'Dang ban',
    sku: 'APPLE-IP16PM-256',
    releaseDate: '2026-09-20',
    boxContents: ['Dien thoai', 'Cap USB-C', 'Tai lieu huong dan'],
    disclaimer: 'Khong kem cu sac.',
  },
  {
    id: 'apple-iphone-16-pro',
    brand: 'apple',
    series: 'iPhone 16',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16-pro.jpg",
    name: 'iPhone 16 Pro',
    priceBase: 29990000,
    features: ['Apple A18 Pro', 'ProMotion 120Hz', 'Titanium'],
    storages: [
      { id: '128gb', label: '128 GB', price: 29990000 },
      { id: '256gb', label: '256 GB', price: 32990000 },
      { id: '512gb', label: '512 GB', price: 38990000 },
    ],
    colors: [
        {
          "id": "desert",
          "name": "Desert Titanium",
          "hex": "#a78f73",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16-pro.jpg"
          ]
        },
        {
          "id": "natural",
          "name": "Natural Titanium",
          "hex": "#b9b3aa",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16-pro.jpg"
          ]
        }
      ],
    stock: 32,
    status: 'Dang ban',
    sku: 'APPLE-IP16P-128',
    releaseDate: '2026-09-20',
    boxContents: ['Dien thoai', 'Cap USB-C', 'Tai lieu huong dan'],
    disclaimer: 'Khong kem cu sac.',
  },
  {
    id: 'apple-iphone-16-plus',
    brand: 'apple',
    series: 'iPhone 16',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16-plus.jpg",
    name: 'iPhone 16 Plus',
    priceBase: 24990000,
    features: ['Apple A18', 'Pin lon', 'Camera 48MP'],
    storages: [
      { id: '128gb', label: '128 GB', price: 24990000 },
      { id: '256gb', label: '256 GB', price: 27990000 },
    ],
    colors: [
        {
          "id": "blue",
          "name": "Blue",
          "hex": "#91b4d8",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16-plus.jpg"
          ]
        },
        {
          "id": "pink",
          "name": "Pink",
          "hex": "#dfb7c8",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16-plus.jpg"
          ]
        }
      ],
    stock: 17,
    status: 'Dang ban',
    sku: 'APPLE-IP16PLUS-128',
    releaseDate: '2026-09-20',
    boxContents: ['Dien thoai', 'Cap USB-C'],
    disclaimer: 'Khong kem cu sac.',
  },
  {
    id: 'apple-iphone-16',
    brand: 'apple',
    series: 'iPhone 16',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16.jpg",
    name: 'iPhone 16',
    priceBase: 21990000,
    features: ['Apple A18', 'Dynamic Island', 'Camera 48MP'],
    storages: [
      { id: '128gb', label: '128 GB', price: 21990000 },
      { id: '256gb', label: '256 GB', price: 24990000 },
    ],
    colors: [
        {
          "id": "teal",
          "name": "Teal",
          "hex": "#77b8ac",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16.jpg"
          ]
        },
        {
          "id": "black",
          "name": "Black",
          "hex": "#252528",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16.jpg"
          ]
        }
      ],
    stock: 44,
    status: 'Dang ban',
    sku: 'APPLE-IP16-128',
    releaseDate: '2026-09-20',
    boxContents: ['Dien thoai', 'Cap USB-C'],
    disclaimer: 'Khong kem cu sac.',
  },
  {
    id: 'xiaomi-15-ultra',
    brand: 'xiaomi',
    series: 'Xiaomi 15',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/xiaomi 15 ultra.png",
    name: 'Xiaomi 15 Ultra',
    priceBase: 29990000,
    features: ['Leica Summilux', 'Snapdragon 8 Elite', 'Pin 5400mAh'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 29990000 },
      { id: '512gb', label: '512 GB | 16 GB RAM', price: 33990000 },
    ],
    colors: [
        {
          "id": "black",
          "name": "Black",
          "hex": "#1b1b1f",
          "images": [
            "/images/catalog/xiaomi 15 ultra.png"
          ]
        },
        {
          "id": "silver",
          "name": "Silver Chrome",
          "hex": "#b8bcc7",
          "images": [
            "/images/catalog/xiaomi 15 ultra white.png"
          ]
        }
      ],
    stock: 14,
    status: 'Sap het',
    sku: 'XIAOMI15U-256',
    releaseDate: '2026-03-05',
    boxContents: ['Dien thoai', 'Cap USB-C', 'Op lung'],
    disclaimer: '',
  },
  {
    id: 'xiaomi-15-pro',
    brand: 'xiaomi',
    series: 'Xiaomi 15',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/xiaomi-15.jpg",
    name: 'Xiaomi 15 Pro',
    priceBase: 23990000,
    features: ['Snapdragon 8 Elite', 'MHT 2K display', 'HyperOS'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 23990000 },
      { id: '512gb', label: '512 GB | 16 GB RAM', price: 27990000 },
    ],
    colors: [
        {
          "id": "gray",
          "name": "Space Gray",
          "hex": "#727580",
          "images": [
            "/images/catalog/xiaomi-15.jpg"
          ]
        },
        {
          "id": "green",
          "name": "Pine Green",
          "hex": "#56706a",
          "images": [
            "/images/catalog/xiaomi-15.jpg"
          ]
        }
      ],
    stock: 22,
    status: 'Dang ban',
    sku: 'XIAOMI15P-256',
    releaseDate: '2026-03-05',
    boxContents: ['Dien thoai', 'Cap USB-C', 'Op lung'],
    disclaimer: '',
  },
  {
    id: 'xiaomi-redmi-note-14-pro-plus',
    brand: 'xiaomi',
    series: 'Redmi Note 14',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/redmi note 14 pro+ purple.png",
    name: 'Redmi Note 14 Pro+',
    priceBase: 10990000,
    features: ['Camera 200MP', 'Sac 120W', 'Man hinh cong 120Hz'],
    storages: [
      { id: '256gb', label: '256 GB | 8 GB RAM', price: 10990000 },
      { id: '512gb', label: '512 GB | 12 GB RAM', price: 12990000 },
    ],
    colors: [
        {
          "id": "midnight",
          "name": "Midnight Black",
          "hex": "#2a2b31",
          "images": [
            "/images/catalog/redmi note 14 pro+ black.png"
          ]
        },
        {
          "id": "lavender",
          "name": "Lavender",
          "hex": "#b7a8d6",
          "images": [
            "/images/catalog/redmi note 14 pro+ purple.png"
          ]
        }
      ],
    stock: 39,
    status: 'Dang ban',
    sku: 'REDMI14PP-256',
    releaseDate: '2026-01-18',
    boxContents: ['Dien thoai', 'Cap USB-C', 'Op lung'],
    disclaimer: '',
  },
  {
    id: 'xiaomi-poco-f7-pro',
    brand: 'xiaomi',
    series: 'POCO F7',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/xiaomi-poco-f7-pro.jpg",
    name: 'POCO F7 Pro',
    priceBase: 11990000,
    features: ['Snapdragon 8s Gen 4', 'Man hinh 144Hz', 'Sac nhanh 90W'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 11990000 },
      { id: '512gb', label: '512 GB | 12 GB RAM', price: 13990000 },
    ],
    colors: [
        {
          "id": "black",
          "name": "Black",
          "hex": "#1a1a1f",
          "images": [
            "/images/catalog/xiaomi-poco-f7-pro.jpg"
          ]
        },
        {
          "id": "yellow",
          "name": "Yellow",
          "hex": "#e8c548",
          "images": [
            "/images/catalog/xiaomi-poco-f7-pro.jpg"
          ]
        }
      ],
    stock: 28,
    status: 'Dang ban',
    sku: 'POCOF7P-256',
    releaseDate: '2026-02-27',
    boxContents: ['Dien thoai', 'Cap USB-C', 'Op lung'],
    disclaimer: '',
  },
  {
    id: 'oppo-find-x8-ultra',
    brand: 'oppo',
    series: 'Find X8',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/oppo-find-x8-ultra.jpg",
    name: 'OPPO Find X8 Ultra',
    priceBase: 27990000,
    features: ['Hasselblad portrait', 'Snapdragon 8 Elite', 'Pin 5500mAh'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 27990000 },
      { id: '512gb', label: '512 GB | 16 GB RAM', price: 31990000 },
    ],
    colors: [
        {
          "id": "black",
          "name": "Space Black",
          "hex": "#17191d",
          "images": [
            "/images/catalog/oppo-find-x8-ultra.jpg"
          ]
        },
        {
          "id": "silver",
          "name": "Moon Silver",
          "hex": "#b5bbc4",
          "images": [
            "/images/catalog/oppo-find-x8-ultra.jpg"
          ]
        }
      ],
    stock: 15,
    status: 'Dang ban',
    sku: 'OPPOX8U-256',
    releaseDate: '2026-04-02',
    boxContents: ['Dien thoai', 'Cap USB-C', 'Op silicon'],
    disclaimer: '',
  },
  {
    id: 'oppo-find-x8-pro',
    brand: 'oppo',
    series: 'Find X8',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/oppo-find-x8-pro.jpg",
    name: 'OPPO Find X8 Pro',
    priceBase: 23990000,
    features: ['Tele periscope', 'Pin 5400mAh', 'ColorOS AI'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 23990000 },
      { id: '512gb', label: '512 GB | 12 GB RAM', price: 26990000 },
    ],
    colors: [
        {
          "id": "blue",
          "name": "Ocean Blue",
          "hex": "#607f9f",
          "images": [
            "/images/catalog/oppo-find-x8-pro.jpg"
          ]
        },
        {
          "id": "gray",
          "name": "Gray",
          "hex": "#777f88",
          "images": [
            "/images/catalog/oppo-find-x8-pro.jpg"
          ]
        }
      ],
    stock: 21,
    status: 'Dang ban',
    sku: 'OPPOX8P-256',
    releaseDate: '2026-04-02',
    boxContents: ['Dien thoai', 'Cap USB-C'],
    disclaimer: '',
  },
  {
    id: 'oppo-reno13-pro',
    brand: 'oppo',
    series: 'Reno13',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/reno13 pro pink.png",
    name: 'OPPO Reno13 Pro',
    priceBase: 14990000,
    features: ['Portrait AI', 'Man hinh cong 120Hz', 'Sac nhanh 80W'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 14990000 },
      { id: '512gb', label: '512 GB | 12 GB RAM', price: 16990000 },
    ],
    colors: [
        {
          "id": "purple",
          "name": "Aurora Purple",
          "hex": "#ab9ac7",
          "images": [
            "/images/catalog/reno13 pro pink.png"
          ]
        },
        {
          "id": "black",
          "name": "Graphite Black",
          "hex": "#2b2f36",
          "images": [
            "/images/catalog/reno13 pro black.png"
          ]
        }
      ],
    stock: 26,
    status: 'Dang ban',
    sku: 'OPPORENO13P-256',
    releaseDate: '2026-01-12',
    boxContents: ['Dien thoai', 'Cap USB-C', 'Op lung'],
    disclaimer: '',
  },
  {
    id: 'oppo-a5-pro',
    brand: 'oppo',
    series: 'OPPO A',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/oppo a5 pro green.png",
    name: 'OPPO A5 Pro',
    priceBase: 6990000,
    features: ['Pin 6000mAh', 'Do ben quan su', 'Man hinh 120Hz'],
    storages: [
      { id: '128gb', label: '128 GB | 8 GB RAM', price: 6990000 },
      { id: '256gb', label: '256 GB | 8 GB RAM', price: 7890000 },
    ],
    colors: [
        {
          "id": "olive",
          "name": "Olive Green",
          "hex": "#77816d",
          "images": [
            "/images/catalog/oppo a5 pro green.png"
          ]
        },
        {
          "id": "black",
          "name": "Rock Black",
          "hex": "#2a2d31",
          "images": [
            "/images/catalog/oppo a5 pro black.png"
          ]
        }
      ],
    stock: 61,
    status: 'Dang ban',
    sku: 'OPPOA5P-128',
    releaseDate: '2025-12-10',
    boxContents: ['Dien thoai', 'Cap USB-C'],
    disclaimer: '',
  },
  {
    id: 'vivo-x200-pro',
    brand: 'vivo',
    series: 'X200',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "https://fdn2.gsmarena.com/vv/bigpic/vivo-x200-pro-mini.jpg",
    name: 'vivo X200 Pro',
    priceBase: 24990000,
    features: ['ZEISS optics', 'Dimensity 9400', 'Pin 5400mAh'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 24990000 },
      { id: '512gb', label: '512 GB | 16 GB RAM', price: 28990000 },
    ],
    colors: [
        {
          "id": "titanium",
          "name": "Titanium Gray",
          "hex": "#878b93",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/vivo-x200-pro-mini.jpg"
          ]
        },
        {
          "id": "blue",
          "name": "Ocean Blue",
          "hex": "#6481a2",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/vivo-x200-pro-mini.jpg"
          ]
        }
      ],
    stock: 19,
    status: 'Dang ban',
    sku: 'VIVOX200P-256',
    releaseDate: '2026-02-15',
    boxContents: ['Dien thoai', 'Cap USB-C', 'Op lung'],
    disclaimer: '',
  },
  {
    id: 'vivo-x200',
    brand: 'vivo',
    series: 'X200',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "https://fdn2.gsmarena.com/vv/bigpic/vivo-x200.jpg",
    name: 'vivo X200',
    priceBase: 19990000,
    features: ['ZEISS camera', 'AMOLED 120Hz', 'AI imaging'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 19990000 },
      { id: '512gb', label: '512 GB | 12 GB RAM', price: 22990000 },
    ],
    colors: [
        {
          "id": "black",
          "name": "Cosmos Black",
          "hex": "#232730",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/vivo-x200.jpg"
          ]
        },
        {
          "id": "gold",
          "name": "Sun Gold",
          "hex": "#c3a97a",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/vivo-x200.jpg"
          ]
        }
      ],
    stock: 28,
    status: 'Dang ban',
    sku: 'VIVOX200-256',
    releaseDate: '2026-02-15',
    boxContents: ['Dien thoai', 'Cap USB-C'],
    disclaimer: '',
  },
  {
    id: 'vivo-v40-pro',
    brand: 'vivo',
    series: 'V40',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "https://fdn2.gsmarena.com/vv/bigpic/vivo-v40-pro.jpg",
    name: 'vivo V40 Pro',
    priceBase: 13990000,
    features: ['Chan dung ZEISS', 'Thiet ke mong nhe', 'Sac nhanh 80W'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 13990000 },
      { id: '512gb', label: '512 GB | 12 GB RAM', price: 15990000 },
    ],
    colors: [
        {
          "id": "purple",
          "name": "Nebula Purple",
          "hex": "#aa9dcf",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/vivo-v40-pro.jpg"
          ]
        },
        {
          "id": "gray",
          "name": "Moonlight Gray",
          "hex": "#8a8f99",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/vivo-v40-pro.jpg"
          ]
        }
      ],
    stock: 35,
    status: 'Dang ban',
    sku: 'VIVOV40P-256',
    releaseDate: '2025-11-24',
    boxContents: ['Dien thoai', 'Cap USB-C'],
    disclaimer: '',
  },
  {
    id: 'vivo-y39',
    brand: 'vivo',
    series: 'Y Series',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "https://fdn2.gsmarena.com/vv/bigpic/vivo-y39.jpg",
    name: 'vivo Y39',
    priceBase: 6490000,
    features: ['Pin 6000mAh', 'Chip tiet kiem dien', 'Man hinh lon'],
    storages: [
      { id: '128gb', label: '128 GB | 8 GB RAM', price: 6490000 },
      { id: '256gb', label: '256 GB | 8 GB RAM', price: 7390000 },
    ],
    colors: [
        {
          "id": "blue",
          "name": "Sky Blue",
          "hex": "#8cb6d8",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/vivo-y39.jpg"
          ]
        },
        {
          "id": "black",
          "name": "Onyx Black",
          "hex": "#2a2d34",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/vivo-y39.jpg"
          ]
        }
      ],
    stock: 68,
    status: 'Dang ban',
    sku: 'VIVOY39-128',
    releaseDate: '2025-10-03',
    boxContents: ['Dien thoai', 'Cap USB-C'],
    disclaimer: '',
  },
  {
    id: 'realme-gt7-pro',
    brand: 'realme',
    series: 'realme GT 7',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/realme-gt7-pro.jpg",
    name: 'realme GT 7 Pro',
    priceBase: 17990000,
    features: ['Snapdragon 8 Elite', 'Camera AI', 'Pin 6000mAh'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 17990000 },
      { id: '512gb', label: '512 GB | 16 GB RAM', price: 20990000 },
    ],
    colors: [
        {
          "id": "mars-orange",
          "name": "Mars Orange",
          "hex": "#b56b38",
          "images": [
            "/images/catalog/realme-gt7-pro.jpg"
          ]
        },
        {
          "id": "galaxy-gray",
          "name": "Galaxy Gray",
          "hex": "#5a616a",
          "images": [
            "/images/catalog/realme-gt7-pro.jpg"
          ]
        }
      ],
    stock: 18,
    status: 'Dang ban',
    sku: 'REALMEGT7P-256',
    releaseDate: '2026-02-28',
    boxContents: ['Dien thoai', 'Cap USB-C', 'Op lung', 'Sac nhanh 120W'],
    disclaimer: '',
  },
  {
    id: 'realme-gt6',
    brand: 'realme',
    series: 'realme GT 6',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/realme-gt6.jpg",
    name: 'realme GT 6',
    priceBase: 12990000,
    features: ['Snapdragon 8s Gen 3', 'Man hinh 6000 nit', 'Sac nhanh 120W'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 12990000 },
      { id: '512gb', label: '512 GB | 16 GB RAM', price: 14990000 },
    ],
    colors: [
        {
          "id": "silver",
          "name": "Fluid Silver",
          "hex": "#bcc2cf",
          "images": [
            "/images/catalog/realme-gt6.jpg"
          ]
        },
        {
          "id": "green",
          "name": "Razor Green",
          "hex": "#6a8268",
          "images": [
            "/images/catalog/realme-gt6.jpg"
          ]
        }
      ],
    stock: 29,
    status: 'Dang ban',
    sku: 'REALMEGT6-256',
    releaseDate: '2025-11-08',
    boxContents: ['Dien thoai', 'Cap USB-C', 'Sac nhanh 120W'],
    disclaimer: '',
  },
  {
    id: 'realme-14-pro-plus',
    brand: 'realme',
    series: 'realme Number',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/realme 14 pro+ white.png",
    name: 'realme 14 Pro+',
    priceBase: 9990000,
    features: ['Camera Sony OIS', 'Thiet ke doi mau', 'Pin 5500mAh'],
    storages: [
      { id: '128gb', label: '128 GB | 8 GB RAM', price: 9990000 },
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 11490000 },
    ],
    colors: [
        {
          "id": "pearl-white",
          "name": "Pearl White",
          "hex": "#e6e3dc",
          "images": [
            "/images/catalog/realme 14 pro+ white.png"
          ]
        },
        {
          "id": "suede-gray",
          "name": "Suede Gray",
          "hex": "#666f7a",
          "images": [
            "/images/catalog/realme 14 pro+ black.png"
          ]
        }
      ],
    stock: 45,
    status: 'Dang ban',
    sku: 'REALME14PP-128',
    releaseDate: '2026-01-16',
    boxContents: ['Dien thoai', 'Cap USB-C', 'Op lung'],
    disclaimer: '',
  },
  {
    id: 'realme-c75',
    brand: 'realme',
    series: 'realme C',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "/images/catalog/realme-c75.jpg",
    name: 'realme C75',
    priceBase: 4890000,
    features: ['Pin 6000mAh', 'Do ben cao', 'Man hinh 120Hz'],
    storages: [
      { id: '128gb', label: '128 GB | 6 GB RAM', price: 4890000 },
      { id: '256gb', label: '256 GB | 8 GB RAM', price: 5890000 },
    ],
    colors: [
        {
          "id": "lightning-gold",
          "name": "Lightning Gold",
          "hex": "#d8b36b",
          "images": [
            "/images/catalog/realme-c75.jpg"
          ]
        },
        {
          "id": "storm-black",
          "name": "Storm Black",
          "hex": "#2a2f35",
          "images": [
            "/images/catalog/realme-c75.jpg"
          ]
        }
      ],
    stock: 73,
    status: 'Dang ban',
    sku: 'REALMEC75-128',
    releaseDate: '2025-10-02',
    boxContents: ['Dien thoai', 'Cap USB-C'],
    disclaimer: '',
  },
  {
    id: 'nothing-phone-3a-pro',
    brand: 'nothing',
    series: 'Phone (3a)',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "https://fdn2.gsmarena.com/vv/bigpic/nothing-phone-3a-pro.jpg",
    name: 'Nothing Phone (3a) Pro',
    priceBase: 12990000,
    features: ['Glyph Interface', 'Nothing OS', 'Camera tele 3x'],
    storages: [
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 12990000 },
      { id: '512gb', label: '512 GB | 12 GB RAM', price: 14990000 },
    ],
    colors: [
        {
          "id": "black",
          "name": "Black",
          "hex": "#1f2024",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/nothing-phone-3a-pro.jpg"
          ]
        },
        {
          "id": "white",
          "name": "White",
          "hex": "#f2f2f2",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/nothing-phone-3a-pro.jpg"
          ]
        }
      ],
    stock: 27,
    status: 'Dang ban',
    sku: 'NOTHING3AP-256',
    releaseDate: '2026-03-15',
    boxContents: ['Dien thoai', 'Cap USB-C'],
    disclaimer: 'Khong kem cu sac.',
  },
  {
    id: 'nothing-phone-3a',
    brand: 'nothing',
    series: 'Phone (3a)',
    category: 'Dien thoai',
    icon: '📱',
    imageUrl: "https://fdn2.gsmarena.com/vv/bigpic/nothing-phone-3a.jpg",
    name: 'Nothing Phone (3a)',
    priceBase: 10990000,
    features: ['Glyph Interface', 'Display 120Hz', 'Nothing OS'],
    storages: [
      { id: '128gb', label: '128 GB | 8 GB RAM', price: 10990000 },
      { id: '256gb', label: '256 GB | 12 GB RAM', price: 12490000 },
    ],
    colors: [
        {
          "id": "black",
          "name": "Black",
          "hex": "#1d1f26",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/nothing-phone-3a.jpg"
          ]
        },
        {
          "id": "white",
          "name": "White",
          "hex": "#eeeeee",
          "images": [
            "https://fdn2.gsmarena.com/vv/bigpic/nothing-phone-3a.jpg"
          ]
        }
      ],
    stock: 34,
    status: 'Dang ban',
    sku: 'NOTHING3A-128',
    releaseDate: '2026-03-15',
    boxContents: ['Dien thoai', 'Cap USB-C'],
    disclaimer: 'Khong kem cu sac.',
  },
];

export const GENERATED_BRAND_PHONES_MAP = GENERATED_BRAND_PHONES.reduce((accumulator, item) => {
  accumulator[item.id] = item;
  return accumulator;
}, {});
