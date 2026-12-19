import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Map, RotateCcw, Share2, Sparkles } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SQUADS } from '../data/saigonData';
import { StoryVictoryModal } from '../components/StoryVictoryModal';
import { sfx } from '../utils/sfx';

interface StickerCatalogItem {
  id: string;
  label: string;
  emoji: string;
  criteria: string;
  color: string;
  unlockedWhen: (ctx: {
    level: number;
    territories: number;
    matchedCount: number;
    hasSticker: (id: string) => boolean;
  }) => boolean;
}

const STICKER_CATALOG: StickerCatalogItem[] = [
  {
    id: 'tho-dia-q3',
    label: 'Thổ Địa Hẻm Q3',
    emoji: '🥢',
    criteria: 'Mở khóa mặc định',
    color: '#FFD426',
    unlockedWhen: () => true,
  },
  {
    id: 'thanh-cuop-co',
    label: 'Thánh Cướp Cờ Q1',
    emoji: '🚩',
    criteria: 'Lên LV.13',
    color: '#FF451C',
    unlockedWhen: ({ level, hasSticker }) => level >= 13 || hasSticker('s-cay-q1'),
  },
  {
    id: 'trum-chot-keo',
    label: 'Trùm Chốt Kèo',
    emoji: '⚡',
    criteria: 'Trùng kèo 4/4',
    color: '#C8F526',
    unlockedWhen: ({ matchedCount }) => matchedCount > 0,
  },
  {
    id: 'bung-thep-dem',
    label: 'Bụng Thép Ăn Đêm',
    emoji: '🌙',
    criteria: 'Check-in sau 22h',
    color: '#2563EB',
    unlockedWhen: () => false,
  },
  {
    id: 'ot-sieu-cay',
    label: 'Tem Ớt Siêu Cay',
    emoji: '🌶️',
    criteria: 'Lật kèo 1 quán địch',
    color: '#FF451C',
    unlockedWhen: ({ hasSticker, territories }) => hasSticker('s-cay-q1') || territories >= 4,
  },
  {
    id: 'ca-map-san-deal',
    label: 'Cá Mập Săn Deal',
    emoji: '💸',
    criteria: 'Ăn 5 quán dưới 50k',
    color: '#E7E0D2',
    unlockedWhen: () => false,
  },
];

export function ProfileView() {
  const { user, spots, matchedSpotIds, resetDemo } = useAppState();
  const squad = SQUADS[user.squadId];
  const ownedCount = spots.filter((s) => s.ownerSquad === user.squadId).length;
  const xpPercent = Math.min(100, Math.round((user.xp / user.xpToNext) * 100));
  const isVipLevel = user.level >= 13;

  // Bonus Google Review Sync mock scan state
  const [syncState, setSyncState] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [storyOpen, setStoryOpen] = useState(false);

  const handleGoogleSync = () => {
    if (syncState !== 'idle') return;
    sfx.playXpTick();
    setSyncState('scanning');
    window.setTimeout(() => {
      sfx.playMatchFanfare();
      setSyncState('done');
    }, 1500);
  };

  return (
    <div className="space-y-3.5 pb-4">
      <div>
        <p className="text-xs font-bold text-[#57534E]">Thẻ thành viên VIP · Sài Gòn</p>
        <h1 className="font-display font-extrabold text-[26px] leading-[1.08] text-[#141414]">
          Hộ Chiếu Ăn Uống
        </h1>
      </div>

      {/* VIP Saigon Street-Food Passport Card */}
      <motion.div
        layout
        className={`zine-card p-4 relative overflow-hidden ${
          isVipLevel ? 'bg-[#FFF7D6] border-[3px] border-[#FF451C]' : 'bg-[#FFFDF8]'
        }`}
      >
        {/* Corner Passport Stamp */}
        <div
          className={`zine-sticker absolute -top-2 -right-2 px-3 py-1 rounded-bl-2xl rounded-tr-[20px] font-mono-num text-[11px] rotate-2 ${
            isVipLevel ? 'bg-[#FF451C] text-[#FFFDF8]' : 'bg-[#FFD426] text-[#141414]'
          }`}
        >
          {isVipLevel ? '★ VIP LV.13' : `PASSPORT · LV.${user.level}`}
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`w-16 h-16 rounded-[20px] border-[3px] border-[#141414] flex items-center justify-center text-3xl shadow-[3px_3px_0px_#141414] shrink-0 ${
              isVipLevel ? 'ring-2 ring-[#C8F526] ring-offset-2' : ''
            }`}
            style={{ backgroundColor: squad.color }}
          >
            {isVipLevel ? '👑' : '🌶️'}
          </div>

          <div className="min-w-0 flex-1 pr-6">
            <h2 className="font-display font-extrabold text-xl leading-tight truncate">
              {user.name}
            </h2>
            <p className="text-xs font-extrabold text-[#FF451C] mt-0.5 truncate">
              {user.title}
            </p>
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-extrabold border border-[#141414]"
                style={{ backgroundColor: squad.color, color: squad.textColor }}
              >
                {squad.flag} {squad.shortName}
              </span>
              <span className="bg-[#C8F526] border border-[#141414] px-2 py-0.5 rounded-full text-[10px] font-mono-num">
                🔥 {user.streak} ngày
              </span>
            </div>
          </div>
        </div>

        {/* Animated XP Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] font-mono-num mb-1">
            <span>LV.{user.level}</span>
            <span>
              {user.xp} / {user.xpToNext} XP
            </span>
          </div>
          <div className="w-full h-3.5 rounded-full border-2 border-[#141414] bg-[#E7E0D2] overflow-hidden">
            <motion.div
              className="h-full bg-[#C8F526]"
              initial={false}
              animate={{ width: `${xpPercent}%` }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            />
          </div>
        </div>
      </motion.div>

      {/* 3 Neo-Brutalist Stats Mini-Cards */}
      <div className="grid grid-cols-3 gap-2">
        <div className="zine-card p-2.5 text-center rounded-[18px]">
          <div className="font-display font-extrabold text-2xl leading-none text-[#FF451C]">
            {ownedCount}
          </div>
          <div className="text-[10px] font-bold text-[#57534E] mt-1 leading-tight">
            Quán đang giữ
          </div>
        </div>
        <div className="zine-card p-2.5 text-center rounded-[18px]">
          <div className="font-display font-extrabold text-2xl leading-none text-[#141414]">
            {user.totalCheckIns}
          </div>
          <div className="text-[10px] font-bold text-[#57534E] mt-1 leading-tight">
            Món đã cắm đũa
          </div>
        </div>
        <div className="zine-card p-2.5 text-center rounded-[18px]">
          <div className="font-display font-extrabold text-2xl leading-none text-[#2563EB]">
            {matchedSpotIds.length}
          </div>
          <div className="text-[10px] font-bold text-[#57534E] mt-1 leading-tight">
            Kèo đã chốt
          </div>
        </div>
      </div>

      {/* Trophy Sticker Sheet */}
      <div className="space-y-2">
        <h3 className="font-display font-extrabold text-base flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#FF451C]" strokeWidth={2.6} />
          Bộ Sưu Tập Tem & Danh Hiệu
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          {STICKER_CATALOG.map((item, idx) => {
            const unlocked = item.unlockedWhen({
              level: user.level,
              territories: ownedCount,
              matchedCount: matchedSpotIds.length,
              hasSticker: (id) => user.unlockedStickers.some((s) => s.id === id),
            });
            const tilt = idx % 2 === 0 ? '-rotate-1' : 'rotate-1';
            const darkBg = item.color === '#2563EB' || item.color === '#FF451C';

            return (
              <div
                key={item.id}
                className={`rounded-[18px] p-2.5 flex items-center gap-2 border-2 ${
                  unlocked
                    ? `border-[#141414] shadow-[3px_3px_0px_#141414] ${tilt}`
                    : 'border-dashed border-[#141414]/45 bg-[#EAE2D3]/65 opacity-75 grayscale'
                }`}
                style={unlocked ? { backgroundColor: item.color } : undefined}
              >
                <span className="text-2xl leading-none shrink-0">{item.emoji}</span>
                <div className="min-w-0">
                  <div
                    className={`font-display font-extrabold text-xs leading-tight truncate ${
                      unlocked && darkBg ? 'text-[#FFFDF8]' : 'text-[#141414]'
                    }`}
                  >
                    {item.label}
                  </div>
                  <div
                    className={`text-[9.5px] font-bold mt-0.5 truncate ${
                      unlocked && darkBg ? 'text-[#FFFDF8]/85' : 'text-[#57534E]'
                    }`}
                  >
                    {unlocked ? '✓ Đã mở khóa' : item.criteria}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bonus Teaser Card — Google Review Sync Preview */}
      <div className="zine-card receipt-edge-bottom p-3.5 bg-[#FFFDF8]">
        <div className="flex items-start gap-2.5">
          <div className="zine-sticker w-10 h-10 rounded-xl bg-[#2563EB] text-[#FFFDF8] flex items-center justify-center shrink-0">
            <Map className="w-5 h-5" strokeWidth={2.5} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-display font-extrabold text-sm leading-tight">
              Nhập lịch sử Review Google Maps → Nhận ngay XP khởi đầu
            </div>
            <p className="text-[11px] font-semibold text-[#57534E] mt-0.5">
              Bản xem trước đồng bộ dấu chân ăn uống (chỉ demo giao diện).
            </p>
          </div>
        </div>

        {syncState === 'idle' && (
          <button
            type="button"
            onClick={handleGoogleSync}
            className="zine-btn mt-3 w-full bg-[#C8F526] text-[#141414] py-2.5 min-h-[44px] font-display font-extrabold text-xs cursor-pointer"
          >
            Quét thử Review Google Maps
          </button>
        )}

        {syncState === 'scanning' && (
          <div className="mt-3 bg-[#F7F1E5] border-2 border-[#141414] rounded-xl px-3 py-2.5 text-xs font-mono-num flex items-center justify-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF451C] animate-ping" />
            <span>CHỜ XÍU... Đang quét TP.HCM</span>
          </div>
        )}

        {syncState === 'done' && (
          <div className="mt-3 bg-[#C8F526] border-2 border-[#141414] rounded-xl px-3 py-2.5 text-xs font-extrabold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2.7} />
            <span>
              Tìm thấy 23 review quán ăn tại TP.HCM · Đã quy đổi thành khởi điểm LV.12!
            </span>
          </div>
        )}
      </div>

      {/* Share Story Card button */}
      <button
        type="button"
        onClick={() => {
          sfx.playPop(2);
          setStoryOpen(true);
        }}
        className="zine-btn w-full bg-[#FF451C] text-[#FFFDF8] py-3 min-h-[46px] font-display font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
      >
        <Share2 className="w-4 h-4" strokeWidth={2.6} />
        <span>📸 Xuất thẻ khoe Story IG/Locket</span>
      </button>

      {/* Presenter Utility Footer */}
      <button
        type="button"
        onClick={resetDemo}
        className="zine-btn w-full bg-[#FFD426] text-[#141414] py-3 min-h-[46px] font-display font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" strokeWidth={2.6} />
        <span>Reset dữ liệu Demo về ban đầu</span>
      </button>

      <StoryVictoryModal isOpen={storyOpen} onClose={() => setStoryOpen(false)} />
    </div>
  );
}
