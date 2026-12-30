// src/routes/AdminRoutes.tsx
import { lazy } from 'react';
import { Route, Navigate } from 'react-router-dom';

import Navigation from '../components/Navigation';
import DashboardLayout from '../components/DashboardLayout';
import AdminRoute from './AdminRoute';
const VoicesAdmin = lazy(() => import('../pages/admin/VoicesAdmin'));
const NominationsAdmin = lazy(() => import('../pages/admin/NominationsAdmin'));
const BeauAdmin = lazy(() => import('../pages/beau/BeauAdmin'));
const HomepageAdmin=lazy(()=>import('../pages/admin/HomepageAdmin'));
const CmsPagesAdmin = lazy(() => import('../pages/admin/CmsPagesAdmin'));
const AdminHome = lazy(() => import('../pages/admin/AdminHome'));
const AdminCategoryPage = lazy(() => import('../pages/admin/AdminCategoryPage'));
const AwardSiteContentAdmin = lazy(() => import('../pages/admin/AwardSiteContentAdmin'));
const CategoriesAdmin = lazy(() => import('../pages/admin/CategoriesAdmin'));
const ThesesAdmin = lazy(() => import('../pages/admin/ThesesAdmin'));
const ChaptersAdmin = lazy(() => import('../pages/admin/ChaptersAdmin'));
const TeamAdmin = lazy(() => import('../pages/admin/TeamAdmin'));
const LightDesignAdmin = lazy(() => import('../pages/admin/LightDesignAdmin'));
const SiteSettingsAdmin = lazy(() => import('../pages/admin/SiteSettingsAdmin'));
const ScaleWorldsAdmin = lazy(() => import('../pages/admin/ScaleWorldsAdmin'));
const PartnerLogosAdmin = lazy(() => import('../pages/admin/PartnerLogosAdmin'));
const EventsAdmin = lazy(() => import('../pages/admin/events/EventsAdmin'));
const ExpeditionsAdmin = lazy(() => import('../pages/admin/expeditions/ExpeditionsAdmin'));
const ExpeditionInquiriesAdmin = lazy(() => import('../pages/admin/expeditions/ExpeditionInquiriesAdmin'));
const CustomExpeditionInquiriesAdmin = lazy(() => import('../pages/admin/expeditions/CustomExpeditionInquiriesAdmin'));
const ConversationsAdmin = lazy(() => import('../pages/admin/conversations/ConversationsAdmin'));
const ContactMessagesAdmin = lazy(() => import('../pages/admin/ContactMessagesAdmin'));

export default function AdminRoutes() {
  return (
    <Route path="/admin" element={<AdminRoute><Navigation /><DashboardLayout /></AdminRoute>}>
      <Route index element={<AdminHome />} />
      <Route path="beau" element={<BeauAdmin />} />
      <Route path="content/pages" element={<CmsPagesAdmin />} />
      <Route path="content" element={<AdminCategoryPage title="Content" />} />
      <Route path="members" element={<AdminCategoryPage title="Members" />} />
      <Route path="experiences" element={<AdminCategoryPage title="Experiences" />} />
      <Route path="messaging" element={<AdminCategoryPage title="Messaging" />} />
      <Route path="settings" element={<AdminCategoryPage title="Settings" />} />
      <Route path="content/homepage" element={<HomepageAdmin/>} />
      <Route path="content/chapters" element={<HomepageAdmin key="chapters" area="Chapters page"/>} />
      <Route path="content/site-copy" element={<AwardSiteContentAdmin />} />
      <Route path="content/voices" element={<VoicesAdmin />} />
      <Route path="acknowledgements" element={<Navigate to="/admin/content/acknowledgements" replace />} />
      <Route path="content/acknowledgements" element={<NominationsAdmin />} />
      <Route path="content/nominations" element={<Navigate to="/admin/content/acknowledgements" replace />} />
      <Route path="content/recognitions" element={<Navigate to="/admin/content/acknowledgements" replace />} />
      <Route path="content/scale-worlds" element={<ScaleWorldsAdmin />} />
      <Route path="content/about" element={<Navigate to="/admin/content/site-copy?search=AboutPage" replace />} />
      <Route path="content/theses" element={<ThesesAdmin />} />
      <Route path="content/categories" element={<CategoriesAdmin />} />
      <Route path="content/partners" element={<PartnerLogosAdmin />} />
      <Route path="members/chapters" element={<ChaptersAdmin />} />
      <Route path="members/team" element={<TeamAdmin />} />
      <Route path="experiences/events" element={<EventsAdmin />} />
      <Route path="experiences/expeditions" element={<ExpeditionsAdmin />} />
      <Route path="experiences/applications" element={<ExpeditionInquiriesAdmin />} />
      <Route path="experiences/custom" element={<CustomExpeditionInquiriesAdmin />} />
      <Route path="messaging/conversations" element={<ConversationsAdmin />} />
      <Route path="messaging/contact" element={<ContactMessagesAdmin />} />
      <Route path="settings/design" element={<LightDesignAdmin />} />
      <Route path="settings/legacy-design" element={<SiteSettingsAdmin />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Route>
  );
}
