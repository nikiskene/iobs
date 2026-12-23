// src/routes/PublicRoutes.tsx
import { lazy } from 'react';
import { Navigate, Route, useLocation } from 'react-router-dom';

import PublicLayout from './PublicLayout';

import InstitutePublicFrame from '../components/institute/InstitutePublicFrame';


const Homepage = lazy(() => import('../pages/scroll/ScrollPreviewPage'));
const PrinciplesPreviewPage = lazy(() => import('../pages/LightPrinciplesPage'));


const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));
const ChaptersPage = lazy(() => import('../pages/public/ChaptersPage'));
const TeamPage = lazy(() => import('../pages/public/TeamPage'));
const AboutPage = lazy(() => import('../pages/public/AboutPage'));
const MembersDirectoryPage = lazy(() => import('../pages/public/MembersDirectoryPage'));
const MemberProfilePage = lazy(() => import('../pages/public/MemberProfilePage'));
const ThesisPage = lazy(() => import('../pages/public/ThesisPage'));
const JoinPage = lazy(() => import('../pages/public/JoinPage'));
const LegalPage = lazy(() => import('../pages/public/LegalPage'));
const EventsPage = lazy(() => import('../pages/public/EventsPage'));
const EventDetailPage = lazy(() => import('../pages/public/EventDetailPage'));
const ExpeditionsPage = lazy(() => import('../pages/public/ExpeditionsPage'));
const ExpeditionDetailPage = lazy(() => import('../pages/public/ExpeditionDetailPage'));
const CustomExpeditionPage = lazy(() => import('../pages/public/CustomExpeditionPage'));
const YourBeautifulSuccessPage = lazy(() => import('../pages/public/YourBeautifulSuccessPage'));
const YourOSPage = lazy(() => import('../pages/public/YourOSPage'));
const MethodWorldOSPage = lazy(() => import('../pages/public/MethodWorldOSPage'));
const ContactPage = lazy(() => import('../pages/public/ContactPage'));
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'));
const AwardPage = lazy(() => import('../pages/awards/AwardPage'));
const CategoriesPage = lazy(() => import('../pages/awards/CategoriesPage'));
const JudgingPage = lazy(() => import('../pages/awards/JudgingPage'));
const NominationEntry = lazy(() => import('../pages/awards/NominationEntry'));
const AcknowledgementPage = lazy(() => import('../pages/acknowledgement/AcknowledgementPage'));
const AcknowledgementForm = lazy(() => import('../pages/acknowledgement/AcknowledgementForm'));
const MyAcknowledgementsPage = lazy(() => import('../pages/acknowledgement/MyAcknowledgementsPage'));
const EnterAwardPage = lazy(() => import('../pages/awards/EnterAwardPage'));
const PartnersPage = lazy(() => import('../pages/awards/PartnersPage'));
const VoicesPage = lazy(() => import('../pages/awards/VoicesPage'));
const AssemblyPage = lazy(() => import('../pages/awards/AssemblyPage'));
const SchedulePage = lazy(() => import('../pages/public/SchedulePage'));
const WaiverPage = lazy(() => import('../pages/public/WaiverPage'));
const WaiverTermsPage = lazy(() => import('../pages/public/WaiverTermsPage'));
function HomepageRedirect() {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: '/', search, hash }} replace />;
}

export default function PublicRoutes() {
  return (
    <>
      <Route path="/" element={<Homepage />} />
      <Route path="/b1" element={<HomepageRedirect />} />
      <Route path="/b" element={<HomepageRedirect />} />
      <Route path="/principles" element={<PrinciplesPreviewPage />} />

      <Route path="/schedule" element={<InstitutePublicFrame><SchedulePage /></InstitutePublicFrame>} />
      <Route path="/works/waiver" element={<InstitutePublicFrame><WaiverPage /></InstitutePublicFrame>} />
      <Route path="/works/waiver/terms" element={<InstitutePublicFrame><WaiverTermsPage /></InstitutePublicFrame>} />
      <Route path="/work/waiver" element={<Navigate to="/works/waiver" replace />} />
      <Route path="/beta" element={<Navigate to="/" replace />} />
      <Route path="/institute" element={<Navigate to="/" replace />} />
      <Route path="/award" element={<InstitutePublicFrame><AwardPage /></InstitutePublicFrame>} />
      <Route path="/categories" element={<InstitutePublicFrame><CategoriesPage /></InstitutePublicFrame>} />
      <Route path="/judging" element={<InstitutePublicFrame><JudgingPage /></InstitutePublicFrame>} />
      <Route path="/nominate" element={<InstitutePublicFrame><NominationEntry /></InstitutePublicFrame>} />
      <Route path="/award/nominate" element={<InstitutePublicFrame><NominationEntry awardOnly /></InstitutePublicFrame>} />
      <Route path="/acknowledgement" element={<InstitutePublicFrame><AcknowledgementPage /></InstitutePublicFrame>} />
      <Route path="/acknowledgement/nominate" element={<InstitutePublicFrame><AcknowledgementForm /></InstitutePublicFrame>} />
      <Route path="/acknowledgement/mine" element={<InstitutePublicFrame><MyAcknowledgementsPage /></InstitutePublicFrame>} />
      <Route path="/enter" element={<InstitutePublicFrame><EnterAwardPage /></InstitutePublicFrame>} />
      <Route path="/partners" element={<InstitutePublicFrame><PartnersPage /></InstitutePublicFrame>} />
      <Route path="/voices" element={<InstitutePublicFrame><VoicesPage /></InstitutePublicFrame>} />
      <Route path="/assembly" element={<InstitutePublicFrame><AssemblyPage /></InstitutePublicFrame>} />
      <Route path="/your" element={<YourBeautifulSuccessPage />} />
      <Route path="/youros" element={<InstitutePublicFrame><YourOSPage /></InstitutePublicFrame>} />
      <Route path="/your-os" element={<Navigate to="/youros" replace />} />
      <Route path="/method" element={<InstitutePublicFrame><MethodWorldOSPage /></InstitutePublicFrame>} />
      <Route path="/contact" element={<InstitutePublicFrame><ContactPage /></InstitutePublicFrame>} />

      <Route
        path="/about"
        element={
          <InstitutePublicFrame>
            <AboutPage />
          </InstitutePublicFrame>
        }
      />

      <Route path="/chapters" element={<InstitutePublicFrame><ChaptersPage /></InstitutePublicFrame>} />
      <Route path="/team" element={<InstitutePublicFrame><TeamPage /></InstitutePublicFrame>} />
      <Route path="/our-team" element={<Navigate to="/team" replace />} />
      <Route path="/members" element={<PublicLayout><MembersDirectoryPage /></PublicLayout>} />
      <Route path="/members/:profileName" element={<PublicLayout><MemberProfilePage /></PublicLayout>} />

      <Route
        path="/thesis"
        element={
          <InstitutePublicFrame><div className="ibs-cases"><ThesisPage /></div></InstitutePublicFrame>
        }
      />

      <Route
        path="/thesis/:slug"
        element={
          <InstitutePublicFrame><div className="ibs-cases"><ThesisPage /></div></InstitutePublicFrame>
        }
      />

      <Route
        path="/expeditions"
        element={
          <InstitutePublicFrame>
            <ExpeditionsPage />
          </InstitutePublicFrame>
        }
      />

      <Route
        path="/expeditions/custom"
        element={
          <InstitutePublicFrame>
            <CustomExpeditionPage />
          </InstitutePublicFrame>
        }
      />

      <Route
        path="/expeditions/:slug"
        element={
          <InstitutePublicFrame>
            <ExpeditionDetailPage />
          </InstitutePublicFrame>
        }
      />

      <Route
        path="/events"
        element={
          <InstitutePublicFrame>
            <EventsPage />
          </InstitutePublicFrame>
        }
      />

      <Route
        path="/events/:slug"
        element={
          <PublicLayout>
            <EventDetailPage />
          </PublicLayout>
        }
      />

      <Route
        path="/join"
        element={
          <InstitutePublicFrame>
            <JoinPage />
          </InstitutePublicFrame>
        }
      />

      <Route
        path="/legal"
        element={
          <PublicLayout>
            <LegalPage />
          </PublicLayout>
        }
      />

      <Route path="/login" element={<InstitutePublicFrame><LoginPage /></InstitutePublicFrame>} />
      <Route path="*" element={<NotFoundPage />} />
      <Route path="/reset-password" element={<InstitutePublicFrame><ResetPasswordPage /></InstitutePublicFrame>} />
    </>
  );
}
