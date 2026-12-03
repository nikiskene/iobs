import { LIGHT_NAV } from '../../content/lightSiteContent';
import { useAwardSiteContent } from '../../providers/AwardSiteContentProvider';
// src/components/institute/InstituteHeader.tsx

import { useEffect, useRef, useState } from 'react';
import { Briefcase, Inbox, LogIn, LogOut, Menu, Shield, User, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import InstituteLogo from '../InstituteLogo';
import { useBeauAccess } from '../../hooks/useBeauAccess';
import { useChapterAccess } from '../../hooks/useChapterAccess';
import { useAuth } from '../../hooks/useAuth';
import { useUnreadMessages } from '../../hooks/messaging/useUnreadMessages';
import { supabase } from '../../lib/supabase';
import { LANGUAGE_OPTIONS, useLocale, type Locale } from '../../providers/LocaleProvider';

import { useNominationMode } from '../../providers/NominationModeProvider';

export default function InstituteHeader() {
  const { get, translate: tr } = useAwardSiteContent();
  const PUBLIC_LINKS = LIGHT_NAV.map(([path, key, field]) => [path, get(key)?.[field] || '']);
  const { mode } = useNominationMode();
  const nominationLink = mode === 'acknowledgement' ? '/acknowledgement' : '/nominate';
  const { locale, setLocale, t } = useLocale();
  const { user, profile, isAdmin, hasTeamAccess } = useAuth();
  const {hasChapterAccess}=useChapterAccess();
  const {hasBeauAccess}=useBeauAccess();
  const unreadCount = useUnreadMessages();
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [hasSubmissions, setHasSubmissions] = useState(false);

  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') { setMobileOpen(false); setAccountOpen(false); } };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, []);
  useEffect(() => { setMobileOpen(false); setAccountOpen(false); }, [location.pathname, location.hash]);
  useEffect(() => {
    const close = (event: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(event.target as Node)) setAccountOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  useEffect(() => { if (!user) { setHasSubmissions(false); return; } void supabase.from('acknowledgement_nominations').select('id').eq('submitted_by', user.id).limit(1).then(({ data }) => setHasSubmissions(Boolean(data?.length))); }, [user?.id]);
  async function logout() { await supabase.auth.signOut(); setAccountOpen(false); navigate('/'); }
  const accountName = profile?.full_name || user?.email || 'Member';
  const initial = accountName.charAt(0).toUpperCase();

  return (
    <>
      <a className="light-skip" href="#main-content">{tr("Skip to content")}</a>
      <header className="institute-header">
        <Link className="institute-logo" to="/" aria-label={tr("Institute of Beautiful Success")}>
          <InstituteLogo tone={location.pathname === '/' ? 'negative' : 'positive'} />
        </Link>
        <nav aria-label={tr("Main navigation")}>
          {PUBLIC_LINKS.map(([to, label]) => <Link to={to} key={to}>{tr(label)}</Link>)}
        {hasBeauAccess && <Link to="/beau">BEAU</Link>}
        </nav>
        <div className="institute-header-actions">
          <select className="language-switcher" value={locale} onChange={(event) => setLocale(event.target.value as Locale)} aria-label={tr("Language")}>
            {LANGUAGE_OPTIONS.map((option) => <option value={option.code} key={option.code}>{option.short}</option>)}
          </select>
          <Link className={`enter-link${mode === 'acknowledgement' ? ' acknowledgement-link' : ''}`} to={nominationLink}>{mode === 'acknowledgement' ? tr('Acknowledgement') : t('nav.nominate')}</Link>
          {user ? <div className="institute-account" ref={menuRef}>
            <button type="button" className="institute-account-trigger" onClick={() => setAccountOpen((open) => !open)} aria-label={`Open account menu for ${accountName}`} aria-expanded={accountOpen}>
              {profile?.photo_url ? <img src={profile.photo_url} alt="" /> : <span>{initial}</span>}{!!unreadCount && <b>{unreadCount > 9 ? '9+' : unreadCount}</b>}
            </button>
            {accountOpen && <AccountMenu name={accountName} isAdmin={isAdmin} hasTeamAccess={hasTeamAccess} hasChapterAccess={hasChapterAccess} hasSubmissions={hasSubmissions} unreadCount={unreadCount} logout={logout} />}
          </div> : <Link className="institute-login" to="/login" aria-label={tr("Log in")}><LogIn /></Link>}
          <button type="button" className="institute-menu-trigger" onClick={() => setMobileOpen((open) => !open)} aria-label={tr("Toggle menu")} aria-expanded={mobileOpen} aria-controls="institute-mobile-navigation">{mobileOpen ? <X /> : <Menu />}</button>
        </div>
      </header>
      {mobileOpen && <div id="institute-mobile-navigation" className="institute-mobile-nav">
        {PUBLIC_LINKS.map(([to, label]) => <Link to={to} key={to}>{tr(label)}</Link>)}
        <Link to={nominationLink}>{mode === 'acknowledgement' ? tr('Acknowledgement') : t('nav.nominate')}</Link>
        {user ? <>{hasBeauAccess&&<Link to="/beau">BEAU</Link>}<Link to="/dashboard/profile">{tr("Profile")}</Link><Link to="/dashboard/settings">{tr("Settings")}</Link><Link to="/dashboard/settings/email">{tr("IOBS Email")}</Link><Link to="/dashboard/inbox">{tr("Inbox")}{unreadCount ? ` (${unreadCount})` : ''}</Link>{hasChapterAccess && <Link to="/chapter-office">{tr("My chapter")}</Link>}{hasTeamAccess && <Link to="/work">{tr("Work")}</Link>}{isAdmin && <Link to="/admin">{tr("Admin")}</Link>}<button type="button" onClick={logout}>{tr("Log out")}</button></> : <Link to="/login">{tr("Log in")}</Link>}
      </div>}
    </>
  );
}

function AccountMenu({ name, isAdmin, hasTeamAccess, hasChapterAccess, hasSubmissions, unreadCount, logout }: { name:string; isAdmin:boolean; hasTeamAccess:boolean; hasChapterAccess:boolean; hasSubmissions:boolean; unreadCount:number; logout:()=>void }) {
  const { translate: tr } = useAwardSiteContent();
  return <div className="institute-account-menu"><strong>{name}</strong><Link to="/dashboard/profile"><User />{tr("Profile")}</Link><Link to="/dashboard/settings"><User />{tr("Settings")}</Link><Link to="/dashboard/settings/email"><User />{tr("IOBS Email")}</Link>{hasSubmissions && <Link to="/acknowledgement/mine">{tr("My submissions")}</Link>}<Link to="/dashboard/inbox"><Inbox /> {tr("Inbox")} {unreadCount ? `(${unreadCount})` : ''}</Link>{hasChapterAccess && <Link to="/chapter-office"><Briefcase />{tr("My chapter")}</Link>}{hasTeamAccess && <Link to="/work"><Briefcase />{tr("Work")}</Link>}{isAdmin && <Link to="/admin"><Shield />{tr("Admin")}</Link>}<button type="button" onClick={logout}><LogOut />{tr("Log out")}</button></div>;
}
