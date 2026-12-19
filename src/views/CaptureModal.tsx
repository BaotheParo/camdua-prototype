import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, Camera, ChevronDown, MapPin, RefreshCw, Sparkles, Video, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SQUADS } from '../data/saigonData';
import { FoodImage } from '../components/FoodImage';
import { StoryVictoryModal } from '../components/StoryVictoryModal';
import { sfx } from '../utils/sfx';

type Stage = 'viewfinder' | 'verdict' | 'stamp' | 'levelup';

const VIBE_TAGS = [
  '🔥 Ngon rớt hàm',
  '👌 Ổn áp giá sinh viên',
  '🌶️ Cay xé lưỡi',
  '💀 Hơi bị lùa gà',
] as const;

const QUICK_CAPTIONS = [
  'Nước lèo đỉnh chóp, qua lẹ kẻo hết!',
  'Rẻ mà nhiều xỉu, team Q3 chốt sổ!',
  'Chính thức cướp cờ, mấy đội kia né ra!',
] as const;

const DEMO_ANGLES = [
  {
    label: 'Góc 1 · Cận cảnh',
    url: 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=900&q=85',
  },
  {
    label: 'Góc 2 · Toàn mâm',
    url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85',
  },
  {
    label: 'Góc 3 · Chấm sướng',
    url: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=900&q=85',
  },
];

interface CaptureModalProps {
  isOpen: boolean;
  initialSpotId?: string | null;
  onClose: () => void;
  onComplete: (capturedSpotId: string) => void;
}

export function CaptureModal({ isOpen, initialSpotId, onClose, onComplete }: CaptureModalProps) {
  const { user, spots, captureSpot } = useAppState();
  const [stage, setStage] = useState<Stage>('viewfinder');
  const [selectedSpotId, setSelectedSpotId] = useState<string>('bun-bo-dong-ba');
  const [spotMenuOpen, setSpotMenuOpen] = useState(false);

  // Camera modes
  const [useRealCamera, setUseRealCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [demoAngleIdx, setDemoAngleIdx] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Capture data
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState('');
  const [flashActive, setFlashActive] = useState(false);
  const [selectedVibe, setSelectedVibe] = useState<string>(VIBE_TAGS[0]);
  const [caption, setCaption] = useState<string>('');

  // Stage 3 & 4 animation states
  const [oldOwnerId, setOldOwnerId] = useState(spots[0]?.ownerSquad ?? 'thuduc');
  const [animatedXp, setAnimatedXp] = useState(user.xp);
  const [xpBlasted, setXpBlasted] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);

  const selectedSpot = useMemo(
    () => spots.find((s) => s.id === selectedSpotId) ?? spots[0],
    [spots, selectedSpotId]
  );

  // Reset modal state on open
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }
    const defaultId =
      initialSpotId && spots.some((s) => s.id === initialSpotId)
        ? initialSpotId
        : spots.find((s) => s.ownerSquad !== user.squadId)?.id ?? spots[0]?.id ?? 'bun-bo-dong-ba';
    setSelectedSpotId(defaultId);
    setStage('viewfinder');
    setSpotMenuOpen(false);
    setUseRealCamera(false);
    setCameraError(null);
    setDemoAngleIdx(0);
    setSelectedVibe(VIBE_TAGS[0]);
    setCaption('');
    setAnimatedXp(user.xp);
    setXpBlasted(false);
  }, [isOpen, initialSpotId, spots, user.squadId, user.xp]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const handleToggleCamera = async () => {
    if (useRealCamera) {
      stopCamera();
      setUseRealCamera(false);
      setCameraError(null);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setUseRealCamera(true);
      setCameraError(null);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 40);
    } catch {
      setCameraError('Không mở được Camera — tiếp tục bằng Chế độ Demo Món Thật nhé!');
      setUseRealCamera(false);
    }
  };

  const activePreviewUrl = useMemo(() => {
    if (demoAngleIdx === 0) return selectedSpot?.photoUrl ?? DEMO_ANGLES[0].url;
    return DEMO_ANGLES[demoAngleIdx % DEMO_ANGLES.length].url;
  }, [demoAngleIdx, selectedSpot]);

  const handleShutter = () => {
    sfx.playShutter();
    let finalPhoto = activePreviewUrl;

    if (useRealCamera && videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 540;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        finalPhoto = canvas.toDataURL('image/jpeg', 0.85);
      }
    }

    setCapturedPhotoUrl(finalPhoto);
    setFlashActive(true);
    stopCamera();
    setUseRealCamera(false);

    window.setTimeout(() => {
      setFlashActive(false);
      setStage('verdict');
    }, 180);
  };

  const handleStampSlam = () => {
    setOldOwnerId(selectedSpot.ownerSquad);
    setStage('stamp');
    sfx.playStampSlam();

    // Fire brand confetti burst
    confetti({
      particleCount: 85,
      spread: 75,
      origin: { y: 0.58 },
      colors: ['#FF451C', '#C8F526', '#FFD426', '#141414'],
    });

    // Advance to Stage 4 after stamp settles (0.95s)
    window.setTimeout(() => {
      setStage('levelup');
      const startXp = user.xp;
      const endXp = user.xp + 220;
      const duration = 900;
      const startTime = performance.now();
      let lastTick = 0;

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startXp + (endXp - startXp) * eased);
        setAnimatedXp(current);

        if (now - lastTick > 110 && progress < 1) {
          sfx.playXpTick();
          lastTick = now;
        }

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          setXpBlasted(true);
          sfx.playMatchFanfare();
          confetti({
            particleCount: 70,
            spread: 100,
            origin: { y: 0.45 },
            colors: ['#C8F526', '#FFD426', '#FF451C'],
          });
        }
      };

      requestAnimationFrame(step);
    }, 950);
  };

  const handleCommitAndClose = () => {
    const cleanTag = selectedVibe.replace(/^[^\w\p{L}]+\s*/u, '').toUpperCase();
    captureSpot(
      selectedSpot.id,
      capturedPhotoUrl || selectedSpot.photoUrl,
      caption.trim() || `${selectedVibe} — quán này giờ của ${SQUADS[user.squadId].name}!`,
      cleanTag || 'CHÍNH CHỦ'
    );
    sfx.playPop(3);
    onComplete(selectedSpot.id);
  };

  if (!isOpen) return null;

  const userSquad = SQUADS[user.squadId];
  const oldSquad = SQUADS[oldOwnerId];
  const xpPercent = Math.min(100, Math.round((animatedXp / user.xpToNext) * 100));
  const willLevelUp = user.xp + 220 >= user.xpToNext;
  const targetLevel = willLevelUp ? user.level + 1 : user.level;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className="absolute inset-0 z-50 flex flex-col bg-[#161513] overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Cắm đũa check-in"
      >
        {/* White Camera Flash Overlay */}
        <AnimatePresence>
          {flashActive && (
            <motion.div
              initial={{ opacity: 0.95 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="absolute inset-0 z-50 bg-[#FFFDF8] pointer-events-none"
            />
          )}
        </AnimatePresence>

        {/* Top Modal Bar */}
        <div className="shrink-0 flex items-center justify-between px-3 py-2.5 bg-[#161513] border-b-2 border-[#2A2825] z-20">
          <div className="zine-sticker bg-[#C8F526] text-[#141414] px-2.5 py-1 rounded-full text-[10.5px] font-mono-num flex items-center gap-1 -rotate-1">
            <MapPin className="w-3 h-3" strokeWidth={2.7} />
            <span>GPS Khớp · Cách 12m</span>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="zine-btn bg-[#FFFDF8] text-[#141414] w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="Đóng camera"
          >
            <X className="w-5 h-5" strokeWidth={2.7} />
          </button>
        </div>

        {/* STAGE 1 — LIVE VIEWFINDER */}
        {stage === 'viewfinder' && (
          <div className="flex-1 flex flex-col justify-between p-3 overflow-y-auto no-scrollbar">
            {/* Top Spot Selector Dropdown */}
            <div className="relative z-30">
              <button
                type="button"
                onClick={() => setSpotMenuOpen((o) => !o)}
                className="zine-btn w-full bg-[#FFFDF8] px-3 py-2 rounded-[16px] flex items-center justify-between gap-2 text-left cursor-pointer min-h-[48px]"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[#57534E] uppercase tracking-wider">
                    Chụp tại chỗ · Cấm lấy ảnh thư viện
                  </div>
                  <div className="font-display font-extrabold text-sm text-[#141414] truncate">
                    {SQUADS[selectedSpot.ownerSquad].flag} {selectedSpot.shopName} — {selectedSpot.district}
                  </div>
                </div>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 transition-transform ${spotMenuOpen ? 'rotate-180' : ''}`}
                  strokeWidth={2.6}
                />
              </button>

              <AnimatePresence>
                {spotMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="absolute left-0 right-0 mt-1.5 z-40 zine-card max-h-56 overflow-y-auto no-scrollbar p-1.5 space-y-1"
                  >
                    {spots.map((spot) => {
                      const sq = SQUADS[spot.ownerSquad];
                      return (
                        <button
                          key={spot.id}
                          type="button"
                          onClick={() => {
                            sfx.playPop(0);
                            setSelectedSpotId(spot.id);
                            setSpotMenuOpen(false);
                          }}
                          className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 cursor-pointer min-h-[44px] ${
                            spot.id === selectedSpotId
                              ? 'bg-[#FFD426] border-2 border-[#141414]'
                              : 'hover:bg-[#F7F1E5]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-display font-extrabold text-xs truncate">
                              {spot.dishName}
                            </div>
                            <div className="text-[10px] font-bold text-[#57534E] truncate">
                              {spot.shopName} · {spot.distance}
                            </div>
                          </div>
                          <span
                            className="shrink-0 px-2 py-0.5 rounded-full text-[9px] font-extrabold border border-[#141414]"
                            style={{ backgroundColor: sq.color, color: sq.textColor }}
                          >
                            {sq.flag}
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Viewfinder Frame */}
            <div className="relative my-3 flex-1 min-h-[300px] max-h-[440px] rounded-[24px] overflow-hidden border-[3px] border-[#FFFDF8] shadow-[4px_4px_0px_#000] bg-[#141414]">
              {useRealCamera ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              ) : (
                <motion.div
                  animate={{
                    scale: [1.03, 1.055, 1.03],
                    x: [0, 3, -2, 0],
                    y: [0, -2, 2, 0],
                  }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-full h-full"
                >
                  <FoodImage
                    src={activePreviewUrl}
                    alt={selectedSpot.dishName}
                    fallbackEmoji={selectedSpot.fallbackEmoji}
                    fallbackBg={selectedSpot.fallbackBg}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              )}

              {/* Corner Viewfinder Brackets */}
              <div className="pointer-events-none absolute inset-4">
                <div className="absolute top-0 left-0 w-7 h-7 border-t-[4px] border-l-[4px] border-[#C8F526] rounded-tl-md" />
                <div className="absolute top-0 right-0 w-7 h-7 border-t-[4px] border-r-[4px] border-[#C8F526] rounded-tr-md" />
                <div className="absolute bottom-0 left-0 w-7 h-7 border-b-[4px] border-l-[4px] border-[#C8F526] rounded-bl-md" />
                <div className="absolute bottom-0 right-0 w-7 h-7 border-b-[4px] border-r-[4px] border-[#C8F526] rounded-br-md" />
              </div>

              {/* Dual Mode Badge */}
              <div className="absolute top-3 left-3 bg-[#141414]/85 text-[#C8F526] px-2.5 py-1 rounded-full text-[10px] font-mono-num flex items-center gap-1.5 border border-[#C8F526]/60">
                <span className="w-2 h-2 rounded-full bg-[#FF451C] animate-pulse" />
                <span>{useRealCamera ? 'CAMERA LIVE' : 'DEMO MÓN THẬT'}</span>
              </div>

              {/* Inline error if camera permission denied */}
              {cameraError && (
                <div className="zine-sticker absolute bottom-14 left-3 right-3 bg-[#FF2E54] text-[#FFFDF8] px-3 py-1.5 rounded-xl text-[11px] font-bold -rotate-1">
                  {cameraError}
                </div>
              )}

              {/* Mode toggle & angle cycle */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleToggleCamera}
                  className="zine-sticker bg-[#FFFDF8] text-[#141414] px-2.5 py-1.5 rounded-xl text-[10.5px] font-extrabold flex items-center gap-1 cursor-pointer min-h-[38px]"
                >
                  <Video className="w-3.5 h-3.5" strokeWidth={2.5} />
                  <span>{useRealCamera ? 'Dùng Demo' : 'Bật Camera thật'}</span>
                </button>

                {!useRealCamera && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playPop(demoAngleIdx);
                      setDemoAngleIdx((i) => (i + 1) % DEMO_ANGLES.length);
                    }}
                    className="zine-sticker bg-[#FFD426] text-[#141414] px-2.5 py-1.5 rounded-xl text-[10.5px] font-extrabold flex items-center gap-1 cursor-pointer min-h-[38px]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" strokeWidth={2.5} />
                    <span>Đổi góc ({demoAngleIdx + 1}/3)</span>
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Shutter Bar */}
            <div className="shrink-0 flex flex-col items-center gap-2 pb-2">
              <p className="text-[11px] font-bold text-[#E7E0D2] text-center">
                Đưa món vô khung · Xác thực thật tại <span className="text-[#C8F526]">{selectedSpot.shopName}</span>
              </p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={handleShutter}
                className="w-[78px] h-[78px] rounded-full bg-[#FF451C] border-[4px] border-[#FFFDF8] shadow-[0_0_0_3px_#141414,4px_4px_0_#000] flex items-center justify-center cursor-pointer"
                aria-label="Chụp món ăn"
              >
                <span className="w-[56px] h-[56px] rounded-full bg-[#FFFDF8] border-2 border-[#141414] flex items-center justify-center">
                  <Camera className="w-6 h-6 text-[#141414]" strokeWidth={2.6} />
                </span>
              </motion.button>
            </div>
          </div>
        )}

        {/* STAGE 2 — QUICK HONEST VERDICT */}
        {stage === 'verdict' && (
          <div className="flex-1 paper-bg overflow-y-auto no-scrollbar p-3.5 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              {/* Polaroid / Zine framed photo */}
              <div className="zine-card p-2.5 pb-4 -rotate-1">
                <div className="aspect-[4/3] w-full rounded-[14px] overflow-hidden border-2 border-[#141414]">
                  <FoodImage
                    src={capturedPhotoUrl || selectedSpot.photoUrl}
                    alt={selectedSpot.dishName}
                    fallbackEmoji={selectedSpot.fallbackEmoji}
                    fallbackBg={selectedSpot.fallbackBg}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between px-1">
                  <span className="font-display font-extrabold text-sm truncate">
                    {selectedSpot.dishName}
                  </span>
                  <span className="font-mono-num text-[11px] text-[#57534E] shrink-0">
                    {selectedSpot.price}
                  </span>
                </div>
              </div>

              {/* Vibe Tags */}
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-[#57534E] mb-1.5">
                  Chốt nhanh cảm nhận (chọn 1)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {VIBE_TAGS.map((tag) => {
                    const active = selectedVibe === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          sfx.playPop(active ? 2 : 0);
                          setSelectedVibe(tag);
                        }}
                        className={`zine-btn px-2.5 py-2 rounded-xl text-xs font-extrabold min-h-[44px] cursor-pointer ${
                          active
                            ? 'bg-[#C8F526] text-[#141414] -rotate-1'
                            : 'bg-[#FFFDF8] text-[#141414]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1-line quick caption + Gen Z quick fill chips */}
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide text-[#57534E] block mb-1.5">
                  1 câu review thẳng thắn
                </label>
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Nước lèo đỉnh chóp, qua lẹ kẻo hết!"
                  className="w-full bg-[#FFFDF8] border-2 border-[#141414] rounded-[14px] px-3 py-2.5 text-sm font-semibold shadow-[3px_3px_0px_#141414] focus:outline-none focus:ring-2 focus:ring-[#FF451C]"
                />
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar mt-2 pb-1">
                  {QUICK_CAPTIONS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        sfx.playPop(1);
                        setCaption(chip);
                      }}
                      className="shrink-0 bg-[#FFD426] border-2 border-[#141414] rounded-full px-2.5 py-1 text-[10.5px] font-bold cursor-pointer shadow-[2px_2px_0px_#141414] active:translate-y-[1px]"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStampSlam}
              className="zine-btn w-full bg-[#FF451C] text-[#FFFDF8] py-3.5 min-h-[54px] font-display font-extrabold text-base cursor-pointer shrink-0"
            >
              🚩 ĐÓNG DẤU CẮM ĐŨA (+220 XP)
            </button>
          </div>
        )}

        {/* STAGE 3 & 4 — STAMP SLAM, TERRITORY FLIP & LEVEL UP */}
        {(stage === 'stamp' || stage === 'levelup') && (
          <motion.div
            key="impact-stage"
            animate={
              stage === 'stamp'
                ? { x: [-6, 6, -4, 4, -2, 0], y: [4, -4, 2, 0] }
                : { x: 0, y: 0 }
            }
            transition={{ duration: 0.36 }}
            className="flex-1 paper-bg overflow-y-auto no-scrollbar p-3.5 flex flex-col justify-between gap-3"
          >
            <div className="space-y-3">
              {/* Stamped Photo */}
              <div className="relative zine-card p-2 -rotate-1 overflow-hidden">
                <div className="aspect-[4/3] w-full rounded-[14px] overflow-hidden border-2 border-[#141414] relative">
                  <FoodImage
                    src={capturedPhotoUrl || selectedSpot.photoUrl}
                    alt={selectedSpot.dishName}
                    fallbackEmoji={selectedSpot.fallbackEmoji}
                    fallbackBg={selectedSpot.fallbackBg}
                    className="w-full h-full object-cover"
                  />

                  {/* Giant Distressed Rubber Stamp */}
                  <motion.div
                    initial={{ scale: 2.8, opacity: 0, rotate: -26 }}
                    animate={{ scale: 1, opacity: 1, rotate: -10 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 20 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <div className="relative">
                      {/* Ink splatter dots */}
                      <svg
                        viewBox="0 0 120 60"
                        className="absolute -inset-4 w-[calc(100%+32px)] h-[calc(100%+32px)] pointer-events-none"
                        aria-hidden="true"
                      >
                        <circle cx="8" cy="14" r="3" fill="#FF451C" opacity="0.8" />
                        <circle cx="112" cy="44" r="3.5" fill="#FF451C" opacity="0.8" />
                        <circle cx="22" cy="52" r="2.2" fill="#FF451C" opacity="0.7" />
                        <circle cx="104" cy="10" r="2.5" fill="#FF451C" opacity="0.75" />
                      </svg>
                      <div className="border-[5px] border-[#FF451C] bg-[#FFFDF8]/90 px-4 py-2 rounded-xl shadow-[3px_3px_0px_#141414] text-center">
                        <div className="font-display font-extrabold text-xl leading-none text-[#FF451C] tracking-tight">
                          ĐÃ CẮM ĐŨA!
                        </div>
                        <div className="font-mono-num text-[10px] text-[#141414] mt-1 tracking-wider">
                          {userSquad.flag} {userSquad.name.toUpperCase()}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Territory Flip Banner */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.16, type: 'spring', stiffness: 420, damping: 24 }}
                className="zine-card p-3 bg-[#141414] text-[#FFFDF8] text-center"
              >
                <div className="flex items-center justify-center gap-2 text-xs font-extrabold mb-1.5">
                  <span
                    className="px-2 py-0.5 rounded-full line-through opacity-75 border border-[#FFFDF8]/40"
                    style={{ backgroundColor: oldSquad.color, color: oldSquad.textColor }}
                  >
                    {oldSquad.flag} {oldSquad.shortName}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#C8F526]" strokeWidth={2.7} />
                  <span
                    className="px-2 py-0.5 rounded-full border-2 border-[#FFFDF8]"
                    style={{ backgroundColor: userSquad.color, color: userSquad.textColor }}
                  >
                    {userSquad.flag} {userSquad.shortName}
                  </span>
                </div>
                <div className="font-display font-extrabold text-base text-[#C8F526] leading-tight">
                  LẬT KÈO THÀNH CÔNG!
                </div>
                <div className="text-[11px] font-bold text-[#FFFDF8]/90 mt-0.5">
                  QUÁN NÀY GIỜ CỦA HỘI MÌNH!
                </div>
              </motion.div>

              {/* STAGE 4 — Animated XP Surge & Level Up Card */}
              <AnimatePresence>
                {stage === 'levelup' && (
                  <motion.div
                    initial={{ y: 24, opacity: 0, scale: 0.94 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    className="zine-card receipt-edge-bottom p-3.5 bg-[#FFD426]"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-display font-extrabold text-sm flex items-center gap-1">
                        <Sparkles className="w-4 h-4 text-[#FF451C]" strokeWidth={2.7} />
                        {xpBlasted && willLevelUp ? 'THĂNG CẤP BÙNG NỔ!' : 'ĐANG CỘNG +220 XP...'}
                      </span>
                      <span className="font-mono-num text-xs bg-[#FFFDF8] px-2 py-0.5 rounded-md border-2 border-[#141414]">
                        {animatedXp} / {user.xpToNext}
                      </span>
                    </div>

                    <div className="w-full h-4 rounded-full bg-[#FFFDF8] border-2 border-[#141414] overflow-hidden">
                      <motion.div
                        className="h-full bg-[#FF451C]"
                        initial={false}
                        animate={{ width: `${xpPercent}%` }}
                        transition={{ duration: 0.12 }}
                      />
                    </div>

                    {xpBlasted && (
                      <motion.div
                        initial={{ scale: 0.85, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                        className="mt-3 bg-[#FFFDF8] border-2 border-[#141414] rounded-2xl p-3 text-center shadow-[3px_3px_0px_#141414]"
                      >
                        <div className="font-display font-extrabold text-2xl text-[#FF451C] leading-none">
                          LV. {user.level} ➔ LV. {targetLevel}
                        </div>
                        <div className="mt-2 space-y-1 text-xs font-extrabold text-[#141414]">
                          <div className="bg-[#C8F526] border-2 border-[#141414] rounded-lg px-2 py-1">
                            🏆 Danh hiệu mới: THÁNH CƯỚP CỜ QUẬN 1
                          </div>
                          <div className="bg-[#F7F1E5] border-2 border-[#141414] rounded-lg px-2 py-1">
                            🌶️ Sticker mới: Tem Ớt Siêu Cay
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {stage === 'levelup' && (
              <div className="space-y-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playPop(2);
                    setStoryOpen(true);
                  }}
                  className="zine-btn w-full bg-[#FFFDF8] text-[#141414] py-2.5 min-h-[46px] font-display font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>📸 Xuất thẻ khoe Story IG/Locket</span>
                </button>
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  type="button"
                  onClick={handleCommitAndClose}
                  className="zine-btn w-full bg-[#141414] text-[#C8F526] py-3.5 min-h-[54px] font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Khoe lên Feed & Xem Bản Đồ</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.7} />
                </motion.button>
              </div>
            )}
          </motion.div>
        )}

        <StoryVictoryModal
          isOpen={storyOpen}
          photoUrl={capturedPhotoUrl || selectedSpot.photoUrl}
          dishName={selectedSpot.dishName}
          shopName={selectedSpot.shopName}
          levelOverride={targetLevel}
          onClose={() => setStoryOpen(false)}
        />
      </motion.div>
    </AnimatePresence>
  );
}
