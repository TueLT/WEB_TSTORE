const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'ten-thu-muc-cua-ban', 'src', 'pages', 'AccessoryProductDetailPage.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Rename Component
content = content.replace(/export default function BrandPhoneProductDetailPage/g, 'export default function AccessoryProductDetailPage');
content = content.replace(/import \{[\s\S]*?\} from '\.\.\/data\/PhoneBrandCatalog';/g, "import { getProducts } from '../services/api';");

// 2. We need to replace the entire start of the component to fetch real products instead of mock array.
// Locate where `const { brandSlug, productId } = useParams();` starts.
const componentStartRegex = /const { brandSlug, productId } = useParams\(\);[\s\S]*?const \[selectedImage, setSelectedImage\] = useState\(\n\s*product\?.images\?\.\[0\] \|\| product\?.imageUrl\n\s*\);/;

const newComponentStart = `
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [activeTab, setActiveTab] = useState('features');
  const [qty, setQty] = useState(1);
  const { isAuthenticated } = useAuthStore();
  const addToCart = useCartStore((state) => state.addToCart);
  
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setLoading(true);
    getProducts()
      .then(res => {
        const found = res.find(p => p.id === productId);
        if (found) setProduct(found);
        else setError('Không tìm thấy phụ kiện.');
      })
      .catch(() => setError('Lỗi tải dữ liệu phụ kiện.'))
      .finally(() => setLoading(false));
  }, [productId]);

  const [selectedStorage, setSelectedStorage] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    if (product) {
      if (product.colors && product.colors.length > 0) setSelectedColor(product.colors[0]);
      if (product.storages && product.storages.length > 0) setSelectedStorage(product.storages[0]);
      setSelectedImage(product.imageUrl);
    }
  }, [product]);

  if (loading) return <div className="state-card" style={{margin:'200px auto', padding:'100px'}}>Đang tải dữ liệu phụ kiện...</div>;
  if (error || !product) return <div className="state-card state-card--error" style={{margin:'200px auto', padding:'100px'}}>Lỗi: Không tìm thấy sản phẩm phụ kiện này!</div>;
`;

content = content.replace(componentStartRegex, newComponentStart);

// 3. Fix the price references since `priceBase` inside `products.json` is integer.
content = content.replace(/priceBase = product\.priceBase/g, 'priceBase = product.priceBase || 0');

// 4. Change "BRAND_SPEC_PRESETS" to generalized text.
content = content.replace(/const BRAND_SPEC_PRESETS = \{[\s\S]*?\};/, '');
content = content.replace(/const specs = BRAND_SPEC_PRESETS\[brandSlug\] \|\| BRAND_SPEC_PRESETS\.samsung;/g, 
  "const specs = { chipset: 'Công nghệ thông minh', display: 'Chất liệu cao cấp', battery: 'Độ bền tiêu chuẩn', camera: 'Tương thích mọi thiết bị' };");

// 5. Update UI text mentions of "Điện thoại" to "Phụ kiện"
content = content.replaceAll('Điện thoại', 'Phụ kiện');
content = content.replaceAll('điện thoại', 'phụ kiện');

fs.writeFileSync(filePath, content, 'utf8');
console.log('AccessoryProductDetailPage refactored successfully.');
