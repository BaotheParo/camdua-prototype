export type SquadId = 'q3' | 'thuduc' | 'q10' | 'none';

export interface Squad {
  id: SquadId;
  name: string;
  shortName: string;
  color: string;
  textColor: string;
  flag: string;
  members: string[];
}

export interface SpotMenuPick {
  name: string;
  price: string;
  verdict: string;
}

export interface WarLogEntry {
  id: string;
  time: string;
  actor: string;
  squadId: SquadId;
  action: string;
  xpText: string;
}

export interface SpotVoucher {
  perk: string;
  code: string;
  discountLabel: string;
}

export interface Spot {
  id: string;
  dishName: string;
  shopName: string;
  address: string;
  district: 'Q1' | 'Q3' | 'Q4' | 'Q10' | 'Phú Nhuận';
  price: string;
  distance: string;
  openStatus: string;
  review: string;
  ownerSquad: SquadId;
  checkInCount: number;
  photoUrl: string;
  fallbackEmoji: string;
  fallbackBg: string;
  mapX: number; // percentage on stylized Saigon map
  mapY: number;
  tags: string[];
  topDishes: SpotMenuPick[];
  voucher: SpotVoucher;
}

export interface FeedPost {
  id: string;
  spotId: string;
  authorName: string;
  authorAvatar: string;
  squadId: SquadId;
  photoUrl: string;
  caption: string;
  ratingTag: string;
  timestamp: string;
  reactions: Record<string, number>;
  isLiveCapture?: boolean;
}

export interface UserProfile {
  name: string;
  level: number;
  xp: number;
  xpToNext: number;
  title: string;
  streak: number;
  squadId: SquadId;
  totalCheckIns: number;
  territoriesCaptured: number;
  unlockedStickers: { id: string; label: string; emoji: string; color: string }[];
}

export const SQUADS: Record<SquadId, Squad> = {
  q3: {
    id: 'q3',
    name: 'Hội Bụng Đói Q3',
    shortName: 'Bụng Đói Q3',
    color: '#FF451C',
    textColor: '#FFFDF8',
    flag: '🌶️',
    members: ['Bạn', 'Minh Béo', 'Linh Matcha', 'Vy Chốt Đơn'],
  },
  thuduc: {
    id: 'thuduc',
    name: 'Team Săn Sale Thủ Đức',
    shortName: 'Săn Sale TĐ',
    color: '#C8F526',
    textColor: '#141414',
    flag: '⚡',
    members: ['Huy Flash', 'Tâm Deal', 'Khoa Ship'],
  },
  q10: {
    id: 'q10',
    name: 'Gánh Xiếc Q10',
    shortName: 'Gánh Xiếc Q10',
    color: '#2563EB',
    textColor: '#FFFDF8',
    flag: '🎪',
    members: ['Trang Xôi', 'Bình Ốc', 'Tú Chè'],
  },
  none: {
    id: 'none',
    name: 'Quán Hoang (Chưa ai cắm cờ!)',
    shortName: 'Chưa ai cắm',
    color: '#E7E0D2',
    textColor: '#141414',
    flag: '🏳️',
    members: [],
  },
};

export const INITIAL_USER: UserProfile = {
  name: 'Bạn (Khang)',
  level: 12,
  xp: 840,
  xpToNext: 1000,
  title: 'Thổ Địa Hẻm Q3',
  streak: 7,
  squadId: 'q3',
  totalCheckIns: 34,
  territoriesCaptured: 3,
  unlockedStickers: [
    { id: 's1', label: 'Đũa Vàng', emoji: '🥢', color: '#FFD426' },
    { id: 's2', label: 'Cú Đêm Q4', emoji: '🌙', color: '#2563EB' },
    { id: 's3', label: 'Thánh Cay', emoji: '🌶️', color: '#FF451C' },
    { id: 's4', label: 'Chuỗi 7 Ngày', emoji: '🔥', color: '#C8F526' },
  ],
};

export const INITIAL_SPOTS: Spot[] = [
  {
    id: 'bun-bo-dong-ba',
    dishName: 'Bún Bò Giò Gân Full Topping',
    shopName: 'Bún Bò Huế Đông Ba',
    address: 'Nguyễn Du, Q1',
    district: 'Q1',
    price: '65k',
    distance: '650m',
    openStatus: 'Đang mở',
    review: 'Nước dùng đậm mắm ruốc, cục giò to bằng nắm tay, đi trễ sau 12h30 là hết chả cua.',
    ownerSquad: 'thuduc',
    checkInCount: 19,
    photoUrl: 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=900&q=80',
    fallbackEmoji: '🍜',
    fallbackBg: '#FFE0B5',
    mapX: 62,
    mapY: 42,
    tags: ['Đậm mắm ruốc', 'Cướp cờ ngay'],
    topDishes: [
      { name: 'Bún Bò Giò Gân Full Topping', price: '65k', verdict: 'Nên gọi · Nước đậm' },
      { name: 'Chả Cua Riêng', price: '25k', verdict: 'Hết sớm sau 12h30' },
      { name: 'Bún Bò Tái Nạm', price: '55k', verdict: 'Vừa túi sinh viên' },
    ],
    voucher: {
      perk: 'Tặng 1 trà đá + Giảm 10% bill nhóm',
      code: 'CAMDUA-Q3-88',
      discountLabel: '-10% CHỦ QUÁN',
    },
  },
  {
    id: 'com-tam-ba-ghien',
    dishName: 'Sườn Bì Chả Khổng Lồ',
    shopName: 'Cơm Tấm Ba Ghiền',
    address: 'Đặng Văn Ngữ, Phú Nhuận',
    district: 'Phú Nhuận',
    price: '85k',
    distance: '1.8km',
    openStatus: 'Đang mở',
    review: 'Miếng sườn che kín cái đĩa, ăn xong chiều ngủ gục khỏi bàn.',
    ownerSquad: 'q3',
    checkInCount: 27,
    photoUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=80',
    fallbackEmoji: '🍖',
    fallbackBg: '#FFD9C9',
    mapX: 38,
    mapY: 20,
    tags: ['No căng', 'Hội Q3 giữ'],
    topDishes: [
      { name: 'Sườn Bì Chả Đặc Biệt', price: '85k', verdict: 'Nên gọi · Bao no' },
      { name: 'Thêm Ốp La Lòng Đào', price: '10k', verdict: 'Dính cực kỳ' },
      { name: 'Sườn Không Giờ Cao Điểm', price: '65k', verdict: 'Đợi hơi lâu 12h' },
    ],
    voucher: {
      perk: 'Free 1 trứng ốp la + Canh rong biển',
      code: 'BAGHIEN-Q3-12',
      discountLabel: 'FREE TOPPING',
    },
  },
  {
    id: 'oc-oanh',
    dishName: 'Ốc Hương Rang Muối Ớt',
    shopName: 'Ốc Oanh',
    address: 'Vĩnh Khánh, Q4',
    district: 'Q4',
    price: '95k',
    distance: '2.4km',
    openStatus: 'Mở 16h–23h',
    review: 'Muối ớt cay xé lưỡi nhưng chấm bánh mì dính cực, tối nay kéo hội ra lật kèo.',
    ownerSquad: 'q10',
    checkInCount: 22,
    photoUrl: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=80',
    fallbackEmoji: '🐚',
    fallbackBg: '#DCEBFF',
    mapX: 74,
    mapY: 74,
    tags: ['Cay xé lưỡi', 'Kèo tối'],
    topDishes: [
      { name: 'Ốc Hương Rang Muối Ớt', price: '95k', verdict: 'Best seller Q4' },
      { name: 'Sò Điệp Nướng Mỡ Hành', price: '75k', verdict: 'Béo thơm nức' },
      { name: 'Bánh Mì Chấm Sốt', price: '10k', verdict: 'Bắt buộc phải gọi' },
    ],
    voucher: {
      perk: 'Tặng 2 ổ bánh mì nóng + Giảm 15k',
      code: 'OCOANH-Q4-99',
      discountLabel: '-15K KÈO TỐI',
    },
  },
  {
    id: 'banh-trang-chu-vien',
    dishName: 'Bánh Tráng Trộn Bò Khô Trứng Cút',
    shopName: 'Bánh Tráng Chú Viên',
    address: 'Nguyễn Thượng Hiền, Q3',
    district: 'Q3',
    price: '30k',
    distance: '400m',
    openStatus: 'Đang mở',
    review: 'Đứng xếp hàng 10 phút hơi nóng nhưng bò khô với hành phi thơm nức mũi.',
    ownerSquad: 'q3',
    checkInCount: 41,
    photoUrl: 'https://images.unsplash.com/photo-1541696490-8744a5dc0228?auto=format&fit=crop&w=900&q=80',
    fallbackEmoji: '🥗',
    fallbackBg: '#FFF0B8',
    mapX: 44,
    mapY: 48,
    tags: ['Ăn vặt Q3', 'Rẻ đỉnh'],
    topDishes: [
      { name: 'Bánh Tráng Trộn Full', price: '30k', verdict: 'Nên gọi · Cay vừa' },
      { name: 'Thêm Khô Bò + Trứng Cút', price: '10k', verdict: 'Rất đáng tiền' },
      { name: 'Trà Tắc Khổng Lồ', price: '15k', verdict: 'Giải ngán cực đã' },
    ],
    voucher: {
      perk: 'Mua 3 bịch tặng 1 ly trà tắc',
      code: 'CHUVIEN-Q3-03',
      discountLabel: 'TẶNG NƯỚC',
    },
  },
  {
    id: 'hu-tieu-muc',
    dishName: 'Hủ Tiếu Mực Tươi Giòn',
    shopName: 'Hủ Tiếu Mực Ông Già Cali',
    address: 'Tôn Thất Tùng, Q1',
    district: 'Q1',
    price: '60k',
    distance: '900m',
    openStatus: 'Đang mở',
    review: 'Mực tươi nhai sần sật, nước lèo thanh không bị gắt bột ngọt.',
    ownerSquad: 'thuduc',
    checkInCount: 15,
    photoUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80',
    fallbackEmoji: '🦑',
    fallbackBg: '#ECFFC0',
    mapX: 54,
    mapY: 57,
    tags: ['Nước thanh', 'Mực giòn'],
    topDishes: [
      { name: 'Hủ Tiếu Mực Đặc Biệt', price: '60k', verdict: 'Mực giòn tươi' },
      { name: 'Hủ Tiếu Khô Trộn', price: '60k', verdict: 'Nên thử nếu thèm đậm' },
      { name: 'Thêm Quẩy Giòn', price: '5k', verdict: 'Chấm nước lèo bá cháy' },
    ],
    voucher: {
      perk: 'Giảm 10% cho nhóm 3+ bạn',
      code: 'MUC-CALI-10',
      discountLabel: '-10% NHÓM 3',
    },
  },
  {
    id: 'mi-tron-co-giang',
    dishName: 'Mì Trộn Trứng Lòng Đào Xá Xíu',
    shopName: 'Mì Trộn Cô Giang',
    address: 'Cô Giang, Q1',
    district: 'Q1',
    price: '48k',
    distance: '1.1km',
    openStatus: 'Đang mở',
    review: 'Trứng lòng đào béo ngậy, xá xíu mềm, 48k no căng bụng sinh viên.',
    ownerSquad: 'q3',
    checkInCount: 18,
    photoUrl: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=900&q=80',
    fallbackEmoji: '🍳',
    fallbackBg: '#FFE4C4',
    mapX: 68,
    mapY: 58,
    tags: ['Giá sinh viên', 'Lòng đào'],
    topDishes: [
      { name: 'Mì Trộn Xá Xíu Lòng Đào', price: '48k', verdict: 'Nên gọi · Đỉnh nhất' },
      { name: 'Tóp Mỡ Giòn Rụm', price: '10k', verdict: 'Đừng quên gọi thêm' },
      { name: 'Sữa Đậu Nành Đá', price: '12k', verdict: 'Hợp bài buổi tối' },
    ],
    voucher: {
      perk: 'Tặng 1 chén tóp mỡ giòn miễn phí',
      code: 'COGIANG-48K',
      discountLabel: 'FREE TÓP MỠ',
    },
  },
  {
    id: 'che-mam-khanh-vy',
    dishName: 'Chè Mâm 16 Chén',
    shopName: 'Chè Mâm Khánh Vy',
    address: 'Sư Vạn Hạnh, Q10',
    district: 'Q10',
    price: '120k (nhóm 4)',
    distance: '1.9km',
    openStatus: 'Mở 15h–22h',
    review: 'Đi 4 đứa gọi 1 mâm chia ra có 30k/người, thử hết từ chè bà ba tới xôi chè.',
    ownerSquad: 'q10',
    checkInCount: 31,
    photoUrl: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=80',
    fallbackEmoji: '🍧',
    fallbackBg: '#E6E0FF',
    mapX: 25,
    mapY: 62,
    tags: ['Đi nhóm 4', 'Ngọt vừa'],
    topDishes: [
      { name: 'Mâm Chè 16 Chén', price: '120k', verdict: 'Đi 4 đứa siêu lời' },
      { name: 'Chè Khúc Bạch', price: '22k', verdict: 'Mát lạnh, ít ngọt' },
      { name: 'Xôi Chè Trôi Nước', price: '20k', verdict: 'Đừng gọi nếu đã no' },
    ],
    voucher: {
      perk: 'Giảm 20k cho Mâm 16 chén',
      code: 'CHEMAM-Q10-20',
      discountLabel: '-20K / MÂM',
    },
  },
  {
    id: 'tra-sua-hem-284',
    dishName: 'Trà Sữa Ô Long Nướng Trân Châu',
    shopName: 'Quán Trà Hẻm 284',
    address: 'Lê Văn Sỹ, Q3',
    district: 'Q3',
    price: '38k',
    distance: '350m',
    openStatus: 'Đang mở',
    review: 'Trà đậm vị không bị ngọt gắt, chụp 1 tấm là làm chủ quán ngay.',
    ownerSquad: 'none',
    checkInCount: 2,
    photoUrl: 'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=900&q=80',
    fallbackEmoji: '🧋',
    fallbackBg: '#F4DFC8',
    mapX: 30,
    mapY: 36,
    tags: ['Chưa ai cắm!', 'Cần 1 tấm'],
    topDishes: [
      { name: 'Ô Long Nướng Trân Châu', price: '38k', verdict: 'Nên gọi · Ít đá 50% đường' },
      { name: 'Trà Lài Đác Thơm', price: '35k', verdict: 'Giải nhiệt trưa nắng' },
      { name: 'Bánh Flan Caramen', price: '15k', verdict: 'Béo vừa không ngán' },
    ],
    voucher: {
      perk: 'Up size L miễn phí cho chủ quán mới',
      code: 'HEM284-UP-L',
      discountLabel: 'FREE UP SIZE',
    },
  },
];

export const INITIAL_WAR_LOGS: Record<string, WarLogEntry[]> = {
  'bun-bo-dong-ba': [
    {
      id: 'w1',
      time: '11:42',
      actor: 'Huy Flash',
      squadId: 'thuduc',
      action: 'cướp cờ từ Hội Q3',
      xpText: '+180 XP',
    },
    {
      id: 'w2',
      time: 'Hôm qua',
      actor: 'Minh Béo',
      squadId: 'q3',
      action: 'cắm đũa giữ quán',
      xpText: '+120 XP',
    },
    {
      id: 'w3',
      time: '2 ngày trước',
      actor: 'Linh Matcha',
      squadId: 'q3',
      action: 'lập chuỗi Food Tour Q1',
      xpText: '+200 XP',
    },
  ],
  'com-tam-ba-ghien': [
    {
      id: 'w4',
      time: '10:15',
      actor: 'Minh Béo',
      squadId: 'q3',
      action: 'phòng thủ thành công',
      xpText: '+150 XP',
    },
    {
      id: 'w5',
      time: 'Hôm qua',
      actor: 'Bạn (Khang)',
      squadId: 'q3',
      action: 'cắm đũa sáng sớm',
      xpText: '+120 XP',
    },
  ],
  'oc-oanh': [
    {
      id: 'w6',
      time: '21:10',
      actor: 'Bình Ốc',
      squadId: 'q10',
      action: 'bao sân Vĩnh Khánh',
      xpText: '+220 XP',
    },
    {
      id: 'w7',
      time: '2 ngày trước',
      actor: 'Vy Chốt Đơn',
      squadId: 'q3',
      action: 'thăm dò nhưng chưa kịp lật',
      xpText: '+60 XP',
    },
  ],
};

export const INITIAL_FEED_POSTS: FeedPost[] = [
  {
    id: 'p1',
    spotId: 'bun-bo-dong-ba',
    authorName: 'Huy Flash',
    authorAvatar: '⚡',
    squadId: 'thuduc',
    photoUrl: INITIAL_SPOTS[0].photoUrl,
    caption: 'Team Thủ Đức đang gáy ở quán này — qua cướp cờ liền!',
    ratingTag: 'CỰC DÍNH',
    timestamp: '12 phút trước',
    reactions: { '🔥': 14, '🤤': 9, '🌶️': 6 },
  },
  {
    id: 'p2',
    spotId: 'com-tam-ba-ghien',
    authorName: 'Minh Béo',
    authorAvatar: '🐻',
    squadId: 'q3',
    photoUrl: INITIAL_SPOTS[1].photoUrl,
    caption: 'Miếng sườn che kín mặt tôi luôn rồi mấy ní ơi.',
    ratingTag: 'NO CĂNG',
    timestamp: '48 phút trước',
    reactions: { '🔥': 21, '🤤': 16, '👏': 8 },
  },
  {
    id: 'p3',
    spotId: 'banh-trang-chu-vien',
    authorName: 'Linh Matcha',
    authorAvatar: '🍵',
    squadId: 'q3',
    photoUrl: INITIAL_SPOTS[3].photoUrl,
    caption: 'Hành phi thơm nức mũi, chiều nay giữ vững cứ điểm Q3!',
    ratingTag: 'RẺ ĐỈNH',
    timestamp: '2 giờ trước',
    reactions: { '🔥': 12, '🤤': 11, '🌶️': 5 },
  },
  {
    id: 'p4',
    spotId: 'oc-oanh',
    authorName: 'Bình Ốc',
    authorAvatar: '🎪',
    squadId: 'q10',
    photoUrl: INITIAL_SPOTS[2].photoUrl,
    caption: 'Vĩnh Khánh tối nay Q10 bao sân nhé, ai dám qua lật kèo?',
    ratingTag: 'CAY XÉ LƯỠI',
    timestamp: '3 giờ trước',
    reactions: { '🔥': 18, '🌶️': 14, '😂': 4 },
  },
];

export const SIMULATED_TOASTS = [
  '⚡ Minh Béo vừa thả 🔥 vào tô Bún Bò Đông Ba',
  '🌶️ Linh Matcha vừa quẹt CHỐT ĐƠN ở Cơm Tấm Ba Ghiền',
  '🎪 Gánh Xiếc Q10 đang dọa cướp cờ ở Ốc Oanh Q4!',
  '🔥 Vy Chốt Đơn rủ: "12h đi ăn Bún Bò hông?"',
];
