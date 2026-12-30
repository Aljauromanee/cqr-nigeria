import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  ExternalLink,
  FileEdit,
  FileText,
  Handshake,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { usePageMeta, useSite } from '../../context/SiteContext.tsx';
import { apiRequest, formatDate } from '../../lib/api.ts';
import type { DashboardStats } from '../../types/cqrn.ts';
import { CqrnLogo } from '../../components/CqrnBrand.tsx';
import { ThemeToggle } from '../../components/ThemeToggle.tsx';
import { CandidatesModule } from '../../components/admin/CandidatesModule.tsx';
import { BlogsModule } from '../../components/admin/BlogsModule.tsx';
import { CommentsModule } from '../../components/admin/CommentsModule.tsx';
import { MediaLibraryModule } from '../../components/admin/MediaLibraryModule.tsx';
import { ContentModule } from '../../components/admin/ContentModule.tsx';
import { OfficesModule, PartnersModule } from '../../components/admin/OfficesPartnersModule.tsx';
import { MessagesModule, SettingsModule } from '../../components/admin/MessagesSettingsModule.tsx';

type AdminTab =
  | 'overview'
  | 'candidates'
  | 'blogs'
  | 'comments'
  | 'media'
  | 'content'
  | 'offices'
  | 'partners'
  | 'messages'
  | 'settings';

interface OverviewPayload {
  stats: DashboardStats;
  recentCandidates: Array<{
    id: string;
    referenceNumber: string;
    fullName: string;
    stateOfOrigin: string;
    status: string;
    createdAt: string;
  }>;
  recentMessages: Array<{
    id: string;
    fullName: string;
    subject: string;
    isRead: boolean;
    createdAt: string;
  }>;
  deploymentStatus: {
    envPasswordConfigured: boolean;
    jwtSecretConfigured: boolean;
    appUrlConfigured: boolean;
    contactInfoConfigured: boolean;
    logoUploaded: boolean;
    heroMediaUploaded: boolean;
    supabaseConfigured?: boolean;
    supabaseConnected?: boolean;
  };
}

const SIDEBAR_ITEMS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'candidates', label: 'Candidates', icon: Users },
  { id: 'blogs', label: 'Blog Management', icon: FileText },
  { id: 'comments', label: 'Comments', icon: MessageSquare },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'content', label: 'Page Management', icon: FileEdit },
  { id: 'offices', label: 'Offices & Branches', icon: Building2 },
  { id: 'partners', label: 'Partners', icon: Handshake },
  { id: 'messages', label: 'Contact Messages', icon: Mail },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminDashboardPage() {
  const { site, auth, logout, toast } = useSite();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [overview, setOverview] = useState<OverviewPayload | null>(null);

  usePageMeta('Admin Dashboard | CQRN', 'CQRN administrative content management dashboard.');

  useEffect(() => {
    if (auth.checked && !auth.authenticated) {
      navigate('/admin/login', { replace: true });
    }
  }, [auth.checked, auth.authenticated, navigate]);

  const loadOverview = useCallback(async () => {
    if (!auth.authenticated) return;
    try {
      const data = await apiRequest<OverviewPayload>('/api/admin/overview', {}, true);
      setOverview(data);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to load overview.', 'error');
    }
  }, [auth.authenticated, toast]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  async function handleLogout() {
    await logout();
    navigate('/admin/login', { replace: true });
  }

  if (!auth.authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAFD] text-sm text-[#687586]">
        Checking administrator session...
      </div>
    );
  }

  const stats = overview?.stats;
  const pendingAlerts =
    (stats?.pendingCandidates || 0) + (stats?.pendingComments || 0) + (stats?.unreadMessages || 0);

  const summaryCards = [
    { label: 'Total Registered Candidates', value: stats?.totalCandidates ?? 0, tab: 'candidates' as AdminTab },
    { label: 'Pending Registrations', value: stats?.pendingCandidates ?? 0, tab: 'candidates' as AdminTab },
    { label: 'Approved Candidates', value: stats?.approvedCandidates ?? 0, tab: 'candidates' as AdminTab },
    { label: 'Total Blog Posts', value: stats?.totalBlogs ?? 0, tab: 'blogs' as AdminTab },
    { label: 'Published Articles', value: stats?.publishedBlogs ?? 0, tab: 'blogs' as AdminTab },
    { label: 'Pending Comments', value: stats?.pendingComments ?? 0, tab: 'comments' as AdminTab },
    { label: 'Total Media Files', value: stats?.totalMedia ?? 0, tab: 'media' as AdminTab },
    { label: 'Total Contact Messages', value: stats?.totalMessages ?? 0, tab: 'messages' as AdminTab },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#07346B] text-white">
      <div className="flex h-[72px] items-center justify-between gap-3 border-b border-white/10 px-5">
        <div className="flex items-center gap-3 min-w-0">
          <CqrnLogo logoUrl={site?.settings.logoMediaUrl} sizeClass="h-9 w-9 shrink-0" />
          <span className="font-display text-sm font-bold tracking-wide truncate">CQRN ADMIN</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="rounded p-1 text-white/70 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#0756A5] text-white'
                  : 'text-[#EAF4FF]/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#EAF4FF]/85 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7FAFD] text-[#202B3C]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar */}
      {mobileSidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close sidebar"
            className="flex-1 bg-black/50"
            onClick={() => setMobileSidebarOpen(false)}
          />
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-[#0756A5]/12 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="rounded-lg border border-[#0756A5]/20 p-2 text-[#07346B] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-base font-bold text-[#07346B] truncate sm:text-lg">
              {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <ThemeToggle />
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#0756A5]/20 px-3 py-1.5 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
            >
              View Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => {
                if ((stats?.pendingCandidates || 0) > 0) setActiveTab('candidates');
                else if ((stats?.pendingComments || 0) > 0) setActiveTab('comments');
                else setActiveTab('messages');
              }}
              title={`${pendingAlerts} pending items`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#0756A5]/20 text-[#07346B] hover:bg-[#EAF4FF]"
            >
              <Bell className="h-4 w-4" />
              {pendingAlerts > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold text-white tabular-nums">
                  {pendingAlerts}
                </span>
              ) : null}
            </button>

            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-[#07346B]">{auth.username}</p>
              <p className="text-[11px] text-[#687586]">Administrator</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === 'overview' ? (
            <div className="space-y-8">
              {/* 8 Summary Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {summaryCards.map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    onClick={() => setActiveTab(card.tab)}
                    className="rounded-xl border border-[#0756A5]/12 bg-white p-5 text-left transition-all hover:border-[#0756A5]/40 hover:shadow-md"
                  >
                    <p className="text-xs font-medium text-[#687586]">{card.label}</p>
                    <p className="mt-2 font-display text-3xl font-bold text-[#07346B] tabular-nums">
                      {card.value}
                    </p>
                  </button>
                ))}
              </div>

              {/* Quick Actions */}
              <section className="rounded-xl border border-[#0756A5]/12 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-[#07346B]">Quick Actions</h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('blogs')}
                    className="rounded-lg bg-[#0756A5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#07346B]"
                  >
                    Publish Blog Article
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('media')}
                    className="rounded-lg border border-[#0756A5]/25 px-4 py-2 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
                  >
                    Upload Logo / Media
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('candidates')}
                    className="rounded-lg border border-[#0756A5]/25 px-4 py-2 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
                  >
                    Review Candidates
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('offices')}
                    className="rounded-lg border border-[#0756A5]/25 px-4 py-2 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
                  >
                    Add Office Branch
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('content')}
                    className="rounded-lg border border-[#0756A5]/25 px-4 py-2 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
                  >
                    Update Website Content
                  </button>
                </div>
              </section>

              {/* Recent Activity */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-xl border border-[#0756A5]/12 bg-white p-6">
                  <h2 className="font-display text-base font-bold text-[#07346B]">
                    Recent Candidate Registrations
                  </h2>
                  {overview?.recentCandidates.length ? (
                    <ul className="mt-4 divide-y divide-[#0756A5]/10 text-sm">
                      {overview.recentCandidates.map((c) => (
                        <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                          <div className="min-w-0">
                            <p className="font-semibold text-[#202B3C] truncate">{c.fullName}</p>
                            <p className="text-xs text-[#687586]">
                              {c.referenceNumber} · {c.stateOfOrigin}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-[#0756A5] shrink-0">
                            {c.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 text-sm text-[#687586]">No registrations yet.</p>
                  )}
                </section>

                <section className="rounded-xl border border-[#0756A5]/12 bg-white p-6">
                  <h2 className="font-display text-base font-bold text-[#07346B]">
                    Recent Contact Messages
                  </h2>
                  {overview?.recentMessages.length ? (
                    <ul className="mt-4 divide-y divide-[#0756A5]/10 text-sm">
                      {overview.recentMessages.map((m) => (
                        <li key={m.id} className="flex items-center justify-between gap-3 py-3">
                          <div className="min-w-0">
                            <p className="font-semibold text-[#202B3C] truncate">{m.subject}</p>
                            <p className="text-xs text-[#687586]">
                              {m.fullName} · {formatDate(m.createdAt)}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-[#0756A5] shrink-0">
                            {m.isRead ? 'Read' : 'Unread'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 text-sm text-[#687586]">No messages received yet.</p>
                  )}
                </section>
              </div>
            </div>
          ) : null}

          {activeTab === 'candidates' ? <CandidatesModule onDataChange={() => void loadOverview()} /> : null}
          {activeTab === 'blogs' ? <BlogsModule onDataChange={() => void loadOverview()} /> : null}
          {activeTab === 'comments' ? <CommentsModule onDataChange={() => void loadOverview()} /> : null}
          {activeTab === 'media' ? <MediaLibraryModule onDataChange={() => void loadOverview()} /> : null}
          {activeTab === 'content' ? <ContentModule /> : null}
          {activeTab === 'offices' ? <OfficesModule onDataChange={() => void loadOverview()} /> : null}
          {activeTab === 'partners' ? <PartnersModule onDataChange={() => void loadOverview()} /> : null}
          {activeTab === 'messages' ? <MessagesModule onDataChange={() => void loadOverview()} /> : null}
          {activeTab === 'settings' ? (
            <SettingsModule deploymentStatus={overview?.deploymentStatus || null} />
          ) : null}
        </main>
      </div>
    </div>
  );
}
