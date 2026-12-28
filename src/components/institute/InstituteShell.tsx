// src/components/institute/InstituteShell.tsx

import { PropsWithChildren } from 'react';
import YourSuccessOptions from './YourSuccessOptions';
import YourSuccessHero from './YourSuccessHero';
import {useLocation} from 'react-router-dom';
import InstituteHeader from './InstituteHeader';
import { useImpactScale } from '../../providers/ImpactScaleProvider';
import './instituteHome.css';
import './awardSite.css';
import './foundingStripFix.css';
import './compactAwardLayout.css';
import './locale.css';

export default function InstituteShell({ children }: PropsWithChildren) {
  const {pathname}=useLocation();
  const { scale } = useImpactScale();

  return (

        <div className={`institute-shell scale-${scale}`}>
          <div className="institute-frame">
            <InstituteHeader />
            {pathname==='/your'&&<YourSuccessHero/>}
            {pathname==='/your'&&<YourSuccessOptions/>}
            {children}
          </div>
        </div>

  );
}
