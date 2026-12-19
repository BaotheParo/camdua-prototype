import { useMemo, useState } from 'react';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { MobileShell, TabId } from './components/MobileShell';
import { LockscreenOverlay } from './components/LockscreenOverlay';
import { SpotDetailDrawer } from './components/SpotDetailDrawer';
import { FeedView } from './views/FeedView';
import { TerritoryMapView } from './views/TerritoryMapView';
import { SwipeMatchView } from './views/SwipeMatchView';
import { ProfileView } from './views/ProfileView';
import { CaptureModal } from './views/CaptureModal';

function AppContent() {
  const { spots } = useAppState();
  const [activeTab, setActiveTab] = useState<TabId>('feed');
  const [captureOpen, setCaptureOpen] = useState(false);
  const [captureSpotId, setCaptureSpotId] = useState<string | null>(null);
  const [detailSpotId, setDetailSpotId] = useState<string | null>(null);
  const [lockscreenOpen, setLockscreenOpen] = useState(false);

  const detailSpot = useMemo(
    () => spots.find((s) => s.id === detailSpotId) ?? null,
    [spots, detailSpotId]
  );

  const openCapture = (spotId?: string) => {
    setDetailSpotId(null);
    setCaptureSpotId(spotId ?? null);
    setCaptureOpen(true);
  };

  const handleCaptureComplete = () => {
    setCaptureOpen(false);
    setCaptureSpotId(null);
    setActiveTab('feed');
  };

  return (
    <MobileShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onOpenCapture={() => openCapture()}
      onOpenLockscreen={() => setLockscreenOpen(true)}
      overlay={
        <>
          <SpotDetailDrawer
            spot={detailSpot}
            onClose={() => setDetailSpotId(null)}
            onCaptureSpot={openCapture}
          />
          <CaptureModal
            isOpen={captureOpen}
            initialSpotId={captureSpotId}
            onClose={() => setCaptureOpen(false)}
            onComplete={handleCaptureComplete}
          />
          <LockscreenOverlay
            isOpen={lockscreenOpen}
            onDismiss={() => setLockscreenOpen(false)}
            onOpenSpotDetail={(spotId) => {
              setActiveTab('feed');
              setDetailSpotId(spotId);
            }}
            onOpenSwipe={() => setActiveTab('swipe')}
          />
        </>
      }
    >
      {activeTab === 'feed' && (
        <FeedView
          onCaptureSpot={openCapture}
          onOpenSpotDetail={(spotId) => setDetailSpotId(spotId)}
        />
      )}
      {activeTab === 'swipe' && <SwipeMatchView onCaptureSpot={openCapture} />}
      {activeTab === 'map' && (
        <TerritoryMapView
          onCaptureSpot={openCapture}
          onOpenSpotDetail={(spotId) => setDetailSpotId(spotId)}
        />
      )}
      {activeTab === 'profile' && <ProfileView />}
    </MobileShell>
  );
}

export function App() {
  return (
    <AppStateProvider>
      <AppContent />
    </AppStateProvider>
  );
}

export default App;
