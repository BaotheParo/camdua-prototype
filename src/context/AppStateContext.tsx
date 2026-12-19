import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import {
  INITIAL_FEED_POSTS,
  INITIAL_SPOTS,
  INITIAL_USER,
  INITIAL_WAR_LOGS,
  FeedPost,
  Spot,
  UserProfile,
  WarLogEntry,
} from '../data/saigonData';
import { sfx } from '../utils/sfx';

const STORAGE_KEY = 'cam_dua_demo_v2';

interface PersistedState {
  user: UserProfile;
  spots: Spot[];
  feedPosts: FeedPost[];
  matchedSpotIds: string[];
  warLogs: Record<string, WarLogEntry[]>;
  usedVoucherSpotIds: string[];
  lastFlippedSpotId: string | null;
}

export interface CaptureResult {
  leveledUp: boolean;
  newLevel: number;
  flippedTerritory: boolean;
  previousOwner: string;
}

interface AppStateContextValue extends PersistedState {
  isMuted: boolean;
  toggleMute: () => void;
  captureSpot: (
    spotId: string,
    photoUrl: string,
    caption: string,
    ratingTag: string
  ) => CaptureResult;
  addReaction: (postId: string, emoji: string, comboIndex?: number) => void;
  markSpotMatched: (spotId: string) => void;
  redeemVoucher: (spotId: string) => void;
  resetDemo: () => void;
  lastLevelUp: number | null;
  dismissLevelUp: () => void;
}

const DEFAULT_STATE: PersistedState = {
  user: INITIAL_USER,
  spots: INITIAL_SPOTS,
  feedPosts: INITIAL_FEED_POSTS,
  matchedSpotIds: [],
  warLogs: INITIAL_WAR_LOGS,
  usedVoucherSpotIds: [],
  lastFlippedSpotId: null,
};

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!parsed.user || !parsed.spots || !parsed.feedPosts) {
      return DEFAULT_STATE;
    }
    return {
      user: parsed.user,
      spots: parsed.spots,
      feedPosts: parsed.feedPosts,
      matchedSpotIds: parsed.matchedSpotIds ?? [],
      warLogs: parsed.warLogs ?? INITIAL_WAR_LOGS,
      usedVoucherSpotIds: parsed.usedVoucherSpotIds ?? [],
      lastFlippedSpotId: parsed.lastFlippedSpotId ?? null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [isMuted, setIsMuted] = useState(false);
  const [lastLevelUp, setLastLevelUp] = useState<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const toggleMute = useCallback(() => {
    const nextMuted = sfx.toggleMute();
    setIsMuted(nextMuted);
  }, []);

  const captureSpot = useCallback(
    (spotId: string, photoUrl: string, caption: string, ratingTag: string): CaptureResult => {
      const currentSpot = state.spots.find((s) => s.id === spotId);
      const previousOwner = currentSpot?.ownerSquad ?? 'none';
      const flippedTerritory = previousOwner !== state.user.squadId;

      const xpGain = 220;
      const rawXp = state.user.xp + xpGain;
      const leveledUp = rawXp >= state.user.xpToNext;
      const newLevel = leveledUp ? state.user.level + 1 : state.user.level;
      const remainingXp = leveledUp ? rawXp - state.user.xpToNext : rawXp;

      const newPost: FeedPost = {
        id: `live-${Date.now()}`,
        spotId,
        authorName: state.user.name,
        authorAvatar: '🌶️',
        squadId: state.user.squadId,
        photoUrl: photoUrl || currentSpot?.photoUrl || '',
        caption: caption.trim() || 'Vừa cắm đũa xong — quán này giờ của hội mình!',
        ratingTag: ratingTag || 'CHÍNH CHỦ',
        timestamp: 'Vừa xong',
        reactions: { '🔥': 1, '🤤': 1 },
        isLiveCapture: true,
      };

      const newLogEntry: WarLogEntry = {
        id: `w-live-${Date.now()}`,
        time: 'Vừa xong',
        actor: state.user.name,
        squadId: state.user.squadId,
        action: flippedTerritory ? 'cướp cờ lật kèo!' : 'cắm đũa giữ vững quán',
        xpText: `+${xpGain} XP`,
      };

      setState((prev) => {
        const hasNewSticker = prev.user.unlockedStickers.some((s) => s.id === 's-cay-q1');
        const nextStickers =
          leveledUp && !hasNewSticker
            ? [
                ...prev.user.unlockedStickers,
                { id: 's-cay-q1', label: 'Tem Ớt Siêu Cay', emoji: '🌶️', color: '#FF451C' },
              ]
            : prev.user.unlockedStickers;

        const existingLogs = prev.warLogs[spotId] ?? [];

        return {
          ...prev,
          spots: prev.spots.map((spot) =>
            spot.id === spotId
              ? {
                  ...spot,
                  ownerSquad: prev.user.squadId,
                  checkInCount: spot.checkInCount + 1,
                  photoUrl: photoUrl || spot.photoUrl,
                }
              : spot
          ),
          feedPosts: [newPost, ...prev.feedPosts],
          warLogs: {
            ...prev.warLogs,
            [spotId]: [newLogEntry, ...existingLogs].slice(0, 5),
          },
          lastFlippedSpotId: flippedTerritory ? spotId : prev.lastFlippedSpotId,
          user: {
            ...prev.user,
            level: newLevel,
            xp: remainingXp,
            totalCheckIns: prev.user.totalCheckIns + 1,
            territoriesCaptured: flippedTerritory
              ? prev.user.territoriesCaptured + 1
              : prev.user.territoriesCaptured,
            title: newLevel >= 13 ? 'THÁNH CƯỚP CỜ QUẬN 1' : prev.user.title,
            unlockedStickers: nextStickers,
          },
        };
      });

      if (leveledUp) {
        setLastLevelUp(newLevel);
      }

      return {
        leveledUp,
        newLevel,
        flippedTerritory,
        previousOwner,
      };
    },
    [state]
  );

  const addReaction = useCallback((postId: string, emoji: string, comboIndex = 0) => {
    sfx.playPop(comboIndex);
    setState((prev) => ({
      ...prev,
      feedPosts: prev.feedPosts.map((post) =>
        post.id === postId
          ? {
              ...post,
              reactions: {
                ...post.reactions,
                [emoji]: (post.reactions[emoji] ?? 0) + 1,
              },
            }
          : post
      ),
    }));
  }, []);

  const markSpotMatched = useCallback((spotId: string) => {
    setState((prev) => {
      if (prev.matchedSpotIds.includes(spotId)) return prev;
      return {
        ...prev,
        matchedSpotIds: [...prev.matchedSpotIds, spotId],
      };
    });
  }, []);

  const redeemVoucher = useCallback((spotId: string) => {
    sfx.playStampSlam();
    setState((prev) => {
      if (prev.usedVoucherSpotIds.includes(spotId)) return prev;
      return {
        ...prev,
        usedVoucherSpotIds: [...prev.usedVoucherSpotIds, spotId],
      };
    });
  }, []);

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setState(DEFAULT_STATE);
    setLastLevelUp(null);
    sfx.playStampSlam();
  }, []);

  const dismissLevelUp = useCallback(() => {
    setLastLevelUp(null);
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        ...state,
        isMuted,
        toggleMute,
        captureSpot,
        addReaction,
        markSpotMatched,
        redeemVoucher,
        resetDemo,
        lastLevelUp,
        dismissLevelUp,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return ctx;
}
