import { useLocation } from 'react-router-dom';
import InstituteBackground from './InstituteBackground';
// src/components/institute/InstituteShell.tsx

import { PropsWithChildren } from 'react';
import InstituteHeader from './InstituteHeader';
import { useImpactScale } from '../../providers/ImpactScaleProvider';
import './instituteHome.css';
import './awardSite.css';
import './foundingStripFix.css';
import './compactAwardLayout.css';
import './locale.css';

export default function InstituteShell({ children }: PropsWithChildren) {
  const { scale } = useImpactScale();
  const legacy = useLocation().pathname === '/';

  return (

        <div className={`institute-shell scale-${scale}`}>
          {legacy && <InstituteBackground />}
          <div className="institute-frame">
            <InstituteHeader />
            {children}
          </div>
        </div>

  );
}
