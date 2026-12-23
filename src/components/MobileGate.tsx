import { useState, useSyncExternalStore, type ReactNode } from 'react';
import MobileHome from '@/os/MobileHome';

// Narrow viewports, plus phones held in landscape (wide, but far too short for the desktop)
const mobileQuery = window.matchMedia('(max-width: 767px), (max-height: 500px) and (pointer: coarse)');

function subscribe(onChange: () => void) {
  mobileQuery.addEventListener('change', onChange);
  return () => mobileQuery.removeEventListener('change', onChange);
}

export default function MobileGate({ children }: { children: ReactNode }) {
  const isMobile = useSyncExternalStore(subscribe, () => mobileQuery.matches);
  // Kept separate from isMobile so rotating or resizing doesn't undo the choice; a reload does
  const [forceDesktop, setForceDesktop] = useState(false);

  if (isMobile && !forceDesktop) {
    return <MobileHome onShowDesktop={() => setForceDesktop(true)} />;
  }

  return <>{children}</>;
}
