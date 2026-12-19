import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Camera, Flag, MapPin, Zap } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { FeedPost, SQUADS, Spot } from '../data/saigonData';
import { FoodImage } from '../components/FoodImage';
import { sfx } from '../utils/sfx';

type FilterId = 'all' | 'cheap' | 'near' | 'contested' | 'unclaimed';

interface FilterDef {
  id: FilterId;
  label: string;
}

const FILTERS: FilterDef[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'cheap', label: 'Dưới 50k 💸' },
  { id: 'near', label: 'Gần bạn <1km 📍' },
  { id: 'contested', label: 'Đang bị cướp cờ 🚩' },
  { id: 'unclaimed', label: 'Quán hoang 🏴' },
];

const REACTION_DEFS = [
  { emoji: '🔥', label: 'Ngon xỉu' },
  { emoji: '🤤', label: 'Thèm ngang' },
  { emoji: '🚩', label: 'Qua cướp cờ' },
  { emoji: '💸', label: 'Hơi chát' },
] as const;

interface FlyingParticle {
  id: string;
  emoji: string;
  startX: number;
  driftX: number;
  targetY: number;
  rotate: number;
  scale: number;
  duration: number;
}

function parsePriceK(price: string): number {
  const m = price.match(/(\d+)\s*k/i);
  if (!m) return 999;
  const num = Number(m[1]);
  if (price.includes('nhóm 4')) return Math.round(num / 4);
  return num;
}

function parseDistanceMeters(distance: string): number {
  if (distance.includes('km')) {
    const num = parseFloat(distance.replace('km', ''));
    return Number.isNaN(num) ? 9999 : num * 1000;
  }
  const num = parseFloat(distance.replace('m', ''));
  return Number.isNaN(num) ? 9999 : num;
}

interface DishFeedCardProps {
  post: FeedPost;
  spot: Spot;
  onCaptureSpot: (spotId: string) => void;
  onOpenSpotDetail: (spotId: string) => void;
}

function DishFeedCard({ post, spot, onCaptureSpot, onOpenSpotDetail }: DishFeedCardProps) {
  const { user, addReaction } = useAppState();
  const squad = SQUADS[spot.ownerSquad];
  const isRivalOrUnclaimed = spot.ownerSquad !== user.squadId;

  const [particles, setParticles] = useState<FlyingParticle[]>([]);
  const [bouncingEmoji, setBouncingEmoji] = useState<string | null>(null);
  const comboRef = useRef<{ count: number; lastTap: number }>({ count: 0, lastTap: 0 });

  const handleReactionTap = (emoji: string, idx: number) => {
    const now = Date.now();
    if (now - comboRef.current.lastTap < 900) {
      comboRef.current.count = Math.min(comboRef.current.count + 1, 14);
    } else {
      comboRef.current.count = 0;
    }
    comboRef.current.lastTap = now;

    addReaction(post.id, emoji, comboRef.current.count);

    // Bounce pill with squash-and-stretch
    setBouncingEmoji(emoji);
    window.setTimeout(() => {
      setBouncingEmoji((prev) => (prev === emoji ? null : prev));
    }, 220);

    // Spawn 3-5 randomized floating emoji particles shooting upward over the photo
    const count = 3 + Math.floor(Math.random() * 3);
    const laneCenter = 14 + idx * 24; // % across card width
    const spawned: FlyingParticle[] = Array.from({ length: count }).map((_, i) => ({
      id: `${now}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      emoji,
      startX: laneCenter + (Math.random() * 14 - 7),
      driftX: Math.random() * 76 - 38,
      targetY: -(130 + Math.random() * 120),
      rotate: Math.random() * 54 - 27,
      scale: 0.9 + Math.random() * 0.65,
      duration: 0.72 + Math.random() * 0.32,
    }));

    setParticles((prev) => [...prev.slice(-18), ...spawned]);
    window.setTimeout(() => {
      const ids = new Set(spawned.map((p) => p.id));
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 1150);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className="zine-card overflow-visible relative"
    >
      {/* Floating Emoji Particles Layer */}
      <div className="pointer-events-none absolute inset-x-0 top-0 bottom-16 overflow-visible z-30">
        <AnimatePresence>
          {particles.map((p) => (
            <motion.span
              key={p.id}
              initial={{
                opacity: 1,
                scale: 0.35,
                x: 0,
                y: 0,
                rotate: 0,
              }}
              animate={{
                opacity: [1, 1, 0],
                scale: [0.5, p.scale, p.scale * 0.9],
                x: p.driftX,
                y: p.targetY,
                rotate: p.rotate,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: p.duration, ease: [0.22, 1, 0.36, 1] }}
              style={{
                left: `${p.startX}%`,
                bottom: '12px',
              }}
              className="absolute text-2xl select-none drop-shadow-[2px_2px_0px_#141414]"
            >
              {p.emoji}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      <div className="p-2.5">
        {/* Big Candid Food Photo (~60% of card) — tap to open Spot Detail Drawer */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            sfx.playPop(0);
            onOpenSpotDetail(spot.id);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenSpotDetail(spot.id);
            }
          }}
          className="relative aspect-[4/3] w-full rounded-[18px] overflow-hidden border-2 border-[#141414] bg-[#FFE0B5] cursor-pointer"
        >
          <FoodImage
            src={post.photoUrl || spot.photoUrl}
            alt={spot.dishName}
            fallbackEmoji={spot.fallbackEmoji}
            fallbackBg={spot.fallbackBg}
            className="w-full h-full object-cover"
          />

          {/* Top-left: Squad Ownership Ribbon */}
          <div
            className="zine-sticker absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full flex items-center gap-1.5 -rotate-2 max-w-[66%]"
            style={{ backgroundColor: squad.color, color: squad.textColor }}
          >
            {isRivalOrUnclaimed && (
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-current" />
              </span>
            )}
            <span className="text-[10.5px] font-extrabold leading-tight truncate">
              {spot.ownerSquad === 'none'
                ? '🏳️ Quán Hoang · Chưa ai cắm!'
                : spot.ownerSquad === user.squadId
                  ? `${squad.flag} ${squad.name} đang giữ`
                  : `${squad.flag} ${squad.shortName} đang chiếm`}
            </span>
          </div>

          {/* Top-right: Price & Distance Mono Tag */}
          <div className="zine-sticker absolute top-2.5 right-2.5 bg-[#FFD426] text-[#141414] px-2 py-1 rounded-lg font-mono-num text-[11px] rotate-2 shrink-0">
            {spot.price} · {spot.distance}
          </div>

          {/* Bottom-left: Authenticity Badge */}
          <div className="zine-sticker absolute bottom-2.5 left-2.5 bg-[#141414] text-[#FFFDF8] px-2.5 py-1 rounded-full flex items-center gap-1.5 text-[10px] font-bold tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C8F526] animate-pulse" />
            <Camera className="w-3 h-3 text-[#C8F526]" strokeWidth={2.5} />
            <span>CHỤP TẠI CHỖ · {post.timestamp}</span>
          </div>

          {/* Live Capture Stamp */}
          {post.isLiveCapture && (
            <div className="zine-sticker absolute bottom-2.5 right-2.5 bg-[#FF451C] text-[#FFFDF8] px-2 py-0.5 rounded-md font-display font-extrabold text-[10px] uppercase rotate-3">
              VỪA LẬT KÈO!
            </div>
          )}
        </div>

        {/* Dish-First Info */}
        <div className="mt-3 px-0.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-[20px] leading-[1.15] text-[#141414]">
                {spot.dishName}
              </h2>
              <p className="mt-1 flex items-center gap-1 text-xs font-bold text-[#57534E]">
                <MapPin className="w-3.5 h-3.5 text-[#FF451C] shrink-0" strokeWidth={2.5} />
                <span className="truncate">
                  {spot.shopName} · {spot.district}
                </span>
              </p>
            </div>
            <span className="zine-sticker shrink-0 bg-[#FFFDF8] text-[#141414] px-2 py-0.5 rounded-lg text-[10px] font-extrabold rotate-1">
              {post.ratingTag}
            </span>
          </div>

          {/* Tilted Speech Bubble Quote */}
          <div className="mt-2.5 flex items-start gap-2">
            <div
              className="w-8 h-8 rounded-full border-2 border-[#141414] shadow-[2px_2px_0px_#141414] flex items-center justify-center text-base shrink-0 mt-0.5"
              style={{ backgroundColor: SQUADS[post.squadId].color }}
              title={post.authorName}
            >
              {post.authorAvatar}
            </div>
            <div className="flex-1 bg-[#F7F1E5] border-2 border-[#141414] rounded-2xl rounded-tl-sm px-3 py-2 -rotate-[0.6deg] shadow-[2px_2px_0px_#141414]">
              <p className="text-[13px] font-semibold leading-[1.4] text-[#141414]">
                “{post.caption}”
              </p>
              <span className="block mt-1 text-[10.5px] font-bold text-[#57534E]">
                — {post.authorName} · {spot.openStatus}
              </span>
            </div>
          </div>

          {/* Social Proof Overlapping Avatars */}
          <div className="mt-2.5 flex items-center gap-2">
            <div className="flex -space-x-2">
              <span className="w-6 h-6 rounded-full border-2 border-[#141414] bg-[#C8F526] text-[11px] flex items-center justify-center">
                🍵
              </span>
              <span className="w-6 h-6 rounded-full border-2 border-[#141414] bg-[#FFD426] text-[11px] flex items-center justify-center">
                🐻
              </span>
              <span className="w-6 h-6 rounded-full border-2 border-[#141414] bg-[#FF451C] text-[11px] flex items-center justify-center">
                🌶️
              </span>
            </div>
            <p className="text-[11px] font-bold text-[#57534E]">
              Linh Matcha và {Math.max(2, spot.checkInCount % 6 + 2)} bạn khác đã ăn tuần này
            </p>
          </div>

          {/* WOW MOMENT #1 — Physics Flying Reactions Bar */}
          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {REACTION_DEFS.map(({ emoji, label }, idx) => {
              const count = post.reactions[emoji] ?? 0;
              const isBouncing = bouncingEmoji === emoji;
              return (
                <motion.button
                  key={emoji}
                  type="button"
                  onClick={() => handleReactionTap(emoji, idx)}
                  animate={
                    isBouncing
                      ? { scale: [1, 0.84, 1.18, 1], rotate: [0, -4, 3, 0] }
                      : { scale: 1, rotate: 0 }
                  }
                  transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                  className="zine-btn bg-[#FFFDF8] hover:bg-[#FFF6DA] px-1 py-1.5 rounded-xl min-h-[46px] flex flex-col items-center justify-center cursor-pointer select-none"
                  aria-label={`${label}: ${count}`}
                >
                  <div className="flex items-center gap-0.5 leading-none">
                    <span className="text-[15px]">{emoji}</span>
                    <span className="font-mono-num text-[11px] text-[#141414]">{count}</span>
                  </div>
                  <span className="text-[9px] font-bold text-[#57534E] leading-tight mt-0.5 truncate max-w-full">
                    {label}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Rival / Unclaimed Capture CTA */}
          {isRivalOrUnclaimed && (
            <button
              type="button"
              onClick={() => {
                sfx.playShutter();
                onCaptureSpot(spot.id);
              }}
              className="zine-btn mt-3 w-full bg-[#FF451C] text-[#FFFDF8] px-3 py-2.5 min-h-[46px] rounded-[16px] font-display font-extrabold text-[14px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Flag className="w-4 h-4 shrink-0" strokeWidth={2.7} />
              <span>
                {spot.ownerSquad === 'none'
                  ? 'Cắm cờ đầu tiên (+220 XP)'
                  : 'Cướp cờ quán này (+220 XP)'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.7} />
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

interface FeedViewProps {
  onCaptureSpot: (spotId: string) => void;
  onOpenSpotDetail: (spotId: string) => void;
}

const BUDGET_CHIPS = [
  { id: 'under40', label: 'Dưới 40k' },
  { id: '50to80', label: '50k–80k' },
  { id: 'splurge', label: 'Chơi lớn' },
] as const;

const TIME_CHIPS = [
  { id: 'walk10', label: 'Đi bộ 10p' },
  { id: 'ride15', label: 'Chạy xe 15p' },
  { id: 'chill', label: 'Ăn tối chill' },
] as const;

export function FeedView({ onCaptureSpot, onOpenSpotDetail }: FeedViewProps) {
  const { user, spots, feedPosts } = useAppState();
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');

  // "Đói Gấp" instant picker state
  const [quickOpen, setQuickOpen] = useState(false);
  const [budgetPick, setBudgetPick] = useState<string>('50to80');
  const [timePick, setTimePick] = useState<string>('ride15');
  const [spinning, setSpinning] = useState(false);
  const [pickedSpot, setPickedSpot] = useState<Spot | null>(null);
  const [spinLabel, setSpinLabel] = useState<string>('');

  const handleSpinQuickPick = () => {
    if (spinning) return;
    const pool = spots.filter((s) => {
      const price = parsePriceK(s.price);
      const dist = parseDistanceMeters(s.distance);
      const okBudget =
        budgetPick === 'under40'
          ? price <= 45
          : budgetPick === '50to80'
            ? price >= 45 && price <= 90
            : true;
      const okTime =
        timePick === 'walk10'
          ? dist <= 1000
          : timePick === 'ride15'
            ? dist <= 2000
            : true;
      return okBudget && okTime;
    });
    const finalPool = pool.length > 0 ? pool : spots;

    setSpinning(true);
    setPickedSpot(null);
    let ticks = 0;
    const interval = window.setInterval(() => {
      ticks += 1;
      const rnd = finalPool[Math.floor(Math.random() * finalPool.length)];
      setSpinLabel(rnd.dishName);
      sfx.playXpTick();
      if (ticks >= 9) {
        window.clearInterval(interval);
        const winner = finalPool[Math.floor(Math.random() * finalPool.length)];
        setPickedSpot(winner);
        setSpinning(false);
        sfx.playMatchFanfare();
      }
    }, 95);
  };

  const feedItems = useMemo(() => {
    // Combine existing feed posts with any spot not yet represented (for filter completeness)
    const seen = new Set(feedPosts.map((p) => p.spotId));
    const syntheticPosts: FeedPost[] = spots
      .filter((s) => !seen.has(s.id))
      .map((s) => ({
        id: `spot-card-${s.id}`,
        spotId: s.id,
        authorName: s.ownerSquad === 'none' ? 'Thổ địa Q3' : SQUADS[s.ownerSquad].members[0] ?? 'Hội Bạn',
        authorAvatar: SQUADS[s.ownerSquad].flag,
        squadId: s.ownerSquad,
        photoUrl: s.photoUrl,
        caption: s.review,
        ratingTag: s.tags[0] ?? 'ĐÁNG THỬ',
        timestamp: 'Hôm nay',
        reactions: { '🔥': 6, '🤤': 4, '🚩': s.ownerSquad === 'none' ? 8 : 3, '💸': 1 },
      }));

    const combined = [...feedPosts, ...syntheticPosts];

    return combined
      .map((post) => {
        const spot = spots.find((s) => s.id === post.spotId);
        return spot ? { post, spot } : null;
      })
      .filter((item): item is { post: FeedPost; spot: Spot } => item !== null)
      .filter(({ spot }) => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'cheap') return parsePriceK(spot.price) <= 50;
        if (activeFilter === 'near') return parseDistanceMeters(spot.distance) < 1000;
        if (activeFilter === 'contested')
          return spot.ownerSquad !== user.squadId && spot.ownerSquad !== 'none';
        if (activeFilter === 'unclaimed') return spot.ownerSquad === 'none';
        return true;
      });
  }, [activeFilter, feedPosts, spots, user.squadId]);

  return (
    <div className="space-y-3.5 pb-4">
      {/* Greeting Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-[#57534E]">11:55 rồi · Bụng réo chưa?</p>
          <h1 className="font-display font-extrabold text-[26px] leading-[1.08] text-[#141414]">
            Món Hot Hôm Nay
          </h1>
        </div>
        <div className="zine-sticker bg-[#C8F526] text-[#141414] px-2.5 py-1 rounded-full text-xs font-mono-num rotate-2 shrink-0 flex items-center gap-1">
          <span>🔥</span>
          <span>{user.streak} ngày</span>
        </div>
      </div>

      {/* Horizontal Filter Strip */}
      <div
        className="flex gap-2 overflow-x-auto no-scrollbar py-1 -mx-3 px-3"
        role="tablist"
        aria-label="Lọc món ăn"
      >
        {FILTERS.map((f) => {
          const active = activeFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                sfx.playPop(active ? 2 : 0);
                setActiveFilter(f.id);
              }}
              className={`zine-btn shrink-0 px-3.5 py-2 rounded-full text-xs font-extrabold min-h-[44px] flex items-center cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#141414] text-[#C8F526] -rotate-1'
                  : 'bg-[#FFFDF8] text-[#141414]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* "Đói Gấp" Quick Solver Banner */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => {
            sfx.playPop(quickOpen ? 0 : 2);
            setQuickOpen((o) => !o);
          }}
          className="zine-btn w-full bg-[#141414] text-[#C8F526] px-3 py-2.5 min-h-[46px] rounded-[16px] font-display font-extrabold text-xs flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#FFD426]" strokeWidth={2.7} />
            <span>⚡ ĐÓI QUÁ? CHỌN NHANH TRONG 3 GIÂY</span>
          </span>
          <span className="font-mono-num text-[10px] bg-[#FF451C] text-[#FFFDF8] px-2 py-0.5 rounded-full">
            {quickOpen ? 'ẨN' : 'MỞ'}
          </span>
        </button>

        <AnimatePresence>
          {quickOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="zine-card p-3 bg-[#FFF7D6] space-y-2.5">
                <div className="grid grid-cols-3 gap-1.5">
                  {BUDGET_CHIPS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        sfx.playPop(0);
                        setBudgetPick(b.id);
                      }}
                      className={`min-h-[40px] rounded-xl text-[11px] font-extrabold border-2 border-[#141414] cursor-pointer ${
                        budgetPick === b.id ? 'bg-[#FFD426]' : 'bg-[#FFFDF8]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {TIME_CHIPS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        sfx.playPop(1);
                        setTimePick(t.id);
                      }}
                      className={`min-h-[40px] rounded-xl text-[11px] font-extrabold border-2 border-[#141414] cursor-pointer ${
                        timePick === t.id ? 'bg-[#C8F526]' : 'bg-[#FFFDF8]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleSpinQuickPick}
                  className="zine-btn w-full bg-[#FF451C] text-[#FFFDF8] py-2.5 min-h-[44px] font-display font-extrabold text-sm cursor-pointer"
                >
                  {spinning ? `Đang quay: ${spinLabel}...` : '🎲 Quay món cho tao!'}
                </button>

                {pickedSpot && !spinning && (
                  <div className="bg-[#FFFDF8] border-2 border-[#141414] rounded-2xl p-2.5 flex items-center justify-between gap-2 shadow-[2px_2px_0px_#141414]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-2xl">{pickedSpot.fallbackEmoji}</span>
                      <div className="min-w-0">
                        <div className="font-display font-extrabold text-xs truncate">
                          {pickedSpot.dishName}
                        </div>
                        <div className="text-[10px] font-bold text-[#57534E] truncate">
                          {pickedSpot.shopName} · {pickedSpot.price} · {pickedSpot.distance}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playPop(2);
                        onOpenSpotDetail(pickedSpot.id);
                      }}
                      className="zine-btn shrink-0 bg-[#C8F526] text-[#141414] px-2.5 py-1.5 rounded-xl text-[10.5px] font-extrabold min-h-[38px] cursor-pointer"
                    >
                      Chốt đi ăn
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Feed Cards */}
      {feedItems.length === 0 ? (
        <div className="border-2 border-dashed border-[#141414] bg-[#FFFDF8] rounded-[24px] p-6 text-center">
          <p className="text-4xl mb-2">🏴</p>
          <h2 className="font-display font-extrabold text-lg">Quán Hoang đã hết sạch!</h2>
          <p className="text-xs font-semibold text-[#57534E] mt-1">
            Hội bạn cắm cờ nhanh quá trời. Bấm về “Tất cả” để săn kèo khác nha.
          </p>
          <button
            type="button"
            onClick={() => {
              sfx.playPop(1);
              setActiveFilter('all');
            }}
            className="zine-btn mt-4 bg-[#FFD426] text-[#141414] px-4 py-2.5 min-h-[44px] font-display font-extrabold text-xs cursor-pointer"
          >
            Xem tất cả món hot
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {feedItems.map(({ post, spot }) => (
            <DishFeedCard
              key={post.id}
              post={post}
              spot={spot}
              onCaptureSpot={onCaptureSpot}
              onOpenSpotDetail={onOpenSpotDetail}
            />
          ))}
        </div>
      )}
    </div>
  );
}
