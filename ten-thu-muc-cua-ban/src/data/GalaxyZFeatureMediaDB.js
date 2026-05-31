import unboxingBgImg from '../image/galaxy-z-fold7-features.jpg';
import handImg from '../image/galaxy-z-fold7-features-formfactor-on.png';

import gridImg1 from '../image/hinh-anh-1.jpg';
import gridVid1 from '../video/video-1.webm';
import gridImg2 from '../image/hinh-anh-2.jpg';
import gridVid2 from '../video/video-2.webm';

import armorImg1 from '../image/img1.jpg';
import hingeImg2 from '../image/img2.jpg';
import glassImg3 from '../image/img3.jpg';

import sideProfileVideo from '../video/galaxy-z-fold7-features-highlights-design.webm';

import ultraVideo from '../video/galaxy-z-fold7-features-unveiling.webm';
import cameraVid from '../video/z-fold7-cam.webm';
import nightVid from '../video/vid2.webm';
import proEditImg from '../image/img4.jpg';
import selfieGroupImg from '../image/img5.jpg';

export const galaxyZFeatureMediaDB = {
  'z-fold7': {
    heroBackground: unboxingBgImg,
    ultraVideo,
    newStandardCards: [
      { type: 'video', src: sideProfileVideo },
      { type: 'image', src: gridImg1 },
      { type: 'video', src: gridVid1 },
      { type: 'image', src: gridImg2 },
      { type: 'video', src: gridVid2 },
    ],
    ultraHandImage: handImg,
    durabilityCards: [
      {
        title: 'Tang cuong do ben voi Armor Aluminium',
        description: 'Khung may the he moi co do cung cao hon, toi uu cho va cham hang ngay.',
        image: armorImg1,
      },
      {
        title: 'Thiet ke chac chan voi Armor FlexHinge',
        description: 'Ban le cai tien mong hon nhung van dam bao do ben khi gap mo lien tuc.',
        image: hingeImg2,
      },
      {
        title: 'Ben bi tu truoc ra sau',
        description: 'Vat lieu kinh cao cap giup bao ve thiet bi toan dien hon.',
        image: glassImg3,
      },
    ],
    cameraVideo: cameraVid,
    nightVideo: nightVid,
    proEditImage: proEditImg,
    selfieImage: selfieGroupImg,
  },
};
