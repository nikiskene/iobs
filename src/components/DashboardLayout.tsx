import { useState } from 'react';
// src/components/DashboardLayout.tsx
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useChapterAccess } from '../hooks/useChapterAccess';
import { useAuth } from '../hooks/useAuth';
import { ArrowLeft, BookOpen, MessageCircle, Shield, Sparkles, User, Users } from 'lucide-react';
import { adminNavGroups } from './admin/adminNav';

type SidebarLink = { to:string; label:string; icon:React.ElementType };
type SidebarGroup = { title:string; links:SidebarLink[] };

export default function DashboardLayout() {
  const { profile, isAdmin, hasTeamAccess } = useAuth();
  const {hasChapterAccess}=useChapterAccess();
  const location = useLocation();
  const explorerLinks: SidebarLink[] = [
    {to:'/dashboard/settings',label:'Settings',icon:User},
    {to:'/dashboard/settings/email',label:'IOBS Email',icon:User},
    { to: '/dashboard/profile', label: 'Profile', icon: User },
    { to: '/members', label: 'Members', icon: Users },
    { to: '/dashboard/theses', label: 'My Theses', icon: BookOpen },
    { to: '/dashboard/inbox', label: 'Messages', icon: MessageCircle },
  ];
  const isAdminRoute = location.pathname.startsWith('/admin');
  if(hasChapterAccess) explorerLinks.unshift({to:'/chapter-office',label:'My chapter',icon:Users});
  if (hasTeamAccess) explorerLinks.unshift({ to: '/work', label: 'Work', icon: Sparkles }, { to: '/work/waivers', label: 'Waivers', icon: BookOpen });
  const [mobileOpen, setMobileOpen] = useState(false);
  const isInboxRoute = location.pathname.startsWith('/dashboard/inbox');

  return <div className={`min-h-screen pt-[76px] min-[601px]:pt-[88px] ${isAdminRoute ? 'iobs-admin-shell' : 'bg-[#0A0A0A]'}`}><div className={`mx-auto max-w-7xl px-4 py-4 md:px-6 md:py-8 ${isInboxRoute ? 'md:max-w-7xl' : ''}`}><div className="flex flex-col gap-8 lg:flex-row">
    <aside className="hidden w-full shrink-0 lg:block lg:w-64"><div className="sticky top-24 space-y-6">
      <div className="px-3"><h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{isAdminRoute ? 'Institute Admin' : 'Explorer'}</h2><p className="mt-1 truncate text-sm text-zinc-400">{profile?.full_name || 'Explorer'}</p></div>
      {isAdminRoute ? <div className="space-y-6">{adminNavGroups.map((group) => <SidebarGroupBlock key={group.title} group={group} />)}</div> : <div className="space-y-1">{explorerLinks.map((link) => <SidebarNavLink key={link.to} link={link} />)}{isAdmin && <NavLink to="/admin" className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-amber-500 transition-colors hover:bg-amber-400/5 hover:text-amber-400"><Shield className="h-4 w-4" />Admin</NavLink>}</div>}
      <div className="border-t border-white/5 pt-4"><NavLink to="/" className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-zinc-500 transition-colors hover:text-zinc-300"><ArrowLeft className="h-4 w-4" />Back to Site</NavLink></div>
    </div></aside>
    <main id="main-content" className="min-w-0 flex-1"><div className="light-workspace-mobile"><button type="button" aria-expanded={mobileOpen} aria-controls="workspace-navigation" onClick={() => setMobileOpen(!mobileOpen)}>Workspace navigation</button>{mobileOpen && <nav id="workspace-navigation" aria-label="Workspace navigation" onClick={() => setMobileOpen(false)}>{isAdminRoute ? adminNavGroups.map(group => <section key={group.title}><h2>{group.title}</h2>{group.links.map(link => <SidebarNavLink key={link.to} link={link} />)}</section>) : <>{explorerLinks.map(link => <SidebarNavLink key={link.to} link={link} />)}{isAdmin && <NavLink to="/admin">Admin</NavLink>}</>}</nav>}</div><Outlet /></main>
  </div></div></div>;
}

function SidebarGroupBlock({ group }: { group:SidebarGroup }) {
  return <div><h3 className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-600">{group.title}</h3><div className="space-y-1">{group.links.map((link) => <SidebarNavLink key={link.to} link={link} />)}</div></div>;
}
function SidebarNavLink({ link }: { link:SidebarLink }) {
  const Icon = link.icon;
  return <NavLink to={link.to} end={link.to === "/admin" || link.to === "/work"} className={({ isActive }) => `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-white'}`}><Icon className="h-4 w-4" />{link.label}</NavLink>;
}
