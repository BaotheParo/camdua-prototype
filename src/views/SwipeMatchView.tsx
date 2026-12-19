import { useEffect, useMemo, useState } from 'react';
import {
  AnimatePresence,
  motion,
  PanInfo,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import confetti from 'canvas-confetti';
import { Camera, Flame, MapPin, RotateCcw, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SQUADS, Spot } from '../data/saigonData';
import { FoodImage } from '../components/FoodImage';
import { sfx } from '../utils/sfx';

interface SwipeMatchViewProps {
  onCaptureSpot: (spotId: string) => void;
}

const SWIPE_TICKERS = [
  'Linh Matcha vừa quẹt PHẢI 2 món...',
  'Minh Béo đang phân vân Bún Bò Đông Ba...',
  'Vy Chốt Đơn: "Chốt lẹ đói xỉu rồi!"',
  'Bạn bè đang online 4/4 — quẹt ngay!',
];

const SQUAD_AVATARS = [
  { name: 'Bạn', emoji: '🌶️', bg: '#FF451C' },
  { name: 'Minh Béo', emoji: '🐻', bg: '#FFD426' },
  { name: 'Linh Matcha', emoji: '🍵', bg: '#C8F526' },
  { name: 'Vy Chốt Đơn', emoji: '⚡', bg: '#2563EB' },
];

interface DraggableDishCardProps {
  spot: Spot;
  isTop: boolean;
  stackIndex: number;
  hintText?: string;
  onSwipe: (dir: 'left' | 'right') => void;
}

function DraggableDishCard({
  spot,
  isTop,
  stackIndex,
  hintText,
  onSwipe,
}: DraggableDishCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-16, 16]);
  const rightStampOpacity = useTransform(x, [20, 100], [0, 1]);
  const leftStampOpacity = useTransform(x, [-100, -20], [1, 0]);
  const squad = SQUADS[spot.ownerSquad];

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 95 || info.velocity.x > 500) {
      sfx.playSwipe('right');
      onSwipe('right');
    } else if (info.offset.x < -95 || info.velocity.x < -500) {
      sfx.playSwipe('left');
      onSwipe('left');
    }
  };

  return (
    <motion.div
      style={{
        x: isTop ? x : 0,
        rotate: isTop ? rotate : stackIndex % 2 === 0 ? -1.5 : 1.5,
        zIndex: 20 - stackIndex,
      }}
      initial={{ scale: 0.94, opacity: 0, y: 18 }}
      animate={{
        scale: isTop ? 1 : 0.95 - stackIndex * 0.025,
        opacity: 1,
        y: stackIndex * 8,
      }}
      exit={{
        opacity: 0,
        scale: 0.9,
        transition: { duration: 0.18 },
      }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      onDragEnd={isTop ? handleDragEnd : undefined}
      className={`absolute inset-0 zine-card p-2.5 flex flex-col justify-between overflow-hidden ${
        isTop ? 'cursor-grab active:cursor-grabbing touch-pan-y' : 'pointer-events-none'
      }`}
    >
      {/* CHỐT! Stamp (Right Drag) */}
      {isTop && (
        <motion.div
          style={{ opacity: rightStampOpacity }}
          className="pointer-events-none absolute top-7 left-4 z-30 border-[4px] border-[#141414] bg-[#C8F526] text-[#141414] px-3.5 py-1.5 rounded-xl font-display font-extrabold text-2xl -rotate-12 shadow-[3px_3px_0px_#141414]"
        >
          CHỐT!
        </motion.div>
      )}

      {/* THÔI NÉ! Stamp (Left Drag) */}
      {isTop && (
        <motion.div
          style={{ opacity: leftStampOpacity }}
          className="pointer-events-none absolute top-7 right-4 z-30 border-[4px] border-[#141414] bg-[#FF2E54] text-[#FFFDF8] px-3 py-1.5 rounded-xl font-display font-extrabold text-2xl rotate-12 shadow-[3px_3px_0px_#141414]"
        >
          THÔI NÉ!
        </motion.div>
      )}

      {/* Photo */}
      <div className="relative flex-1 min-h-[210px] rounded-[18px] overflow-hidden border-2 border-[#141414] bg-[#FFE0B5]">
        <FoodImage
          src={spot.photoUrl}
          alt={spot.dishName}
          fallbackEmoji={spot.fallbackEmoji}
          fallbackBg={spot.fallbackBg}
          className="w-full h-full object-cover"
        />

        <div
          className="zine-sticker absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold -rotate-2"
          style={{ backgroundColor: squad.color, color: squad.textColor }}
        >
          {squad.flag} {squad.shortName}
        </div>

        <div className="zine-sticker absolute top-2.5 right-2.5 bg-[#FFD426] text-[#141414] px-2 py-1 rounded-lg font-mono-num text-[11px] rotate-2">
          {spot.price} · {spot.distance}
        </div>

        {hintText && (
          <div className="zine-sticker absolute bottom-2.5 left-2.5 right-2.5 bg-[#141414] text-[#C8F526] px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-center">
            {hintText}
          </div>
        )}
      </div>

      {/* Info Footer */}
      <div className="pt-2.5 px-0.5 shrink-0">
        <h2 className="font-display font-extrabold text-[20px] leading-tight truncate">
          {spot.dishName}
        </h2>
        <p className="text-xs font-bold text-[#57534E] flex items-center gap-1 mt-0.5 truncate">
          <MapPin className="w-3.5 h-3.5 text-[#FF451C] shrink-0" strokeWidth={2.5} />
          <span>
            {spot.shopName} · {spot.address}
          </span>
        </p>
        <p className="text-xs font-semibold text-[#141414] mt-1.5 line-clamp-2 leading-[1.4]">
          “{spot.review}”
        </p>
      </div>
    </motion.div>
  );
}

export function SwipeMatchView({ onCaptureSpot }: SwipeMatchViewProps) {
  const { spots, markSpotMatched } = useAppState();
  const [tickerIdx, setTickerIdx] = useState(0);
  const [deckIndex, setDeckIndex] = useState(0);
  const [rightSwipeCount, setRightSwipeCount] = useState(0);
  const [matchedSpot, setMatchedSpot] = useState<Spot | null>(null);

  // Build deck of 6 spots prioritizing exciting Saigon options
  const deckSpots = useMemo(() => {
    const order = [
      'com-tam-ba-ghien',
      'bun-bo-dong-ba',
      'oc-oanh',
      'mi-tron-co-giang',
      'banh-trang-chu-vien',
      'che-mam-khanh-vy',
    ];
    return order
      .map((id) => spots.find((s) => s.id === id))
      .filter((s): s is Spot => Boolean(s));
  }, [spots]);

  useEffect(() => {
    const t = window.setInterval(() => {
      setTickerIdx((i) => (i + 1) % SWIPE_TICKERS.length);
    }, 3600);
    return () => window.clearInterval(t);
  }, []);

  const visibleCards = deckSpots.slice(deckIndex, deckIndex + 3);
  const currentSpot = deckSpots[deckIndex] ?? null;

  const triggerSwipe = (dir: 'left' | 'right') => {
    if (!currentSpot) return;

    if (dir === 'right') {
      const nextRight = rightSwipeCount + 1;
      setRightSwipeCount(nextRight);

      // Guarantee WOW MOMENT #3 on the 2nd right swipe!
      if (nextRight === 2) {
        setMatchedSpot(currentSpot);
        markSpotMatched(currentSpot.id);
        sfx.playMatchFanfare();
        confetti({
          particleCount: 110,
          spread: 95,
          origin: { y: 0.5 },
          colors: ['#FF451C', '#C8F526', '#FFD426', '#141414'],
        });
        setDeckIndex((i) => i + 1);
        return;
      }
    }

    setDeckIndex((i) => i + 1);
  };

  const resetDeck = () => {
    sfx.playPop(1);
    setDeckIndex(0);
    setRightSwipeCount(0);
    setMatchedSpot(null);
  };

  return (
    <div className="space-y-3 pb-3 relative">
      {/* Live Squad Lobby Header */}
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="zine-sticker bg-[#141414] text-[#C8F526] px-2.5 py-0.5 rounded-full text-[10px] font-mono-num -rotate-1">
            PHÒNG CHỐT KÈO · TRƯA NAY ĂN GÌ?
          </span>
        </div>
        <h1 className="font-display font-extrabold text-[24px] leading-[1.1] mt-1.5 text-[#141414]">
          Quẹt Nhanh Khỏi Cãi
        </h1>

        {/* Mood / Budget pills */}
        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
          {['Dưới 100k', 'Đi nhóm 4', 'Quanh Q1-Q3'].map((pill) => (
            <span
              key={pill}
              className="bg-[#FFFDF8] border-2 border-[#141414] rounded-full px-2.5 py-0.5 text-[10.5px] font-bold shadow-[2px_2px_0px_#141414]"
            >
              {pill}
            </span>
          ))}
        </div>
      </div>

      {/* Live Avatars + Ticker */}
      <div className="zine-card p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center -space-x-2">
            {SQUAD_AVATARS.map((member) => (
              <div key={member.name} className="relative" title={member.name}>
                <div
                  className="w-9 h-9 rounded-full border-2 border-[#141414] flex items-center justify-center text-base shadow-[2px_2px_0px_#141414]"
                  style={{ backgroundColor: member.bg }}
                >
                  {member.emoji}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#C8F526] border-2 border-[#141414] animate-pulse" />
              </div>
            ))}
          </div>
          <span className="font-mono-num text-[10.5px] bg-[#C8F526] border-2 border-[#141414] px-2 py-0.5 rounded-full">
            4/4 đang quẹt...
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={tickerIdx}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-[11px] font-bold text-[#57534E] bg-[#F7F1E5] border border-[#141414]/40 rounded-lg px-2.5 py-1 truncate"
          >
            💬 {SWIPE_TICKERS[tickerIdx]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Physics Card Stack */}
      <div className="relative h-[380px] w-full">
        <AnimatePresence>
          {visibleCards.length > 0 ? (
            visibleCards
              .slice()
              .reverse()
              .map((spot, revIdx) => {
                const stackIndex = visibleCards.length - 1 - revIdx;
                const isTop = stackIndex === 0;
                const globalPos = deckIndex + stackIndex;
                const hintText =
                  globalPos === 1 || globalPos === 2
                    ? '👀 2 đứa trong hội cũng đang ngắm món này...'
                    : undefined;

                return (
                  <DraggableDishCard
                    key={spot.id}
                    spot={spot}
                    isTop={isTop}
                    stackIndex={stackIndex}
                    hintText={hintText}
                    onSwipe={triggerSwipe}
                  />
                );
              })
          ) : (
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute inset-0 border-2 border-dashed border-[#141414] bg-[#FFFDF8] rounded-[24px] p-6 flex flex-col items-center justify-center text-center"
            >
              <span className="text-5xl mb-2">🍽️</span>
              <h2 className="font-display font-extrabold text-xl">Hết thẻ quẹt rồi!</h2>
              <p className="text-xs font-semibold text-[#57534E] mt-1">
                Cả hội lại tiếp tục “tùy mày” à? Bấm xáo lại bộ bài để chốt kèo tối nay nha.
              </p>
              <button
                type="button"
                onClick={resetDeck}
                className="zine-btn mt-4 bg-[#FFD426] px-4 py-2.5 min-h-[46px] font-display font-extrabold text-sm flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={2.6} />
                <span>Xáo lại kèo mới</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Chunky Bottom Action Buttons */}
      {currentSpot && (
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              sfx.playSwipe('left');
              triggerSwipe('left');
            }}
            className="zine-btn bg-[#FFFDF8] text-[#FF2E54] py-3 min-h-[52px] font-display font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={3} />
            <span>NÉ NHẸ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playSwipe('right');
              triggerSwipe('right');
            }}
            className="zine-btn bg-[#C8F526] text-[#141414] py-3 min-h-[52px] font-display font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Flame className="w-5 h-5 text-[#FF451C]" strokeWidth={2.8} />
            <span>CHỐT MÓN NÀY</span>
          </button>
        </div>
      )}

      {/* WOW MOMENT #3 — Explosive "TRÙNG KÈO!" Match Celebration Overlay */}
      <AnimatePresence>
        {matchedSpot && (
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-[#141414]/80"
            role="dialog"
            aria-modal="true"
            aria-label="Trùng kèo 4 trên 4"
          >
            <div className="w-full max-w-[404px] zine-card receipt-edge-bottom bg-[#C8F526] p-4 space-y-3 text-center">
              <div className="inline-block zine-sticker bg-[#FF451C] text-[#FFFDF8] px-3 py-1 rounded-full font-mono-num text-xs -rotate-2">
                🎉 TRÙNG KÈO!
              </div>

              <h2 className="font-display font-extrabold text-[30px] leading-[1.02] text-[#141414]">
                TRÙNG KÈO 4/4!
                <br />
                ĐI THÔI!
              </h2>

              {/* Bouncing avatars around winning dish photo */}
              <div className="relative mx-auto w-44 h-36">
                <div className="w-full h-full rounded-[20px] overflow-hidden border-[3px] border-[#141414] shadow-[4px_4px_0px_#141414] rotate-1">
                  <FoodImage
                    src={matchedSpot.photoUrl}
                    alt={matchedSpot.dishName}
                    fallbackEmoji={matchedSpot.fallbackEmoji}
                    fallbackBg={matchedSpot.fallbackBg}
                    className="w-full h-full object-cover"
                  />
                </div>
                {SQUAD_AVATARS.map((m, idx) => {
                  const pos = [
                    '-top-3 -left-4',
                    '-top-3 -right-4',
                    '-bottom-3 -left-4',
                    '-bottom-3 -right-4',
                  ][idx];
                  return (
                    <motion.div
                      key={m.name}
                      animate={{ y: [0, -6, 0] }}
                      transition={{
                        duration: 1.1,
                        repeat: Infinity,
                        delay: idx * 0.15,
                        ease: 'easeInOut',
                      }}
                      className={`absolute ${pos} w-10 h-10 rounded-full border-2 border-[#141414] flex items-center justify-center text-lg shadow-[2px_2px_0px_#141414]`}
                      style={{ backgroundColor: m.bg }}
                    >
                      {m.emoji}
                    </motion.div>
                  );
                })}
              </div>

              {/* Practical Summary Card */}
              <div className="bg-[#FFFDF8] border-2 border-[#141414] rounded-2xl p-3 text-left shadow-[3px_3px_0px_#141414] space-y-1">
                <div className="font-display font-extrabold text-base leading-tight">
                  {matchedSpot.dishName}
                </div>
                <div className="text-xs font-bold text-[#57534E]">
                  {matchedSpot.shopName} · {matchedSpot.address} ({matchedSpot.distance})
                </div>
                <div className="font-mono-num text-xs text-[#141414] pt-0.5">
                  Chia đều: ~{matchedSpot.price} / người
                </div>
                <div className="mt-1.5 inline-block bg-[#FFD426] border-2 border-[#141414] rounded-lg px-2 py-0.5 text-[10.5px] font-extrabold -rotate-1">
                  ⚡ Huy hiệu: Trùm Chốt Kèo (Chốt trong 18 giây)
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const id = matchedSpot.id;
                    setMatchedSpot(null);
                    sfx.playShutter();
                    onCaptureSpot(id);
                  }}
                  className="zine-btn w-full bg-[#FF451C] text-[#FFFDF8] py-3 min-h-[48px] font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Camera className="w-4 h-4" strokeWidth={2.7} />
                  <span>Tới quán Cắm Đũa luôn</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playPop(0);
                    setMatchedSpot(null);
                  }}
                  className="zine-btn w-full bg-[#FFFDF8] text-[#141414] py-2.5 min-h-[44px] font-display font-extrabold text-xs cursor-pointer"
                >
                  Quẹt kèo tối nay
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
