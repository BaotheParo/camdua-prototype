import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Crown, Link2, MapPin, Receipt, Trophy, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SQUADS, Spot, SquadId } from '../data/saigonData';
import { FoodImage } from '../components/FoodImage';
import { sfx } from '../utils/sfx';

type MapSubTab = 'map' | 'leaderboard';

interface TerritoryMapViewProps {
  onCaptureSpot: (spotId: string) => void;
  onOpenSpotDetail: (spotId: string) => void;
}

const DISTRICT_LABELS = [
  { name: 'PHÚ NHUẬN', x: 35, y: 11 },
  { name: 'QUẬN 3', x: 26, y: 31 },
  { name: 'QUẬN 10', x: 18, y: 69 },
  { name: 'QUẬN 1', x: 66, y: 33 },
  { name: 'QUẬN 4', x: 76, y: 86 },
];

const TOP_TITLES = [
  { title: 'Trùm Bún Bò Q1', player: 'Huy Flash', squad: 'thuduc' as SquadId, badge: '🍜', count: '14 tô' },
  { title: 'Vua Vỉa Hè Q3', player: 'Bạn (Khang)', squad: 'q3' as SquadId, badge: '👑', count: '11 quán' },
  { title: 'Thánh Ốc Q4', player: 'Bình Ốc', squad: 'q10' as SquadId, badge: '🐚', count: '9 kèo' },
  { title: 'Chiến Thần Sườn Bì', player: 'Minh Béo', squad: 'q3' as SquadId, badge: '🍖', count: '8 đĩa' },
];

export function TerritoryMapView({ onCaptureSpot, onOpenSpotDetail }: TerritoryMapViewProps) {
  const { user, spots, lastFlippedSpotId } = useAppState();
  const [subTab, setSubTab] = useState<MapSubTab>('map');
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(spots[0]?.id ?? null);
  const [tourMode, setTourMode] = useState(false);
  const [tourToast, setTourToast] = useState<string | null>(null);

  const selectedSpot: Spot | null = useMemo(
    () => spots.find((s) => s.id === selectedSpotId) ?? null,
    [spots, selectedSpotId]
  );

  // Compute Territory Links connecting spots owned by the same squad
  const squadChains = useMemo(() => {
    const groups: Record<'q3' | 'thuduc' | 'q10', Spot[]> = {
      q3: [],
      thuduc: [],
      q10: [],
    };
    spots.forEach((s) => {
      if (s.ownerSquad === 'q3' || s.ownerSquad === 'thuduc' || s.ownerSquad === 'q10') {
        groups[s.ownerSquad].push(s);
      }
    });
    // Sort left-to-right by mapX for clean non-tangled chains
    (['q3', 'thuduc', 'q10'] as const).forEach((id) => {
      groups[id].sort((a, b) => a.mapX - b.mapX);
    });
    return groups;
  }, [spots]);

  const userChain = squadChains.q3;
  const userChainCount = userChain.length;
  const bonusLabel = userChainCount >= 4 ? 'Siêu Food Tour x2.0 XP!' : 'Bonus x1.5 XP';
  const totalChainCost = useMemo(() => {
    return userChain.reduce((sum, s) => {
      const m = s.price.match(/(\d+)/);
      return sum + (m ? Number(m[1]) : 50);
    }, 0);
  }, [userChain]);
  const totalChainKm = useMemo(() => (Math.max(1, userChainCount - 1) * 1.1 + 0.9).toFixed(1), [userChainCount]);

  // Live turf war counts across the 3 squads
  const turfStats = useMemo(() => {
    const counts: Record<'q3' | 'thuduc' | 'q10', number> = { q3: 0, thuduc: 0, q10: 0 };
    spots.forEach((s) => {
      if (s.ownerSquad === 'q3' || s.ownerSquad === 'thuduc' || s.ownerSquad === 'q10') {
        counts[s.ownerSquad] += 1;
      }
    });
    const totalClaimed = Math.max(1, counts.q3 + counts.thuduc + counts.q10);
    return {
      counts,
      totalClaimed,
      pct: {
        q3: Math.round((counts.q3 / totalClaimed) * 100),
        thuduc: Math.round((counts.thuduc / totalClaimed) * 100),
        q10: Math.round((counts.q10 / totalClaimed) * 100),
      },
      rankedSquads: (['q3', 'thuduc', 'q10'] as const)
        .map((id) => ({ id, squad: SQUADS[id], count: counts[id] }))
        .sort((a, b) => b.count - a.count),
    };
  }, [spots]);

  return (
    <div className="space-y-3 pb-4">
      {/* Header */}
      <div>
        <p className="text-xs font-bold text-[#57534E]">Bản đồ Sài Gòn · Live Turf War</p>
        <h1 className="font-display font-extrabold text-[26px] leading-[1.08] text-[#141414]">
          Chiến Trường Sài Gòn
        </h1>
      </div>

      {/* Top Segmented Switcher */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-[#EAE2D3] border-2 border-[#141414] rounded-[18px]">
        <button
          type="button"
          onClick={() => {
            sfx.playPop(0);
            setSubTab('map');
          }}
          className={`min-h-[44px] rounded-[14px] font-display font-extrabold text-xs cursor-pointer transition-all ${
            subTab === 'map'
              ? 'bg-[#FFD426] text-[#141414] border-2 border-[#141414] shadow-[2px_2px_0px_#141414]'
              : 'text-[#57534E]'
          }`}
        >
          🗺️ Bản đồ lãnh thổ
        </button>
        <button
          type="button"
          onClick={() => {
            sfx.playPop(1);
            setSubTab('leaderboard');
          }}
          className={`min-h-[44px] rounded-[14px] font-display font-extrabold text-xs cursor-pointer transition-all ${
            subTab === 'leaderboard'
              ? 'bg-[#FFD426] text-[#141414] border-2 border-[#141414] shadow-[2px_2px_0px_#141414]'
              : 'text-[#57534E]'
          }`}
        >
          🏆 Bảng xếp hạng Hội
        </button>
      </div>

      {/* Pinned Squad Turf War Scoreboard Bar */}
      <div className="zine-card p-3">
        <div className="flex items-center justify-between text-[11px] font-extrabold mb-1.5">
          <span>🌶️ Q3: {turfStats.counts.q3}</span>
          <span>⚡ TĐ: {turfStats.counts.thuduc}</span>
          <span>🎪 Q10: {turfStats.counts.q10}</span>
        </div>
        <div className="w-full h-4 rounded-full border-2 border-[#141414] overflow-hidden flex bg-[#E7E0D2]">
          <motion.div
            className="h-full bg-[#FF451C] border-r-2 border-[#141414]"
            initial={false}
            animate={{ width: `${(turfStats.counts.q3 / turfStats.totalClaimed) * 100}%` }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          />
          <motion.div
            className="h-full bg-[#C8F526] border-r-2 border-[#141414]"
            initial={false}
            animate={{ width: `${(turfStats.counts.thuduc / turfStats.totalClaimed) * 100}%` }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          />
          <motion.div
            className="h-full bg-[#2563EB]"
            initial={false}
            animate={{ width: `${(turfStats.counts.q10 / turfStats.totalClaimed) * 100}%` }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          />
        </div>
      </div>

      {subTab === 'map' ? (
        <div className="space-y-3">
          {/* Food Tour Toggle Chip */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                sfx.playPop(tourMode ? 0 : 2);
                setTourMode((m) => !m);
              }}
              className={`zine-btn px-3 py-2 rounded-full text-xs font-extrabold min-h-[44px] flex items-center gap-1.5 cursor-pointer ${
                tourMode ? 'bg-[#FF451C] text-[#FFFDF8] -rotate-1' : 'bg-[#FFFDF8] text-[#141414]'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" strokeWidth={2.7} />
              <span>Chế độ Tuyến Food Tour</span>
            </button>

            <span className="zine-sticker bg-[#C8F526] text-[#141414] px-2.5 py-1 rounded-full font-mono-num text-[10.5px] rotate-1">
              {userChainCount} quán Q3 · {userChainCount >= 4 ? 'x2.0 XP' : 'x1.5 XP'}
            </span>
          </div>

          {tourMode && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="zine-card p-3 bg-[#FFF7D6] flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="font-display font-extrabold text-xs text-[#141414]">
                  Tuyến Q3 · {totalChainKm} km · ~{userChainCount} món · ~{totalChainCost}k
                </div>
                <div className="text-[10.5px] font-bold text-[#57534E]">
                  {bonusLabel} khi đi trọn chuỗi cùng hội!
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.playMatchFanfare();
                  setTourToast('Đã gửi kèo Tuyến Food Tour vào nhóm Hội Bụng Đói Q3! 🔥');
                  window.setTimeout(() => setTourToast(null), 3200);
                }}
                className="zine-btn shrink-0 bg-[#FF451C] text-[#FFFDF8] px-2.5 py-2 rounded-xl text-[10.5px] font-extrabold min-h-[40px] cursor-pointer"
              >
                Rủ hội phá chuỗi
              </button>
            </motion.div>
          )}

          {tourToast && (
            <div className="zine-sticker bg-[#141414] text-[#C8F526] px-3 py-2 rounded-xl text-[11px] font-bold text-center -rotate-1">
              {tourToast}
            </div>
          )}

          {/* Stylized Neo-Brutalist Saigon SVG Map */}
          <div className="zine-card relative overflow-hidden bg-[#F2E9D8] h-[360px] select-none">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="riverHatch"
                  width="3"
                  height="3"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <line x1="0" y1="0" x2="0" y2="3" stroke="#141414" strokeWidth="0.35" opacity="0.28" />
                </pattern>
              </defs>

              {/* Subtle street grid roads */}
              <path
                d="M 8 28 Q 40 34 90 22 M 5 52 Q 48 48 92 60 M 14 78 Q 52 72 88 82"
                fill="none"
                stroke="#141414"
                strokeWidth="0.7"
                strokeDasharray="2 1.8"
                opacity="0.35"
              />
              <path
                d="M 22 4 L 30 96 M 48 4 L 44 96 M 66 4 L 72 96"
                fill="none"
                stroke="#141414"
                strokeWidth="0.7"
                opacity="0.28"
              />

              {/* Saigon River stylized light blue hatching */}
              <path
                d="M 88 0 C 80 18, 92 34, 82 52 C 74 66, 86 80, 96 100 L 100 100 L 100 0 Z"
                fill="#BFDBFE"
                stroke="#141414"
                strokeWidth="1.2"
              />
              <path
                d="M 88 0 C 80 18, 92 34, 82 52 C 74 66, 86 80, 96 100 L 100 100 L 100 0 Z"
                fill="url(#riverHatch)"
              />

              {/* Ben Nghe canal branch */}
              <path
                d="M 0 88 C 28 84, 52 80, 74 69 C 80 66, 85 65, 92 66"
                fill="none"
                stroke="#93C5FD"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <path
                d="M 0 88 C 28 84, 52 80, 74 69 C 80 66, 85 65, 92 66"
                fill="none"
                stroke="#141414"
                strokeWidth="0.6"
                strokeLinecap="round"
                opacity="0.55"
              />

              {/* Soft territory glow halos around each spot */}
              {spots.map((spot) => {
                const sq = SQUADS[spot.ownerSquad];
                return (
                  <circle
                    key={`zone-${spot.id}`}
                    cx={spot.mapX}
                    cy={spot.mapY}
                    r={spot.ownerSquad === 'none' ? 8 : 11.5}
                    fill={sq.color}
                    opacity={spot.ownerSquad === 'none' ? 0.35 : 0.22}
                    stroke={sq.color}
                    strokeWidth="0.6"
                    strokeDasharray={spot.ownerSquad === 'none' ? '1.6 1.4' : undefined}
                  />
                );
              })}

              {/* PicTrée Food Tour Link Territory Chains */}
              {(['q3', 'thuduc', 'q10'] as const).map((squadId) => {
                const chain = squadChains[squadId];
                if (chain.length < 2) return null;
                const sq = SQUADS[squadId];
                const isUserChain = squadId === user.squadId;
                const dimLine = tourMode && !isUserChain;

                return chain.slice(0, -1).map((fromSpot, idx) => {
                  const toSpot = chain[idx + 1];
                  const isNewlyLinked =
                    fromSpot.id === lastFlippedSpotId || toSpot.id === lastFlippedSpotId;
                  return (
                    <g key={`link-${squadId}-${fromSpot.id}-${toSpot.id}`} opacity={dimLine ? 0.22 : 1}>
                      {/* Thick ink outline */}
                      <line
                        x1={fromSpot.mapX}
                        y1={fromSpot.mapY}
                        x2={toSpot.mapX}
                        y2={toSpot.mapY}
                        stroke="#141414"
                        strokeWidth={isUserChain || isNewlyLinked ? 2.4 : 1.7}
                        strokeLinecap="round"
                      />
                      {/* Marching-ant inner squad color stroke */}
                      <line
                        x1={fromSpot.mapX}
                        y1={fromSpot.mapY}
                        x2={toSpot.mapX}
                        y2={toSpot.mapY}
                        stroke={isNewlyLinked ? '#FFD426' : sq.color}
                        strokeWidth={isUserChain || isNewlyLinked ? 1.3 : 0.9}
                        strokeDasharray="3.2 2.8"
                        strokeLinecap="round"
                        className="march-ants"
                      />
                    </g>
                  );
                });
              })}
            </svg>

            {/* District labels */}
            {DISTRICT_LABELS.map((d) => (
              <div
                key={d.name}
                style={{ left: `${d.x}%`, top: `${d.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none font-mono-num text-[9px] font-bold tracking-wider text-[#141414]/60 bg-[#F7F1E5]/85 px-1.5 py-0.5 rounded border border-[#141414]/30"
              >
                {d.name}
              </div>
            ))}

            {/* Map Corner Sticker */}
            <div className="zine-sticker absolute top-2.5 left-2.5 bg-[#FFFDF8] px-2 py-1 rounded-lg text-[10px] font-mono-num -rotate-2">
              TP.HCM · 8 QUÁN
            </div>

            {/* Floating Food Tour Combo Pill */}
            <div className="zine-sticker absolute bottom-2.5 left-2.5 bg-[#141414] text-[#C8F526] px-2.5 py-1 rounded-full text-[10px] font-mono-num flex items-center gap-1 rotate-[0.8deg] max-w-[90%]">
              <Link2 className="w-3 h-3 shrink-0" strokeWidth={2.5} />
              <span className="truncate">
                Chuỗi {userChainCount} quán Q3 · {bonusLabel}
              </span>
            </div>

            {/* Interactive Spot Pins */}
            {spots.map((spot) => {
              const sq = SQUADS[spot.ownerSquad];
              const isSelected = spot.id === selectedSpotId;
              const isContested = spot.ownerSquad !== user.squadId && spot.ownerSquad !== 'none';

              return (
                <motion.button
                  key={spot.id}
                  type="button"
                  onClick={() => {
                    sfx.playPop(isSelected ? 3 : 1);
                    setSelectedSpotId(spot.id);
                  }}
                  style={{ left: `${spot.mapX}%`, top: `${spot.mapY}%` }}
                  animate={{
                    scale: isSelected ? 1.2 : 1,
                    zIndex: isSelected ? 25 : 10,
                  }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#141414]"
                  aria-label={`${spot.shopName} - ${sq.shortName}`}
                >
                  {/* Pulsing radar ring for contested spots */}
                  {isContested && (
                    <span
                      className="absolute inset-0 rounded-full animate-ping opacity-55"
                      style={{ backgroundColor: sq.color }}
                    />
                  )}

                  <div
                    className={`relative w-11 h-11 rounded-full border-2 border-[#141414] flex items-center justify-center shadow-[3px_3px_0px_#141414] ${
                      isSelected ? 'ring-2 ring-[#141414] ring-offset-2 ring-offset-[#F2E9D8]' : ''
                    }`}
                    style={{ backgroundColor: sq.color }}
                  >
                    <span className="text-lg leading-none">{spot.fallbackEmoji}</span>
                    <span
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full border-2 border-[#141414] bg-[#FFFDF8] text-[10px] flex items-center justify-center shadow-[1px_1px_0px_#141414]"
                    >
                      {sq.flag}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Spot Command Bottom Sheet */}
          <AnimatePresence mode="wait">
            {selectedSpot && (
              <motion.div
                key={selectedSpot.id}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 12, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                className="zine-card p-3 relative"
              >
                <button
                  type="button"
                  onClick={() => setSelectedSpotId(null)}
                  className="zine-sticker absolute -top-2.5 -right-2 bg-[#FFFDF8] w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                  aria-label="Đóng thông tin quán"
                >
                  <X className="w-4 h-4" strokeWidth={2.7} />
                </button>

                <div className="flex gap-3">
                  <div className="w-24 h-24 rounded-[16px] overflow-hidden border-2 border-[#141414] shrink-0">
                    <FoodImage
                      src={selectedSpot.photoUrl}
                      alt={selectedSpot.dishName}
                      fallbackEmoji={selectedSpot.fallbackEmoji}
                      fallbackBg={selectedSpot.fallbackBg}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className="zine-sticker inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold -rotate-1"
                      style={{
                        backgroundColor: SQUADS[selectedSpot.ownerSquad].color,
                        color: SQUADS[selectedSpot.ownerSquad].textColor,
                      }}
                    >
                      {SQUADS[selectedSpot.ownerSquad].flag}{' '}
                      {SQUADS[selectedSpot.ownerSquad].shortName}
                    </span>
                    <h2 className="font-display font-extrabold text-[17px] leading-tight mt-1 truncate">
                      {selectedSpot.dishName}
                    </h2>
                    <p className="text-[11px] font-bold text-[#57534E] flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 text-[#FF451C] shrink-0" strokeWidth={2.5} />
                      <span>
                        {selectedSpot.shopName} · {selectedSpot.distance}
                      </span>
                    </p>
                    <p className="font-mono-num text-[11px] text-[#141414] mt-1">
                      {selectedSpot.ownerSquad === user.squadId
                        ? `Đang giữ vững · ${selectedSpot.checkInCount} lượt cắm`
                        : selectedSpot.ownerSquad === 'none'
                          ? 'Cần 1 check-in để cắm cờ đầu tiên!'
                          : `Cần 1 check-in để lật kèo! (${selectedSpot.checkInCount} lượt)`}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playPop(1);
                      onOpenSpotDetail(selectedSpot.id);
                    }}
                    className="zine-btn col-span-2 bg-[#FFD426] text-[#141414] py-2.5 min-h-[46px] font-display font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Receipt className="w-3.5 h-3.5" strokeWidth={2.6} />
                    <span>Menu & Deal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playShutter();
                      onCaptureSpot(selectedSpot.id);
                    }}
                    className="zine-btn col-span-3 bg-[#FF451C] text-[#FFFDF8] py-2.5 min-h-[46px] font-display font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Camera className="w-4 h-4" strokeWidth={2.6} />
                    <span>Chiếm quán (+220 XP)</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        /* Leaderboard Sub-tab */
        <div className="space-y-3">
          <div className="space-y-2.5">
            <h2 className="font-display font-extrabold text-base flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-[#FF451C]" strokeWidth={2.6} />
              Bảng Vàng Các Hội
            </h2>
            {turfStats.rankedSquads.map((entry, idx) => (
              <div
                key={entry.id}
                className={`zine-card p-3 flex items-center gap-3 ${
                  idx === 0 ? '-rotate-[0.6deg]' : idx === 1 ? 'rotate-[0.6deg]' : ''
                }`}
              >
                <div
                  className="zine-sticker w-10 h-10 rounded-xl flex items-center justify-center font-display font-extrabold text-lg shrink-0"
                  style={{
                    backgroundColor: idx === 0 ? '#FFD426' : idx === 1 ? '#E7E0D2' : '#F4DFC8',
                  }}
                >
                  {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-extrabold text-base truncate">
                      {entry.squad.flag} {entry.squad.name}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-[#57534E]">
                    {entry.squad.members.length} chiến thần đang online
                  </p>
                </div>
                <div
                  className="zine-sticker px-2.5 py-1 rounded-lg font-mono-num text-xs shrink-0"
                  style={{ backgroundColor: entry.squad.color, color: entry.squad.textColor }}
                >
                  {entry.count} quán
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-1">
            <h2 className="font-display font-extrabold text-base flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-[#FFD426]" strokeWidth={2.6} />
              Danh Hiệu Trùm Quán
            </h2>
            {TOP_TITLES.map((t) => {
              const sq = SQUADS[t.squad];
              return (
                <div key={t.title} className="zine-card p-2.5 flex items-center gap-2.5">
                  <div
                    className="zine-sticker w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0"
                    style={{ backgroundColor: sq.color }}
                  >
                    {t.badge}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-extrabold text-sm leading-tight truncate">
                      {t.title}
                    </div>
                    <div className="text-[11px] font-bold text-[#57534E] truncate">
                      {t.player} · {sq.shortName}
                    </div>
                  </div>
                  <span className="zine-sticker bg-[#FFFDF8] px-2 py-0.5 rounded-md font-mono-num text-[11px] shrink-0">
                    {t.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
