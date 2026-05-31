import React, { useState, useEffect, useRef } from 'react';
import { galaxyZFeatureMediaDB } from '../data/GalaxyZFeatureMediaDB';

// Nhớ import đúng đường dẫn ảnh trong dự án của bác
import unboxingBgImg from '../image/galaxy-z-fold7-features.jpg';

import handImg from '../image/galaxy-z-fold7-features-formfactor-on.png'

import gridImg1 from '../image/hinh-anh-1.jpg'; // Thay bằng ảnh thật của bác
import gridVid1 from '../video/video-1.webm';    // Thay bằng video thật
import gridImg2 from '../image/hinh-anh-2.jpg';
import gridVid2 from '../video/video-2.webm';

import armorImg1 from '../image/img1.jpg';
import hingeImg2 from '../image/img2.jpg';
import glassImg3 from '../image/img3.jpg';

import sideProfileVideo from '../video/galaxy-z-fold7-features-highlights-design.webm';

import ultraVideo from '../video/galaxy-z-fold7-features-unveiling.webm';
import cameraVid from '../video/z-fold7-cam.webm'; // 📍 Bác đổi tên file video camera vào đây nhé
import nightVid from '../video/vid2.webm'; // 📍 Bác đổi tên file video bóng tối vào đây nhé
import proEditImg from '../image/img4.jpg'; // 📍 Bác đổi tên file ảnh khối Chuẩn Pro vào đây nhé
import selfieGroupImg from '../image/img5.jpg'; // 📍 Bác đổi tên file ảnh Selfie vào đây nhé

// Hàm tính toán giới hạn để độ mờ chỉ chạy từ 0 đến 1
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
const easeInOutCubic = (t) => (t < 0.5
  ? 4 * t * t * t
  : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

const slowThenSnap = (t, snapStart = 0.72, slowWeight = 0.38) => {
  const p = clamp(t, 0, 1);

  if (p <= snapStart) {
    return easeInOutCubic(p / snapStart) * slowWeight;
  }

  const snapProgress = (p - snapStart) / (1 - snapStart);
  return slowWeight + easeOutExpo(snapProgress) * (1 - slowWeight);
};

const SPEC_COLOR_PRESETS = [
  { id: 'navy', name: 'Xanh Navy', filter: 'none' },
  { id: 'metal', name: 'Xám Metal', filter: 'grayscale(0.9) brightness(1.2)' },
  { id: 'jet', name: 'Đen Jet', filter: 'grayscale(1) brightness(0.5)' },
  { id: 'mint', name: 'Xanh Mint', filter: 'hue-rotate(70deg) saturate(0.65) brightness(1.22)' }
];

const TECH_SPECS_GROUPS = [
  {
    title: 'Bộ vi xử lý',
    items: [
      { label: 'Tốc độ CPU', value: '4.47GHz, 3.5GHz' },
      { label: 'Loại CPU', value: '8 nhân' }
    ]
  },
  {
    title: 'Hiển Thị',
    items: [
      { label: 'Kích cỡ (Màn hình chính)', value: '203.1mm (8.0" hình chữ nhật hoàn chỉnh) / 202.4mm (8.0" tính đến các góc bo tròn)' },
      { label: 'Độ phân giải (Màn hình chính)', value: '2184 x 1968 (QXGA+)' },
      { label: 'Công nghệ màn hình (màn hình chính)', value: 'Dynamic AMOLED 2X' },
      { label: 'Độ sâu màu sắc (Màn hình chính)', value: '16M' },
      { label: 'Tần số làm tươi màn hình (Màn hình chính)', value: '120 Hz' },
      { label: 'Kích cỡ (Màn hình phụ)', value: '164.8mm (6.5" hình chữ nhật hoàn chỉnh) / 164.2mm (6.5" tính đến các góc bo tròn)' },
      { label: 'Độ phân giải (Màn hình phụ)', value: '2520 x 1080 (FHD+)' },
      { label: 'Công nghệ màn hình (màn hình phụ)', value: 'Dynamic AMOLED 2X' }
    ]
  },
  {
    title: 'Camera',
    items: [
      { label: 'Camera sau - Độ phân giải (Multiple)', value: '200.0 MP + 12.0 MP + 10.0 MP' },
      { label: 'Camera sau - Khẩu độ (Đa khẩu độ)', value: 'F1.7, F2.2, F2.4' },
      { label: 'Camera chính - Tự động lấy nét', value: 'Có' },
      { label: 'Camera sau - OIS', value: 'Có' },
      { label: 'Camera sau - Zoom', value: 'Zoom quang học 3x, chất lượng Zoom quang học 2x (Kích hoạt bởi cảm biến Adaptive Pixel), Zoom kỹ thuật số lên đến 30x' },
      { label: 'Camera trước - Độ phân giải', value: '10.0 MP' },
      { label: 'Camera trước - Khẩu độ', value: 'F2.2' },
      { label: 'Camera trước - Tự động lấy nét', value: 'Không' },
      { label: 'Cover Camera - Độ phân giải', value: '10.0 MP' },
      { label: 'Cover Camera - Khẩu độ', value: 'F2.2' },
      { label: 'Cover Camera - Tự động lấy nét', value: 'Không' },
      { label: 'Độ Phân Giải Quay Video', value: 'UHD 8K (7680 x 4320)@30fps' }
    ]
  },
  {
    title: 'Lưu trữ/Bộ nhớ đệm',
    items: [
      { label: 'Bộ nhớ đệm (GB)', value: '12' },
      { label: 'Lưu trữ (GB)', value: '256 / 512 / 1TB (theo phiên bản)' },
      { label: 'Có sẵn lưu trữ (GB)', value: '223.6 (bản 256GB)' }
    ]
  },
  {
    title: 'Mạng hỗ trợ',
    items: [
      { label: 'Số lượng SIM', value: 'SIM Kép' },
      { label: 'Kích thước SIM', value: 'SIM Nano (4FF), SIM đã gắn' },
      { label: 'Loại khe Sim', value: 'SIM1 + SIM 2 / SIM1 + eSIM / Dual eSIM' },
      { label: 'Infra', value: '2G GSM, 3G WCDMA, 4G LTE FDD, 4G LTE TDD, 5G Sub6 FDD, 5G Sub6 TDD' },
      { label: '2G GSM', value: 'GSM850, GSM900, DCS1800, PCS1900' },
      { label: '3G UMTS', value: 'B1(2100), B2(1900), B4(AWS), B5(850), B8(900)' },
      { label: '4G FDD LTE', value: 'B1(2100), B2(1900), B3(1800), B4(AWS), B5(850), B7(2600), B8(900), B12(700), B13(700), B17(700), B18(800), B19(800), B20(800), B25(1900), B26(850), B28(700), B66(AWS-3)' },
      { label: '4G TDD LTE', value: 'B38(2600), B39(1900), B40(2300), B41(2500)' },
      { label: '5G FDD Sub6', value: 'N1(2100), N2(1900), N3(1800), N5(850), N7(2600), N8(900), N12(700), N20(800), N25(1900), N26(850), N28(700), N66(AWS-3), N71(600)' },
      { label: '5G TDD Sub6', value: 'N38(2600), N40(2300), N41(2500), N77(3700), N78(3500)' }
    ]
  },
  {
    title: 'Kết Nối',
    items: [
      { label: 'Giao diện USB', value: 'USB Type-C' },
      { label: 'Phiên bản USB', value: 'USB 3.2 Gen 1' },
      { label: 'Công nghệ định vị', value: 'GPS, Glonass, Beidou, Galileo, QZSS' },
      { label: 'Earjack', value: 'USB Type-C' },
      { label: 'Wi-Fi', value: '802.11a/b/g/n/ac/ax/be 2.4GHz+5GHz+6GHz, EHT320, MIMO, 4096-QAM' },
      { label: 'Phiên bản Bluetooth', value: 'Bluetooth v5.4' },
      { label: 'NFC', value: 'Có' },
      { label: 'UWB (Ultra-Wideband)', value: 'Có' },
      { label: 'PC Sync.', value: 'Smart Switch (bản dành cho PC)' }
    ]
  },
  {
    title: 'Hệ điều hành',
    items: [
      { label: 'Hệ điều hành', value: 'Android' }
    ]
  },
  {
    title: 'Thông tin chung',
    items: [
      { label: 'Hình dạng thiết bị', value: 'Folder' }
    ]
  },
  {
    title: 'Cảm biến',
    items: [
      { label: 'Danh sách cảm biến', value: 'Gia tốc, Áp suất kế, Cảm biến vân tay, Cảm biến Gyro, Cảm biến Geomagnetic, Cảm biến Hall, Cảm biến ánh sáng, Cảm biến tiệm cận' }
    ]
  },
  {
    title: 'Đặc điểm kỹ thuật',
    items: [
      { label: 'Kích thước (HxWxD, mm)', value: '158.4 x 143.2 x 4.2' },
      { label: 'Kích thước gập (HxWxD, mm)', value: '158.4 x 72.8 x 8.9' },
      { label: 'Trọng lượng (g)', value: '215' }
    ]
  },
  {
    title: 'Pin',
    items: [
      { label: 'Thời gian phát lại Video (Giờ, Wireless)', value: 'Lên tới 24' },
      { label: 'Dung lượng pin (mAh, Typical)', value: '4400.0' },
      { label: 'Có thể tháo rời', value: 'Không' }
    ]
  },
  {
    title: 'Âm thanh và Video',
    items: [
      { label: 'Hỗ Trợ Âm Thanh Nổi', value: 'Có' },
      { label: 'Định Dạng Phát Video', value: 'MP4, M4V, 3GP, 3G2, AVI, FLV, MKV, WEBM' },
      { label: 'Độ Phân Giải Phát Video', value: 'UHD 8K (7680 x 4320)@60fps' },
      { label: 'Định Dạng Phát Âm thanh', value: 'MP3, M4A, 3GA, AAC, OGG, OGA, WAV, AMR, AWB, FLAC, MID, MIDI, XMF, MXMF, IMY, RTTTL, RTX, OTA, DFF, DSF, APE' }
    ]
  },
  {
    title: 'Dịch vụ và Ứng dụng',
    items: [
      { label: 'Hỗ trợ Gear', value: 'Galaxy Ring, Galaxy Buds Core, Galaxy Buds3 Pro, Galaxy Buds2 Pro, Galaxy Buds Pro, Galaxy Buds Live, Galaxy Buds+, Galaxy Buds3, Galaxy Buds2, Galaxy Buds, Galaxy Buds FE, Galaxy Fit3, Galaxy Fit2, Galaxy Fit e, Galaxy Fit, Galaxy Watch FE, Galaxy Watch Ultra, Galaxy Watch8, Galaxy Watch7, Galaxy Watch6, Galaxy Watch5, Galaxy Watch4, Galaxy Watch3, Galaxy Watch, Galaxy Watch Active2, Galaxy Watch Active' },
      { label: 'Hỗ trợ Samsung DeX', value: 'Có' },
      { label: 'Hỗ trợ thiết bị trợ thính qua Bluetooth', value: 'Truyền phát âm thanh cho thiết bị trợ thính của Android (ASHA)' },
      { label: 'Hỗ trợ SmartThings', value: 'Có' },
      { label: 'Mobile TV', value: 'Không' }
    ]
  },
  {
    title: 'Cập nhật Bảo mật',
    items: [
      { label: 'Thời gian Cập nhật Bảo mật (Có hiệu lực đến)', value: 'Ngày 31 tháng 7 năm 2032' }
    ]
  }
];

const TECH_SPECS_FOOTNOTES = [
  '* Pin: Thời lượng pin thực tế thay đổi tùy thuộc vào môi trường mạng, tần suất cuộc gọi, số lần sạc và nhiều yếu tố khác.',
  '* Bộ nhớ cuối cùng khả dụng: Bộ nhớ người dùng nhỏ hơn tổng bộ nhớ do hệ điều hành và phần mềm được sử dụng để chạy các tính năng của thiết bị.',
  '* Mạng: Các băng thông thiết bị hỗ trợ có thể thay đổi tùy thuộc vào khu vực hoặc nhà cung cấp dịch vụ.',
  '* Giá trị đặc trưng được thử nghiệm trong điều kiện phòng thí nghiệm của bên thứ ba.',
  '* Kích thước màn hình đo theo đường chéo của hình chữ nhật hoàn chỉnh và có thể nhỏ hơn do các góc bo tròn.'
];

const DEFAULT_FEATURE_CONTENT = {
  experienceTitle: 'Trải nghiệm Ultra. Gập Mở',
  newStandardTitle: 'Định chuẩn Z Fold mới',
  ultraThinTitle: 'Mỏng nhẹ chuẩn Ultra',
  ultraDescription: 'Galaxy Z Fold mang lại trải nghiệm linh hoạt với màn hình lớn và thiết kế gập mở đặc trưng.',
  durabilityTitle: 'Bề ngoài mỏng nhẹ. Nội tại mạnh mẽ.',
  cameraTitle: 'Camera Ultra 200 MP, hiện đã có trên Fold',
  cameraDescription: 'Hệ thống camera mạnh mẽ giúp ảnh và video luôn sắc nét trong nhiều điều kiện ánh sáng.',
  nightTitle: 'Bật nét từng chi tiết ẩn trong bóng tối',
  nightDescription: 'Khả năng chụp đêm được tối ưu để ghi lại khung hình rõ nét hơn.',
  proEditTitle: 'Chuẩn Pro từ quay chụp đến chỉnh sửa',
  proEditDescription: 'Màn hình lớn giúp chỉnh sửa nội dung thuận tiện và trực quan hơn.',
  selfieTitle: 'Góc rộng hơn cho ảnh selfie nhóm hoành tráng',
  selfieDescription: 'Camera được tối ưu cho selfie nhóm và góc nhìn rộng hơn.',
  selfieCaption: 'Được chụp bởi Galaxy Z #withGalaxy'
};

export default function FeatureTab({ productData, setActiveView, isAtTop }) {
  // =======================================================
  // 📍 CẢM BIẾN ĐO CUỘN CHUỘT CHO KHỐI "MỎNG NHẸ ULTRA"
  // =======================================================
  const ultraRef = useRef(null);
  const [ultraProgress, setUltraProgress] = useState(0);

  useEffect(() => {
    const handleUltraScroll = () => {
      if (!ultraRef.current) return;
      const rect = ultraRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // 📍 Đổi công thức: Tính % từ lúc khối vừa nhú lên ở đáy (0) cho đến khi khuất hẳn lên mép trên màn hình (1)
      let progress = (windowHeight - rect.top) / (windowHeight + rect.height);
      progress = Math.max(0, Math.min(progress, 1));

      setUltraProgress(progress);
    };

    window.addEventListener('scroll', handleUltraScroll);
    return () => window.removeEventListener('scroll', handleUltraScroll);
  }, []);

  // 1. Chữ bay lên từ từ (Parallax mượt mà)
  const titleTranslateY = -(ultraProgress * 200);

  // 2. 📍 CHÌA KHÓA Ở ĐÂY: Chữ giữ nguyên độ rõ nét 100%, CHỈ mờ đi khi cuộn qua 75% khối (Lúc ảnh chạm Header)
  let titleOpacity = 1;
  if (ultraProgress > 0.75) {
    // Bắt đầu ép mờ từ 1 về 0 trong 25% đoạn đường cuối cùng
    titleOpacity = 1 - ((ultraProgress - 0.75) * 4);
  }
  titleOpacity = Math.max(0, titleOpacity); // Chống lỗi giá trị âm

  // 3. Ảnh sáng bừng lên rất nhanh ở nửa đầu, sau đó giữ nguyên độ sáng 100%
  const imgBrightness = Math.min(100, 30 + (ultraProgress * 200));


  // 📍 STATE ĐIỀU KHIỂN VIDEO CAMERA ULTRA
  const cameraVidRef = useRef(null);
  const [isCameraVidPlaying, setIsCameraVidPlaying] = useState(false); // Chờ lướt tới mới bật

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        // Bắt đầu chạy video khi nó lọt vào 50% màn hình
        if (entry.isIntersecting && cameraVidRef.current) {
          cameraVidRef.current.currentTime = 0;
          cameraVidRef.current.play().then(() => {
            setIsCameraVidPlaying(true);
          }).catch(err => console.log("Lỗi autoplay:", err));
        } else if (!entry.isIntersecting && cameraVidRef.current) {
          // Tuỳ chọn: Khi lướt ra khỏi màn hình thì tự pause
          cameraVidRef.current.pause();
          setIsCameraVidPlaying(false);
        }
      },
      { threshold: 0.5 } // 50% khung hình
    );

    if (cameraVidRef.current) {
      observer.observe(cameraVidRef.current);
    }

    return () => {
      if (cameraVidRef.current) observer.unobserve(cameraVidRef.current);
    };
  }, []);

  const toggleCameraVid = () => {
    if (cameraVidRef.current) {
      if (isCameraVidPlaying) {
        cameraVidRef.current.pause();
      } else {
        // Trả video về đầu nếu đã chạy hết
        if (cameraVidRef.current.ended) {
          cameraVidRef.current.currentTime = 0;
        }
        cameraVidRef.current.play();
      }
      setIsCameraVidPlaying(!isCameraVidPlaying);
    }
  };

  const handleCameraVidEnded = () => {
    setIsCameraVidPlaying(false); // Đổi icon về nút Play khi chạy hết
  };

  // 📍 STATE ĐIỀU KHIỂN VIDEO CHỤP ĐÊM (Bóng tối)
  const nightVidRef = useRef(null);
  const [isNightVidPlaying, setIsNightVidPlaying] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const [entry] = entries;
      if (entry.isIntersecting && nightVidRef.current) {
        nightVidRef.current.currentTime = 0;
        nightVidRef.current.play().then(() => setIsNightVidPlaying(true)).catch(() => { });
      } else if (!entry.isIntersecting && nightVidRef.current) {
        nightVidRef.current.pause();
        setIsNightVidPlaying(false);
      }
    }, { threshold: 0.5 });

    if (nightVidRef.current) observer.observe(nightVidRef.current);
    return () => { if (nightVidRef.current) observer.unobserve(nightVidRef.current); };
  }, []);

  const toggleNightVid = () => {
    if (nightVidRef.current) {
      if (isNightVidPlaying) nightVidRef.current.pause();
      else {
        if (nightVidRef.current.ended) nightVidRef.current.currentTime = 0;
        nightVidRef.current.play();
      }
      setIsNightVidPlaying(!isNightVidPlaying);
    }
  };


  const [activeFeatureView, setActiveFeatureView] = useState('features');

  // 📍 STATE & REF ĐỂ XỬ LÝ HIỆU ỨNG CUỘN
  const scrollRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!scrollRef.current) return;
      // Đo xem người dùng đã cuộn được bao nhiêu % trong khu vực này
      const { top, height } = scrollRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Tính toán phần trăm cuộn (từ 0 đến 1)
      const maxScroll = height - windowHeight;
      let currentProgress = -top / maxScroll;
      currentProgress = clamp(currentProgress, 0, 1);

      setProgress(currentProgress);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Chạy ngay lần đầu để set giá trị mặc định
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);



  // 📍 Timeline tuần tự tuyệt đối: Hero xong -> Text xong -> Video mới hiện
  const HERO_END = 0.42;
  const TEXT_ENTER_END = 0.52;
  const TEXT_HOLD_END = 0.64;
  const TEXT_END = 0.74;
  const VIDEO_END = 0.9;

  const heroPhase = clamp(progress / HERO_END, 0, 1);
  const heroFadeProgress = slowThenSnap(heroPhase, 0.78, 0.4);
  const heroOpacity = 1 - heroFadeProgress;
  const heroTranslateY = -(heroFadeProgress * 32);

  let textOpacity = 0;
  let textTranslateY = 18;
  let transitionOverlayOpacity = 0;

  if (progress > HERO_END && progress <= TEXT_ENTER_END) {
    const enterProgress = slowThenSnap(
      (progress - HERO_END) / (TEXT_ENTER_END - HERO_END),
      0.76,
      0.42
    );
    textOpacity = enterProgress;
    textTranslateY = 18 - (enterProgress * 18);
    transitionOverlayOpacity = enterProgress * 0.92;
  } else if (progress > TEXT_ENTER_END && progress <= TEXT_HOLD_END) {
    textOpacity = 1;
    textTranslateY = 0;
    transitionOverlayOpacity = 0.92;
  } else if (progress > TEXT_HOLD_END && progress <= TEXT_END) {
    const exitProgress = slowThenSnap(
      (progress - TEXT_HOLD_END) / (TEXT_END - TEXT_HOLD_END),
      0.62,
      0.24
    );
    textOpacity = 1 - exitProgress;
    textTranslateY = -(exitProgress * 28);
    transitionOverlayOpacity = 0.92 * (1 - exitProgress);
  } else if (progress > TEXT_END) {
    textOpacity = 0;
    textTranslateY = -28;
    transitionOverlayOpacity = 0;
  }

  let videoOpacity = 0;
  let videoTranslateY = 18;

  if (progress > TEXT_END) {
    const revealProgress = slowThenSnap(
      clamp((progress - TEXT_END) / (VIDEO_END - TEXT_END), 0, 1),
      0.74,
      0.44
    );
    videoOpacity = easeInOutCubic(revealProgress);
    videoTranslateY = 18 - (revealProgress * 18);
  }

  // 📍 STATE ĐIỀU KHIỂN VIDEO ULTRA CHÍNH
  const ultraVidRef = useRef(null);
  const [isUltraVidPlaying, setIsUltraVidPlaying] = useState(false);
  const ultraVidPlayedRef = useRef(false);

  // Kích hoạt Ultra video khi cuộn tới
  useEffect(() => {
    if (!ultraVidRef.current) return;

    // Video chỉ bắt đầu chạy khi đã kết thúc hẳn phase Text
    if (progress >= TEXT_END) {
      if (!ultraVidPlayedRef.current) {
        ultraVidPlayedRef.current = true;
        ultraVidRef.current.currentTime = 0;
        ultraVidRef.current.play().then(() => {
          setIsUltraVidPlaying(true);
        }).catch(e => console.log("Lỗi autoplay ultra video", e));
      }
    } else {
      // Khi đã lướt qua khu vực video thì tự pause và reset để lần sau lướt lại nó chạy lại
      if (ultraVidPlayedRef.current) {
        ultraVidRef.current.pause();
        setIsUltraVidPlaying(false);
        ultraVidPlayedRef.current = false;
      }
    }
  }, [progress]);

  const toggleUltraVid = () => {
    if (ultraVidRef.current) {
      if (isUltraVidPlaying) {
        ultraVidRef.current.pause();
      } else {
        if (ultraVidRef.current.ended) {
          ultraVidRef.current.currentTime = 0;
        }
        ultraVidRef.current.play();
      }
      setIsUltraVidPlaying(!isUltraVidPlaying);
    }
  };

  const handleUltraVidEnded = () => {
    setIsUltraVidPlaying(false);
  };

  const handleShowFeatures = (event) => {
    if (event) event.preventDefault();
    setActiveFeatureView('features');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShowSpecs = (event) => {
    if (event) event.preventDefault();
    setActiveFeatureView('specs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const featureContent = {
    ...DEFAULT_FEATURE_CONTENT,
    ...(productData?.featureContent || {})
  };

  const productMediaFromDatabase = galaxyZFeatureMediaDB[productData?.id] || {};
  const featureMedia = {
    ...(productData?.featureMedia || {}),
    ...productMediaFromDatabase,
  };
  const technicalSpecs = productData?.technicalSpecs || {};

  const specColorPresets = Array.isArray(technicalSpecs.colorPresets) && technicalSpecs.colorPresets.length > 0
    ? technicalSpecs.colorPresets
    : SPEC_COLOR_PRESETS;

  const techSpecsGroups = Array.isArray(technicalSpecs.groups) && technicalSpecs.groups.length > 0
    ? technicalSpecs.groups
    : TECH_SPECS_GROUPS;

  const techSpecsFootnotes = Array.isArray(technicalSpecs.footnotes) && technicalSpecs.footnotes.length > 0
    ? technicalSpecs.footnotes
    : TECH_SPECS_FOOTNOTES;

  const featureHeroBackground = featureMedia.heroBackground || unboxingBgImg;
  const ultraVideoSrc = featureMedia.ultraVideo || ultraVideo;
  const cameraVideoSrc = featureMedia.cameraVideo || cameraVid;
  const nightVideoSrc = featureMedia.nightVideo || nightVid;
  const ultraHandImage = featureMedia.ultraHandImage || handImg;
  const proEditImageSrc = featureMedia.proEditImage || proEditImg;
  const selfieImageSrc = featureMedia.selfieImage || selfieGroupImg;

  const newStandardCards = Array.isArray(featureMedia.newStandardCards) && featureMedia.newStandardCards.length > 0
    ? featureMedia.newStandardCards
    : [
        { type: 'video', src: sideProfileVideo },
        { type: 'image', src: gridImg1 },
        { type: 'video', src: gridVid1 },
        { type: 'image', src: gridImg2 },
        { type: 'video', src: gridVid2 }
      ];

  const durabilityCards = Array.isArray(featureMedia.durabilityCards) && featureMedia.durabilityCards.length > 0
    ? featureMedia.durabilityCards
    : [
        {
          title: 'Tăng cường độ bền với Armor Aluminium',
          description: 'Thiết kế mỏng hơn, nhưng mạnh mẽ và bền bỉ hơn bao giờ hết.',
          image: armorImg1
        },
        {
          title: 'Thiết kế chắc chắn với Armor FlexHinge',
          description: 'Bản lề cải tiến giúp thiết bị bền bỉ hơn trong quá trình gập mở.',
          image: hingeImg2
        },
        {
          title: 'Bền bỉ từ trước ra sau',
          description: 'Vật liệu kính cao cấp giúp bảo vệ thiết bị tốt hơn trong sử dụng hàng ngày.',
          image: glassImg3
        }
      ];

  const previewColorImage = productData?.colors?.[0]?.images?.[0] || featureHeroBackground || unboxingBgImg;

  return (
    <div className="feature-page-container">

      {/* HEADER TÍNH NĂNG (Giữ nguyên) */}
      <div className={`feature-dedicated-header ${!isAtTop ? 'stick-to-top' : ''}`}>
        <div className="f-header-top">
          <div className="f-container">
            <div className="f-left-brand">
              <h2>{productData.name} <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="6 9 12 15 18 9"></polyline></svg></h2>
            </div>
            <div className="f-right-actions">
              <a
                href="#thong-so"
                className={`f-nav-link ${activeFeatureView === 'specs' ? 'active' : ''}`}
                onClick={handleShowSpecs}
              >
                THÔNG SỐ KỸ THUẬT
              </a>
              <a href="#danh-gia" className="f-nav-link">ĐÁNH GIÁ</a>
              <button className="f-btn-buy" onClick={() => setActiveView('buy')}>Mua ngay</button>
            </div>
          </div>
        </div>
        <div className="f-header-bottom">
          <div className="f-container">
            <button
              className={`f-tab-btn ${activeFeatureView === 'features' ? 'active' : ''}`}
              onClick={handleShowFeatures}
            >
              Tính năng
            </button>
            <button className="f-tab-btn">So sánh</button>
            <button className="f-tab-btn">Chuyển sang Galaxy</button>
          </div>
        </div>
      </div>

      {activeFeatureView === 'features' ? (
        <>

      {/* ========================================================
          📍 KHU VỰC CUỘN MA THUẬT (SCROLL SEQUENCE)
      ======================================================== */}
      {/* Khung này cao 400vh (gấp 4 lần màn hình) để tạo không gian cho bác cuộn chuột */}
      <div className="scroll-sequence-wrapper" ref={scrollRef}>

        {/* Khung này sẽ bị ghim (sticky) đứng im lại trên màn hình */}
        <div className="sticky-viewport">

          {/* LỚP 1: BANNER HERO GỐC */}
          <div
            className="animation-layer hero-layer"
            style={{
              opacity: heroOpacity,
              transform: `translateY(${heroTranslateY}vh)`
            }}
          >
            <div className="hero-background-layer">
              <img src={featureHeroBackground} alt={`${productData.name} Background`} />
            </div>
            <div className="hero-content-layer">
              <div className="content-box">
                <h1 className="main-title">{productData.name}</h1>
                <h2 className="sub-title">Galaxy AI <svg className="icon-ai" viewBox="0 0 24 24" fill="#2189ff"><path d="M12 2l2.4 6.6H21l-5.3 4.2 2 6.6-5.7-4.4-5.7 4.4 2-6.6-5.3-4.2h6.6L12 2z" /></svg></h2>
                <button className="btn-buy-outline" onClick={() => setActiveView('buy')}>Mua ngay</button>
                <div className="review-stars"><span className="stars">★★★★★</span><span className="text">4.8 | 12258 đánh giá</span></div>
              </div>
            </div>
          </div>

          {/* LỚP PHỦ CHUYỂN NỀN MỀM TỪ HERO SANG VIDEO */}
          <div
            className="animation-layer transition-overlay-layer"
            style={{ opacity: transitionOverlayOpacity }}
          ></div>

          {/* LỚP 2: TEXT "TRẢI NGHIỆM ULTRA" */}
          <div
            className="animation-layer black-text-layer"
            style={{
              opacity: textOpacity,
              transform: `translateY(${textTranslateY}vh)`
            }}
          >
            <h2>{featureContent.experienceTitle}</h2>
          </div>

          {/* LỚP 3: VIDEO XUẤT HIỆN CUỐI CÙNG */}
          <div
            className="animation-layer video-layer"
            style={{
              opacity: videoOpacity,
              transform: `translateY(${videoTranslateY}vh)`
            }}
          >
            {/* 📍 Thay đường dẫn src video của bác vào đây nhé */}
            <video
              ref={ultraVidRef}
              muted
              playsInline
              onEnded={handleUltraVidEnded}
            >
              <source src={ultraVideoSrc} type="video/webm" />
            </video>

            {/* Nút Play/Pause cho Ultra Video */}
            {videoOpacity > 0 && (
              <button className="btn-ultra-video-control" onClick={toggleUltraVid}>
                {isUltraVidPlaying ? (
                  // Icon Pause
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="6" y="4" width="4" height="16"></rect>
                    <rect x="14" y="4" width="4" height="16"></rect>
                  </svg>
                ) : (
                  // Icon Play
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                )}
              </button>
            )}
          </div>

        </div>

      </div>
      {/* ========================================================
          📍 4. KHỐI: ĐỊNH CHUẨN Z FOLD MỚI (ĐÃ SỬA LẠI HÌNH VUÔNG)
      ======================================================== */}
      <section className="new-standard-section">
        <div className="f-container">
          <h2 className="section-main-title">{featureContent.newStandardTitle}</h2>

          {/* Dùng cái wrapper này để tạo khoảng cách giữa các hộp đen */}
          <div className="boxes-wrapper">
            {newStandardCards.map((card, index) => (
              <div className="video-showcase-box" key={`new-standard-card-${index}`}>
                {index === 0 && (
                  <h3 className="top-left-title">{featureContent.newStandardTitle}<sup>1</sup></h3>
                )}
                <div className="center-content-wrapper">
                  {card.type === 'video' ? (
                    <video className="side-profile-video" autoPlay loop muted playsInline>
                      <source src={card.src} type="video/webm" />
                    </video>
                  ) : (
                    <img
                      className="side-profile-video"
                      src={card.src}
                      alt={card.alt || `${productData.name} feature ${index + 1}`}
                    />
                  )}
                </div>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* ========================================================
          📍 6. KHỐI: MỎNG NHẸ CHUẨN ULTRA
      ======================================================== */}
      <section className="ultra-thin-section" ref={ultraRef}>
        <div className="ultra-content-container">

          {/* Chữ được truyền CSS động để bay lên và mờ đi */}
          <h2
            className="ultra-title"
            style={{
              transform: `translateY(${titleTranslateY}px)`,
              opacity: titleOpacity
            }}
          >
            {featureContent.ultraThinTitle}
          </h2>

          {/* Ảnh được truyền CSS động để sáng bừng lên */}
          <div className="ultra-image-wrapper">
            <img
              src={ultraHandImage}
              alt={featureContent.ultraThinTitle}
              style={{ filter: `brightness(${imgBrightness}%)` }}
            />
          </div>

          {/* 📍 ĐOẠN TEXT MỚI THÊM VÀO ĐÂY */}
          <div className="ultra-description">
            <p>
              {featureContent.ultraDescription}
            </p>
          </div>

        </div>
      </section>

      {/* ========================================================
          📍 7. KHỐI: ĐỘ BỀN (CAROUSEL VUỐT NGANG)
      ======================================================== */}
      <section className="durability-section">
        <div className="d-container">

          {/* Header chứa Tiêu đề và 2 nút bấm */}
          <div className="d-header">
            <h2 className="d-title">{featureContent.durabilityTitle}</h2>
            <div className="d-controls">
              <button
                className="d-btn"
                onClick={() => {
                  document.querySelector('.d-carousel').scrollBy({ left: -400, behavior: 'smooth' });
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
              </button>
              <button
                className="d-btn"
                onClick={() => {
                  document.querySelector('.d-carousel').scrollBy({ left: 400, behavior: 'smooth' });
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </button>
            </div>
          </div>

          {/* Thanh trượt Carousel */}
          <div className="d-carousel">
            {durabilityCards.map((card, index) => (
              <div className="d-card" key={`durability-card-${index}`}>
                <div className="d-card-content">
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
                <div className="d-card-image">
                  <img src={card.image} alt={card.title} />
                </div>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* ========================================================
          📍 8. KHỐI CAMERA ULTRA 200MP
      ======================================================== */}
      <section id="danh-gia" className="camera-ultra-section">
        <div className="camera-ultra-content">
          <h2 className="camera-title">{featureContent.cameraTitle}</h2>

          <div className="camera-video-wrapper">
            <video
              ref={cameraVidRef}
              className="camera-video"
              muted
              playsInline
              onEnded={handleCameraVidEnded}
            >
              <source src={cameraVideoSrc} type="video/webm" />
            </video>

            {/* Nút Play/Pause */}
            <button className="btn-video-control" onClick={toggleCameraVid}>
              {isCameraVidPlaying ? (
                // Icon Pause
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="6" y="4" width="4" height="16"></rect>
                  <rect x="14" y="4" width="4" height="16"></rect>
                </svg>
              ) : (
                // Icon Play
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
              )}
            </button>
          </div>

          <div className="camera-description">
            <p>
              {featureContent.cameraDescription}
            </p>
          </div>

          {/* 📍 KHỐI: BẬT NÉT TRONG BÓNG TỐI (NIGHT VISION) */}
          <div className="night-vision-content" style={{ marginTop: '150px', paddingBottom: '100px' }}>
            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 20px' }}>
              <h2 className="camera-title" style={{ textAlign: 'left', marginBottom: '50px', whiteSpace: 'nowrap' }}>
                {featureContent.nightTitle}
              </h2>
            </div>

            <div className="camera-video-wrapper" style={{ maxWidth: '1100px' }}>
              <video
                ref={nightVidRef}
                className="camera-video"
                muted
                playsInline
                onEnded={() => setIsNightVidPlaying(false)}
              >
                <source src={nightVideoSrc} type="video/webm" />
              </video>

              {/* Nút Play/Pause (Tái sử dụng class của camera video) */}
              <button className="btn-video-control" onClick={toggleNightVid}>
                {isNightVidPlaying ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="6" y="4" width="4" height="16"></rect>
                    <rect x="14" y="4" width="4" height="16"></rect>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                )}
              </button>
            </div>

            <div className="camera-description" style={{ maxWidth: '1000px', margin: '0 auto' }}>
              <p>
                {featureContent.nightDescription}
              </p>
            </div>
          </div>

          {/* 📍 KHỐI: CHUẨN PRO TỪ QUAY CHỤP... (ẢNH TRÁI, CHỮ PHẢI) */}
          <div className="pro-edit-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '1400px', margin: '150px auto 100px', gap: '60px', padding: '0 20px' }}>
            {/* Cột trái: Ảnh */}
            <div className="pro-edit-left" style={{ flex: '1', maxWidth: '55%' }}>
              <img src={proEditImageSrc} alt={featureContent.proEditTitle} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '10px' }} />
            </div>

            {/* Cột phải: Text */}
            <div className="pro-edit-right" style={{ flex: '1', maxWidth: '45%' }}>
              <h2 className="camera-title" style={{ textAlign: 'left', marginBottom: '30px', fontSize: '50px', letterSpacing: '-1px' }}>
                {featureContent.proEditTitle}
              </h2>
              <div className="camera-description" style={{ padding: '0', maxWidth: '100%' }}>
                <p style={{ textAlign: 'left' }}>
                  {featureContent.proEditDescription}
                </p>
              </div>
            </div>
          </div>

          {/* 📍 KHỐI: GÓC RỘNG HƠN CHO ẢNH SELFIE (CHỮ TRÁI, ẢNH PHẢI) */}
          <div className="selfie-group-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '1400px', margin: '250px auto 150px', gap: '60px', padding: '0 20px' }}>
            {/* Cột trái: Text */}
            <div className="selfie-group-left" style={{ flex: '1', maxWidth: '45%' }}>
              <h2 className="camera-title" style={{ textAlign: 'left', marginBottom: '30px', fontSize: '50px', letterSpacing: '-1px' }}>
                {featureContent.selfieTitle}
              </h2>
              <div className="camera-description" style={{ padding: '0', maxWidth: '100%' }}>
                <p style={{ textAlign: 'left' }}>
                  {featureContent.selfieDescription}
                </p>
              </div>
            </div>

            {/* Cột phải: Ảnh */}
            <div className="selfie-group-right" style={{ flex: '1', maxWidth: '55%' }}>
              <img src={selfieImageSrc} alt={featureContent.selfieTitle} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '10px' }} />

              {/* Dòng credit chú thích nhỏ gọn bên dưới */}
              <div className="credit-text" style={{ marginTop: '15px', color: '#888', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '22px', height: '22px', backgroundColor: '#e0e0e0', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: '10px', height: '10px', border: '2px solid #000', borderRadius: '50%' }}></div>
                </div>
                <span>{featureContent.selfieCaption}</span>
              </div>
            </div>
          </div>

        </div>
      </section>
        </>
      ) : (
        <section id="thong-so" className="technical-specs-view">
          <div className="tech-specs-container">
            <div className="tech-specs-hero">
              <h1 className="tech-specs-title">
                Thông số kỹ thuật
                <span>Samsung {productData.name}</span>
              </h1>

            </div>

            <section className="tech-specs-group top-group">
              <h2 className="group-title">Thiết kế</h2>
              <div className="group-details">
                <a href="#" className="design-link">{productData.name}</a>
              </div>
            </section>

            <section className="tech-specs-group color-group">
              <h2 className="group-title">Màu sắc</h2>
              <div className="group-details">
                <div className="spec-color-grid">
                  {specColorPresets.map((colorCard) => (
                    <div className="spec-color-card" key={colorCard.id}>
                      <div className="spec-color-image-wrap">
                        <img
                          src={previewColorImage}
                          alt={`${productData.name} ${colorCard.name}`}
                          style={{ filter: colorCard.filter }}
                        />
                      </div>
                      <p>{colorCard.name}</p>
                    </div>
                  ))}
                </div>
                <p className="spec-color-note">* Màu sắc có thể thay đổi tùy theo quốc gia hoặc nhà cung cấp dịch vụ.</p>
                <p className="spec-color-note">* Chỉ có trên Samsung.com.</p>
              </div>
            </section>

            {techSpecsGroups.map((group) => (
              <section className="tech-specs-group" key={group.title}>
                <h2 className="group-title">{group.title}</h2>
                <div className="group-details spec-grid">
                  {group.items.map((item, itemIndex) => (
                    <div className="spec-item" key={`${group.title}-${itemIndex}`}>
                      <h3>{item.label}</h3>
                      <p>{item.value}</p>
                    </div>
                  ))}
                </div>
              </section>
            ))}

            <section id="danh-gia" className="tech-specs-footnotes">
              {techSpecsFootnotes.map((note) => (
                <p key={note}>{note}</p>
              ))}
            </section>
          </div>
        </section>
      )}
    </div>
  );
}