import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, CheckCircle2, Clock, Lock, MapPin, Ticket, Utensils, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SQUADS, Spot } from '../data/saigonData';
import { FoodImage } from './FoodImage';
import { sfx } from '../utils/sfx';

interface SpotDetailDrawerProps {
  spot: Spot | null;
  onClose: () => void;
  onCaptureSpot: (spotId: string) => void;
}

/** Crisp stylized Neo-brutalist SVG QR placeholder */
function StylizedQR({ blurred }: { blurred: boolean }) {
  return (
    <div
      className={`w-16 h-16 bg-[#FFFDF8] border-2 border-[#141414] rounded-lg p-1 shrink-0 transition-all ${
        blurred ? 'blur-[3px] opacity-65' : ''
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 28 28" className="w-full h-full">
        <rect x="1" y="1" width="8" height="8" fill="#141414" />
        <rect x="2.5" y="2.5" width="5" height="5" fill="#FFFDF8" />
        <rect x="4" y="4" width="2" height="2" fill="#141414" />

        <rect x="19" y="1" width="8" height="8" fill="#141414" />
        <rect x="20.5" y="2.5" width="5" height="5" fill="#FFFDF8" />
        <rect x="22" y="4" width="2" height="2" fill="#141414" />

        <rect x="1" y="19" width="8" height="8" fill="#141414" />
        <rect x="2.5" y="20.5" width="5" height="5" fill="#FFFDF8" />
        <rect x="4" y="22" width="2" height="2" fill="#141414" />

        <rect x="11" y="2" width="2" height="2" fill="#141414" />
        <rect x="15" y="4" width="2" height="4" fill="#141414" />
        <rect x="11" y="7" width="3" height="2" fill="#141414" />
        <rect x="2" y="12" width="4" height="2" fill="#141414" />
        <rect x="8" y="11" width="3" height="3" fill="#141414" />
        <rect x="13" y="11" width="4" height="2" fill="#141414" />
        <rect x="19" y="12" width="3" height="4" fill="#141414" />
        <rect x="24" y="11" width="3" height="2" fill="#141414" />
        <rect x="11" y="16" width="2" height="4" fill="#141414" />
        <rect x="15" y="16" width="3" height="3" fill="#141414" />
        <rect x="12" y="22" width="4" height="2" fill="#141414" />
        <rect x="18" y="21" width="3" height="3" fill="#141414" />
        <rect x="23" y="19" width="4" height="2" fill="#141414" />
        <rect x="23" y="24" width="3" height="3" fill="#141414" />
      </svg>
    </div>
  );
}

export function SpotDetailDrawer({ spot, onClose, onCaptureSpot }: SpotDetailDrawerProps) {
  const { user, warLogs, usedVoucherSpotIds, redeemVoucher } = useAppState();
  const [tearing, setTearing] = useState(false);

  if (!spot) return null;

  const squad = SQUADS[spot.ownerSquad];
  const isOwnedByUserSquad = spot.ownerSquad === user.squadId;
  const isUsed = usedVoucherSpotIds.includes(spot.id);
  const logs = warLogs[spot.id] ?? [
    {
      id: `default-${spot.id}`,
      time: 'Hôm nay',
      actor: squad.members[0] ?? 'Thổ địa Q3',
      squadId: spot.ownerSquad,
      action: spot.ownerSquad === 'none' ? 'đang chờ người cắm cờ đầu tiên' : 'giữ vững cứ điểm',
      xpText: '+120 XP',
    },
  ];

  const handleTearVoucher = () => {
    if (isUsed || tearing) return;
    setTearing(true);
    redeemVoucher(spot.id);
    window.setTimeout(() => setTearing(false), 550);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 z-40 bg-[#141414]/65 flex flex-col justify-end"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
          onClick={(e) => e.stopPropagation()}
          className="paper-bg border-t-[3px] border-[#141414] rounded-t-[28px] max-h-[88dvh] flex flex-col overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={`Chi tiết quán ${spot.shopName}`}
        >
          {/* Drag Handle + Header */}
          <div className="shrink-0 px-4 pt-2.5 pb-2 border-b-2 border-[#141414] bg-[#FFFDF8] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="w-10 h-1 rounded-full bg-[#141414]/25 mb-1.5" />
              <h2 className="font-display font-extrabold text-lg leading-tight truncate">
                {spot.shopName}
              </h2>
              <p className="text-[11px] font-bold text-[#57534E] flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-[#FF451C]" strokeWidth={2.6} />
                <span>
                  {spot.address} · {spot.distance} · {spot.openStatus}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.playPop(0);
                onClose();
              }}
              className="zine-btn bg-[#FFFDF8] w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Đóng chi tiết quán"
            >
              <X className="w-5 h-5" strokeWidth={2.7} />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-3.5">
            {/* Hero Image + Squad Status */}
            <div className="relative h-40 rounded-[20px] overflow-hidden border-2 border-[#141414] shadow-[3px_3px_0px_#141414]">
              <FoodImage
                src={spot.photoUrl}
                alt={spot.dishName}
                fallbackEmoji={spot.fallbackEmoji}
                fallbackBg={spot.fallbackBg}
                className="w-full h-full object-cover"
              />
              <span
                className="zine-sticker absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold -rotate-2"
                style={{ backgroundColor: squad.color, color: squad.textColor }}
              >
                {squad.flag} {squad.shortName}
              </span>
              <span className="zine-sticker absolute bottom-2.5 right-2.5 bg-[#FFD426] px-2 py-0.5 rounded-lg font-mono-num text-[11px] rotate-1">
                {spot.checkInCount} lượt cắm đũa
              </span>
            </div>

            {/* Top 3 Honest Menu Picks */}
            <div className="zine-card p-3 space-y-2">
              <h3 className="font-display font-extrabold text-sm flex items-center gap-1.5">
                <Utensils className="w-4 h-4 text-[#FF451C]" strokeWidth={2.6} />
                Món Đáng Gọi Nhất Tại Quán
              </h3>
              <div className="space-y-1.5">
                {spot.topDishes.map((dish, idx) => (
                  <div
                    key={dish.name}
                    className="flex items-center justify-between gap-2 bg-[#F7F1E5] border border-[#141414]/40 rounded-xl px-2.5 py-2"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-[#141414] truncate">
                        {idx + 1}. {dish.name}
                      </div>
                      <div className="text-[10px] font-bold text-[#57534E]">
                        {dish.verdict}
                      </div>
                    </div>
                    <span className="font-mono-num text-xs bg-[#FFFDF8] border border-[#141414] px-2 py-0.5 rounded-md shrink-0">
                      {dish.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Turf War History Timeline */}
            <div className="zine-card p-3 space-y-2">
              <h3 className="font-display font-extrabold text-sm flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#2563EB]" strokeWidth={2.6} />
                Nhật ký Cướp Cờ
              </h3>
              <div className="space-y-2 border-l-2 border-dashed border-[#141414]/40 pl-3 ml-1">
                {logs.slice(0, 3).map((entry) => {
                  const sq = SQUADS[entry.squadId];
                  return (
                    <div key={entry.id} className="relative text-xs">
                      <span
                        className="absolute -left-[19px] top-1 w-3 h-3 rounded-full border-2 border-[#141414]"
                        style={{ backgroundColor: sq.color }}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-[#141414]">
                          {entry.time} · {sq.flag} {entry.actor}
                        </span>
                        <span className="font-mono-num text-[10px] bg-[#C8F526] px-1.5 py-0.5 rounded border border-[#141414]">
                          {entry.xpText}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-[#57534E]">
                        {entry.action}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* MONETIZATION PROOF — Serrated Voucher Chủ Quán */}
            <motion.div
              animate={
                tearing
                  ? { rotate: [-2, 3, -1, 0], scale: [1, 0.96, 1.03, 1] }
                  : { rotate: 0, scale: 1 }
              }
              transition={{ duration: 0.4 }}
              className={`zine-card receipt-edge-bottom p-3.5 relative overflow-hidden ${
                isOwnedByUserSquad ? 'bg-[#FFD426]' : 'bg-[#EAE2D3]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-display font-extrabold text-xs flex items-center gap-1 bg-[#141414] text-[#C8F526] px-2 py-0.5 rounded-md -rotate-1">
                  <Ticket className="w-3.5 h-3.5" strokeWidth={2.5} />
                  CUỐNG VÉ ƯU ĐÃI CHỦ QUÁN
                </span>
                <span className="font-mono-num text-[10px] bg-[#FFFDF8] border border-[#141414] px-2 py-0.5 rounded-full">
                  {spot.voucher.discountLabel}
                </span>
              </div>

              <div className="flex items-center gap-3 border-t-2 border-dashed border-[#141414] pt-2.5">
                <StylizedQR blurred={!isOwnedByUserSquad} />
                <div className="min-w-0 flex-1">
                  {isOwnedByUserSquad ? (
                    <>
                      <p className="text-xs font-extrabold leading-snug text-[#141414]">
                        {spot.voucher.perk}
                      </p>
                      <div className="font-mono-num text-[11px] mt-1 bg-[#FFFDF8] inline-block px-2 py-0.5 rounded border border-[#141414]">
                        Mã: {spot.voucher.code}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-xs font-extrabold leading-snug text-[#141414] flex items-start gap-1">
                        <Lock className="w-3.5 h-3.5 text-[#FF451C] shrink-0 mt-0.5" strokeWidth={2.6} />
                        <span>
                          Chiếm lại quán này cho Hội Bụng Đói Q3 để mở khóa {spot.voucher.discountLabel} từ quán!
                        </span>
                      </p>
                    </>
                  )}
                </div>
              </div>

              {isOwnedByUserSquad ? (
                isUsed ? (
                  <div className="mt-3 bg-[#141414] text-[#C8F526] rounded-xl py-2.5 px-3 font-display font-extrabold text-xs flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" strokeWidth={2.7} />
                    <span>ĐÃ DÙNG HÔM NAY · HẸN KÈO MAI!</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleTearVoucher}
                    className="zine-btn mt-3 w-full bg-[#FF451C] text-[#FFFDF8] py-2.5 min-h-[46px] font-display font-extrabold text-xs cursor-pointer"
                  >
                    ✂️ Xé cuống dùng tại quán
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    sfx.playShutter();
                    onClose();
                    onCaptureSpot(spot.id);
                  }}
                  className="zine-btn mt-3 w-full bg-[#FF451C] text-[#FFFDF8] py-2.5 min-h-[46px] font-display font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-4 h-4" strokeWidth={2.6} />
                  <span>Cướp cờ để mở khóa Deal này (+220 XP)</span>
                </button>
              )}
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
