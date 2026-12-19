import { ReactNode, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Flame, HandHeart, Map, Smartphone, User, Volume2, VolumeX } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SIMULATED_TOASTS } from '../data/saigonData';
import { sfx } from '../utils/sfx';

export type TabId = 'feed' | 'swipe' | 'map' | 'profile';

interface MobileShellProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onOpenCapture: () => void;
  onOpenLockscreen?: () => void;
  overlay?: ReactNode;
  children: ReactNode;
}

export function MobileShell({
  activeTab,
  onTabChange,
  onOpenCapture,
  onOpenLockscreen,
  overlay,
  children,
}: MobileShellProps) {
  const { user, isMuted, toggleMute } = useAppState();
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastIdx, setToastIdx] = useState(0);

  // Unlock Web Audio on first user interaction anywhere in the app
  useEffect(() => {
    const unlockAudio = () => sfx.unlock();
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    return () => window.removeEventListener('pointerdown', unlockAudio);
  }, []);

  // Simulated live Squad Activity Toast every ~28s
  useEffect(() => {
    const interval = window.setInterval(() => {
      const next = SIMULATED_TOASTS[toastIdx % SIMULATED_TOASTS.length];
      setToastMsg(next);
      setToastIdx((i) => i + 1);
      window.setTimeout(() => setToastMsg(null), 4200);
    }, 28000);
    return () => window.clearInterval(interval);
  }, [toastIdx]);

  const xpPercent = Math.min(100, Math.round((user.xp / user.xpToNext) * 100));

  const navItems: { id: TabId; label: string; icon: typeof Flame }[] = [
    { id: 'feed', label: 'Món Hot', icon: Flame },
    { id: 'swipe', label: 'Chốt Kèo', icon: HandHeart },
    { id: 'map', label: 'Chiến Trường', icon: Map },
    { id: 'profile', label: 'Hồ Sơ', icon: User },
  ];

  return (
    <div className="min-h-[100dvh] w-full bg-[#161513] flex flex-col items-center justify-center relative">
      {/* Desktop subtle status label outside the 430px phone frame */}
      <div className="hidden md:flex items-center gap-2 text-[#A8A29E] text-xs font-mono-num tracking-wide mb-2 select-none">
        <span className="inline-block w-2 h-2 rounded-full bg-[#C8F526]" />
        <span>CẮM ĐŨA · Mobile Prototype · Mở trên điện thoại để chạm sướng nhất</span>
      </div>

      {/* Locked 430px mobile shell */}
      <div className="paper-bg max-w-[430px] w-full h-[100dvh] md:h-[calc(100dvh-44px)] md:max-h-[880px] mx-auto relative overflow-hidden flex flex-col md:border-2 md:border-[#141414] md:rounded-[32px] md:shadow-[8px_8px_0px_#000000]">
        {/* Sticky Zine Top Bar */}
        <header className="shrink-0 z-30 bg-[#F7F1E5]/95 border-b-2 border-[#141414] px-3 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              sfx.playPop(0);
              onTabChange('feed');
            }}
            className="zine-sticker bg-[#FF451C] text-[#FFFDF8] px-3 py-1.5 rounded-xl -rotate-2 font-display font-extrabold text-base tracking-tight leading-none cursor-pointer active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-transform min-h-[44px] flex items-center"
            aria-label="Về trang Món Hot"
          >
            CẮM ĐŨA
          </button>

          <div className="flex items-center gap-2">
            {/* Live Level & XP Pill */}
            <button
              type="button"
              onClick={() => {
                sfx.playXpTick();
                onTabChange('profile');
              }}
              className="zine-sticker bg-[#FFFDF8] px-2.5 py-1 rounded-full flex items-center gap-2 cursor-pointer min-h-[44px]"
              aria-label={`Cấp ${user.level}, ${user.xp} trên ${user.xpToNext} XP`}
            >
              <div className="text-left leading-none">
                <div className="font-mono-num text-[11px] text-[#141414]">
                  LV.{user.level} · {user.xp} XP
                </div>
                <div className="w-20 h-2 bg-[#E7E0D2] border border-[#141414] rounded-full mt-1 overflow-hidden">
                  <motion.div
                    className="h-full bg-[#C8F526]"
                    initial={false}
                    animate={{ width: `${xpPercent}%` }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  />
                </div>
              </div>
            </button>

            {/* Lockscreen Widget simulator toggle */}
            {onOpenLockscreen && (
              <button
                type="button"
                onClick={() => {
                  sfx.playPop(1);
                  onOpenLockscreen();
                }}
                className="zine-btn bg-[#FFFDF8] w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer"
                aria-label="Mở màn hình khóa mô phỏng"
                title="Màn khóa & Widget"
              >
                <Smartphone className="w-5 h-5 text-[#141414]" strokeWidth={2.5} />
              </button>
            )}

            {/* Mute toggle */}
            <button
              type="button"
              onClick={toggleMute}
              className="zine-btn bg-[#FFD426] w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer"
              aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-[#141414]" strokeWidth={2.5} />
              ) : (
                <Volume2 className="w-5 h-5 text-[#141414]" strokeWidth={2.5} />
              )}
            </button>
          </div>
        </header>

        {/* Simulated Squad Activity Toast */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ y: -60, opacity: 0, rotate: -2 }}
              animate={{ y: 0, opacity: 1, rotate: -1 }}
              exit={{ y: -60, opacity: 0, rotate: 2 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="absolute top-[72px] left-3 right-3 z-40 pointer-events-none"
            >
              <div className="zine-sticker bg-[#C8F526] text-[#141414] px-3 py-2 rounded-2xl text-xs font-bold text-center">
                {toastMsg}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scrollable Main Content Viewport */}
        <main className="flex-1 overflow-y-auto no-scrollbar pb-24 px-3 pt-3">
          {children}
        </main>

        {/* Pinned Bottom Navigation Bar with oversized center Capture FAB */}
        <nav
          className="shrink-0 z-30 bg-[#FFFDF8] border-t-2 border-[#141414] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-5 items-end gap-1"
          aria-label="Điều hướng chính"
        >
          {navItems.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sfx.playPop(active ? 2 : 0);
                  onTabChange(item.id);
                }}
                className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-transform active:translate-y-[2px] ${
                  active
                    ? 'bg-[#FFD426] border-2 border-[#141414] shadow-[2px_2px_0px_#141414] -rotate-1'
                    : 'text-[#57534E]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.6 : 2.1} />
                <span className="text-[10px] font-bold leading-none">{item.label}</span>
              </button>
            );
          })}

          {/* Center Oversized Capture FAB */}
          <div className="flex justify-center relative">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                sfx.playShutter();
                onOpenCapture();
              }}
              className="absolute -top-9 w-[66px] h-[66px] rounded-[22px] bg-[#FF451C] text-[#FFFDF8] border-[3px] border-[#141414] shadow-[4px_4px_0px_#141414] flex flex-col items-center justify-center cursor-pointer active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
              aria-label="Cắm đũa liền"
            >
              <Camera className="w-6 h-6" strokeWidth={2.6} />
              <span className="text-[9px] font-display font-extrabold leading-none mt-0.5">
                CẮM ĐŨA
              </span>
            </motion.button>
            <div className="h-[48px]" />
          </div>

          {navItems.slice(2, 4).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sfx.playPop(active ? 2 : 0);
                  onTabChange(item.id);
                }}
                className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-transform active:translate-y-[2px] ${
                  active
                    ? 'bg-[#FFD426] border-2 border-[#141414] shadow-[2px_2px_0px_#141414] rotate-1'
                    : 'text-[#57534E]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.6 : 2.1} />
                <span className="text-[10px] font-bold leading-none">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Full-screen modal overlay locked inside 430px frame */}
        {overlay}
      </div>
    </div>
  );
}
