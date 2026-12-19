import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, MapPin, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SQUADS } from '../data/saigonData';
import { FoodImage } from './FoodImage';
import { sfx } from '../utils/sfx';

interface StoryVictoryModalProps {
  isOpen: boolean;
  photoUrl?: string;
  dishName?: string;
  shopName?: string;
  levelOverride?: number;
  onClose: () => void;
}

export function StoryVictoryModal({
  isOpen,
  photoUrl,
  dishName,
  shopName,
  levelOverride,
  onClose,
}: StoryVictoryModalProps) {
  const { user, spots } = useAppState();
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const fallbackSpot = spots.find((s) => s.id === 'bun-bo-dong-ba') ?? spots[0];
  const squad = SQUADS[user.squadId];
  const displayLevel = levelOverride ?? user.level;
  const displayTitle = displayLevel >= 13 ? 'THÁNH CƯỚP CỜ QUẬN 1' : user.title;
  const ownedCount = spots.filter((s) => s.ownerSquad === user.squadId).length;

  const handleSaveOrCopy = (label: string) => {
    sfx.playMatchFanfare();
    setSavedNotice(label);
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 z-[60] bg-[#141414]/90 flex flex-col items-center justify-center p-3 overflow-y-auto no-scrollbar"
        role="dialog"
        aria-modal="true"
        aria-label="Thẻ khoe Story IG / Locket"
      >
        <div className="w-full max-w-[300px] space-y-3">
          {/* Close bar */}
          <div className="flex items-center justify-between text-[#FFFDF8]">
            <span className="font-mono-num text-[11px] text-[#C8F526]">
              STORY 9:16 PREVIEW
            </span>
            <button
              type="button"
              onClick={onClose}
              className="zine-btn bg-[#FFFDF8] text-[#141414] w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
              aria-label="Đóng thẻ khoe"
            >
              <X className="w-4 h-4" strokeWidth={2.7} />
            </button>
          </div>

          {/* 9:16 Zine Poster */}
          <motion.div
            initial={{ scale: 0.9, rotate: -2 }}
            animate={{ scale: 1, rotate: -0.6 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            className="paper-bg border-[3px] border-[#141414] rounded-[26px] shadow-[6px_6px_0px_#000] p-3 aspect-[9/16] flex flex-col justify-between relative overflow-hidden"
          >
            {/* Top header */}
            <div className="flex items-center justify-between gap-2">
              <span className="zine-sticker bg-[#FF451C] text-[#FFFDF8] px-2.5 py-1 rounded-lg font-display font-extrabold text-sm -rotate-2">
                CẮM ĐŨA
              </span>
              <span className="zine-sticker bg-[#C8F526] text-[#141414] px-2 py-0.5 rounded-full font-mono-num text-[10px] rotate-2">
                TP.HCM · {ownedCount} QUÁN
              </span>
            </div>

            {/* Hero Photo + Stamp */}
            <div className="relative flex-1 my-3 rounded-[18px] overflow-hidden border-2 border-[#141414] shadow-[3px_3px_0px_#141414]">
              <FoodImage
                src={photoUrl || fallbackSpot.photoUrl}
                alt={dishName || fallbackSpot.dishName}
                fallbackEmoji={fallbackSpot.fallbackEmoji}
                fallbackBg={fallbackSpot.fallbackBg}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-3 bottom-3 bg-[#141414]/88 text-[#FFFDF8] rounded-xl p-2 border border-[#FFFDF8]/30">
                <div className="font-display font-extrabold text-sm leading-tight truncate">
                  {dishName || fallbackSpot.dishName}
                </div>
                <div className="text-[10px] font-bold text-[#C8F526] flex items-center gap-1 mt-0.5 truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span>{shopName || fallbackSpot.shopName}</span>
                </div>
              </div>

              {/* Rubber stamp */}
              <div className="absolute top-3 right-2 border-[3px] border-[#FF451C] bg-[#FFFDF8]/92 px-2 py-1 rounded-lg -rotate-12 shadow-[2px_2px_0px_#141414]">
                <div className="font-display font-extrabold text-[11px] leading-none text-[#FF451C]">
                  ĐÃ CẮM ĐŨA!
                </div>
              </div>
            </div>

            {/* Footer badge */}
            <div className="bg-[#FFD426] border-2 border-[#141414] rounded-2xl p-2.5 shadow-[3px_3px_0px_#141414] space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-display font-extrabold text-lg text-[#141414] leading-none">
                  LV.{displayLevel}
                </span>
                <span
                  className="px-2 py-0.5 rounded-full text-[9px] font-extrabold border border-[#141414]"
                  style={{ backgroundColor: squad.color, color: squad.textColor }}
                >
                  {squad.flag} {squad.shortName}
                </span>
              </div>
              <div className="font-display font-extrabold text-xs text-[#FF451C] leading-tight">
                🏆 {displayTitle}
              </div>
              <div className="flex items-center justify-between text-[9.5px] font-mono-num text-[#57534E] pt-0.5 border-t border-dashed border-[#141414]/40">
                <span>{user.name}</span>
                <span>🔥 {user.streak} NGÀY</span>
              </div>
            </div>
          </motion.div>

          {/* Saved Toast */}
          <AnimatePresence>
            {savedNotice && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="zine-sticker bg-[#C8F526] text-[#141414] px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" strokeWidth={2.8} />
                <span>{savedNotice}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleSaveOrCopy('Đã lưu ảnh thẻ 9:16 vào máy!')}
              className="zine-btn bg-[#FF451C] text-[#FFFDF8] py-2.5 min-h-[44px] font-display font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={2.6} />
              <span>Lưu ảnh</span>
            </button>
            <button
              type="button"
              onClick={() => handleSaveOrCopy('Đã copy thẻ khoe lên clipboard!')}
              className="zine-btn bg-[#FFFDF8] text-[#141414] py-2.5 min-h-[44px] font-display font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" strokeWidth={2.6} />
              <span>Copy thẻ</span>
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
