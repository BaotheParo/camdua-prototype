import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Lock, Unlock } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { FoodImage } from './FoodImage';
import { sfx } from '../utils/sfx';

interface LockscreenOverlayProps {
  isOpen: boolean;
  onDismiss: () => void;
  onOpenSpotDetail: (spotId: string) => void;
  onOpenSwipe: () => void;
}

export function LockscreenOverlay({
  isOpen,
  onDismiss,
  onOpenSpotDetail,
  onOpenSwipe,
}: LockscreenOverlayProps) {
  const { spots } = useAppState();
  const dongBa = spots.find((s) => s.id === 'bun-bo-dong-ba') ?? spots[0];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: '-100%', opacity: 0.9 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: '-100%', opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
        className="absolute inset-0 z-50 flex flex-col justify-between p-4 bg-[#161513] text-[#FFFDF8] overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(rgba(200, 245, 38, 0.08) 1px, transparent 1px), radial-gradient(rgba(255, 69, 28, 0.08) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          backgroundPosition: '0 0, 13px 13px',
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Màn hình khóa mô phỏng widget CẮM ĐŨA"
      >
        {/* Top status + clock */}
        <div className="pt-4 text-center select-none">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-num text-[#C8F526] bg-[#24221F] border border-[#3A3732] px-2.5 py-0.5 rounded-full">
            <Lock className="w-3 h-3" strokeWidth={2.5} />
            <span>MÔ PHỎNG MÀN KHÓA</span>
          </div>
          <div className="font-display font-extrabold text-[68px] leading-none tracking-tight text-[#FFFDF8] mt-3">
            11:58
          </div>
          <div className="text-sm font-bold text-[#D6D3D1] mt-1">
            Thứ Bảy, 19 Tháng 12
          </div>
        </div>

        {/* Locket-style Photo Widget + Notifications */}
        <div className="space-y-3 my-auto">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              sfx.playPop(2);
              onOpenSpotDetail(dongBa.id);
              onDismiss();
            }}
            className="w-full text-left bg-[#F7F1E5] text-[#141414] border-[3px] border-[#141414] rounded-[26px] p-2.5 shadow-[5px_5px_0px_#000] cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="font-display font-extrabold text-xs bg-[#FF451C] text-[#FFFDF8] px-2 py-0.5 rounded-md border-2 border-[#141414] -rotate-2">
                CẮM ĐŨA WIDGET
              </span>
              <span className="font-mono-num text-[10px] text-[#57534E]">
                Minh Béo · 4p trước
              </span>
            </div>

            <div className="relative h-40 w-full rounded-[18px] overflow-hidden border-2 border-[#141414]">
              <FoodImage
                src={dongBa.photoUrl}
                alt={dongBa.dishName}
                fallbackEmoji={dongBa.fallbackEmoji}
                fallbackBg={dongBa.fallbackBg}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 zine-sticker bg-[#C8F526] text-[#141414] px-2 py-0.5 rounded-full text-[10px] font-extrabold -rotate-2 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#FF451C] animate-ping" />
                <span>🚩 Team Thủ Đức vừa chiếm quán ruột!</span>
              </div>
              <div className="absolute bottom-2 left-2 right-2 bg-[#141414]/88 text-[#FFFDF8] px-2.5 py-1.5 rounded-xl flex items-center justify-between gap-2">
                <span className="font-display font-extrabold text-xs truncate">
                  {dongBa.shopName}
                </span>
                <span className="font-mono-num text-[10px] text-[#FFD426] shrink-0">
                  {dongBa.price} · {dongBa.distance}
                </span>
              </div>
            </div>
          </motion.button>

          {/* Push Notification 1 */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              sfx.playPop(2);
              onOpenSpotDetail(dongBa.id);
              onDismiss();
            }}
            className="w-full text-left bg-[#FFFDF8] text-[#141414] border-2 border-[#141414] rounded-[20px] p-3 shadow-[4px_4px_0px_#000] cursor-pointer flex items-start gap-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-[#FF451C] border-2 border-[#141414] flex items-center justify-center text-base shrink-0">
              🌶️
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-extrabold text-xs">CẮM ĐŨA</span>
                <span className="font-mono-num text-[10px] text-[#57534E]">2p trước</span>
              </div>
              <p className="text-[12px] font-semibold leading-[1.35] mt-0.5">
                11:58 rồi, định nhịn tới chiều hay ra cướp lại quán Đông Ba?
              </p>
            </div>
          </motion.button>

          {/* Push Notification 2 */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              sfx.playPop(3);
              onOpenSwipe();
              onDismiss();
            }}
            className="w-full text-left bg-[#C8F526] text-[#141414] border-2 border-[#141414] rounded-[20px] p-3 shadow-[4px_4px_0px_#000] cursor-pointer flex items-start gap-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-[#FFD426] border-2 border-[#141414] flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4 text-[#141414]" strokeWidth={2.7} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-extrabold text-xs">Hội Bụng Đói Q3</span>
                <span className="font-mono-num text-[10px] text-[#141414]/75">6p trước</span>
              </div>
              <p className="text-[12px] font-bold leading-[1.35] mt-0.5">
                Linh Matcha & Vy đang chờ bạn quẹt Chốt Kèo trưa nay (2/4 đã chốt)
              </p>
            </div>
          </motion.button>
        </div>

        {/* Unlock button */}
        <div className="pb-2">
          <button
            type="button"
            onClick={() => {
              sfx.playPop(1);
              onDismiss();
            }}
            className="zine-btn w-full bg-[#FFFDF8] text-[#141414] py-3 min-h-[48px] font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Unlock className="w-4 h-4" strokeWidth={2.7} />
            <span>Mở khóa vào CẮM ĐŨA</span>
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
