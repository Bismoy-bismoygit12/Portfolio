import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Cpu,
  Eye,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  RotateCcw,
  Save,
  Send,
  User,
  AlertTriangle,
} from 'lucide-react';
import type { PortfolioData } from '../../types/portfolio';
import {
  discardAdminDraft,
  fetchSessionStatus,
  loadAdminDraft,
  logoutAdmin,
  publishAdminDraft,
  saveAdminDraft,
  type SessionStatus,
} from '../../admin/services/cmsApi';
import { AdminAuthGate } from '../../admin/components/AdminAuthGate';
import {
  AboutStatsEditor,
  HeroProfileEditor,
  OverviewPanel,
  SkillsEditor,
} from '../../admin/components/EditorsPrimary';
import {
  ContactSocialEditor,
  EducationCredentialsEditor,
  ExperienceEditor,
  ProjectsEditor,
} from '../../admin/components/EditorsSecondary';

type AdminTab =
  | 'overview'
  | 'hero'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'education'
  | 'contact';

const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'hero', label: 'Hero & Profile', icon: User },
  { id: 'about', label: 'About & Stats', icon: Cpu },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education & Awards', icon: Award },
  { id: 'contact', label: 'Contact & Social', icon: Mail },
];

interface AdminPageProps {
  onNavigatePublic: (previewDraft?: boolean) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigatePublic }) => {
  const [session, setSession] = useState<SessionStatus | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [draft, setDraft] = useState<PortfolioData | null>(null);
  const [sha, setSha] = useState<string | undefined>(undefined);
  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(false);
  const [storageMode, setStorageMode] = useState<'github' | 'local'>('local');
  const [branch, setBranch] = useState('draft');
  const [dirty, setDirty] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [busyAction, setBusyAction] = useState<'save' | 'publish' | 'discard' | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<'publish' | 'discard' | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const refreshAuthAndDraft = useCallback(async () => {
    setLoadingSession(true);
    try {
      const s = await fetchSessionStatus();
      setSession(s);
      if (s.authenticated) {
        const res = await loadAdminDraft();
        setDraft(res.data);
        setSha(res.sha);
        setHasUnpublishedChanges(res.hasUnpublishedChanges);
        setStorageMode(res.storageMode);
        setBranch(res.branch);
        setDirty(false);
      }
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load CMS state.',
      });
    } finally {
      setLoadingSession(false);
    }
  }, []);

  useEffect(() => {
    refreshAuthAndDraft();
  }, [refreshAuthAndDraft]);

  // Publishing and discarding both rewrite the draft file, which changes its
  // revision id. Reload it so the next save is not rejected as a conflict.
  const syncDraftFromServer = async () => {
    try {
      const res = await loadAdminDraft();
      setDraft(res.data);
      setSha(res.sha);
      setHasUnpublishedChanges(res.hasUnpublishedChanges);
      setStorageMode(res.storageMode);
      setBranch(res.branch);
    } catch {
      // Keep the current editor state; the next save reports any real conflict
    }
  };

  // Warn before a tab close or reload throws away unsaved edits
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const handleSaveDraft = async (): Promise<boolean> => {
    if (!draft) return false;
    setBusyAction('save');
    setNotice(null);
    try {
      const result = await saveAdminDraft(draft, sha);
      setSha(result.sha);
      setStorageMode(result.storageMode);
      setHasUnpublishedChanges(true);
      setDirty(false);
      setNotice({
        type: 'success',
        text: 'Draft saved successfully.',
      });
      return true;
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save draft.',
      });
      return false;
    } finally {
      setBusyAction(null);
    }
  };

  const handlePreview = async () => {
    if (dirty) {
      const ok = await handleSaveDraft();
      if (!ok) return;
    }
    onNavigatePublic(true);
  };

  const handlePublish = async () => {
    setConfirmDialog(null);
    if (dirty) {
      const ok = await handleSaveDraft();
      if (!ok) return;
    }
    setBusyAction('publish');
    setNotice(null);
    try {
      const result = await publishAdminDraft();
      setHasUnpublishedChanges(false);
      setDirty(false);
      setDraft((prev) =>
        prev
          ? {
              ...prev,
              meta: { ...prev.meta, publishedAt: result.publishedAt },
            }
          : prev
      );
      await syncDraftFromServer();
      setNotice({
        type: 'success',
        text:
          result.storageMode === 'github'
            ? 'Draft published to main branch. Vercel rebuild triggered.'
            : 'Draft published live to portfolio.json.',
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to publish draft.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDiscard = async () => {
    setConfirmDialog(null);
    setBusyAction('discard');
    setNotice(null);
    try {
      const result = await discardAdminDraft();
      setDraft(result.data);
      setHasUnpublishedChanges(false);
      setDirty(false);
      await syncDraftFromServer();
      setNotice({
        type: 'success',
        text: 'Draft reverted to published main version.',
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to discard draft.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setDraft(null);
    await refreshAuthAndDraft();
  };

  if (loadingSession) {
    return (
      <div
        className="min-h-svh flex items-center justify-center font-mono text-xs uppercase tracking-[0.22em]"
        style={{ backgroundColor: '#101214', color: '#E0983F' }}
      >
        VERIFYING CMS SESSION...
      </div>
    );
  }

  if (!session || !session.authenticated) {
    return (
      <AdminAuthGate
        status={
          session || {
            authenticated: false,
            expiresAt: null,
            authConfigured: false,
            authSource: 'unconfigured',
            canClaim: false,
          }
        }
        onAuthenticated={refreshAuthAndDraft}
        onReturnHome={() => onNavigatePublic(false)}
      />
    );
  }

  const updateDraft = (next: PortfolioData) => {
    setDraft(next);
    setDirty(true);
  };

  return (
    <div
      className="min-h-svh flex flex-col"
      style={{ backgroundColor: '#101214', color: '#ECEBE7' }}
    >
      {/* Top CMS Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#14171A] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigatePublic(false)}
            className="px-2.5 py-1 border border-[#E0983F]/50 font-display text-xs tracking-[0.16em] text-[#E0983F]"
          >
            BB
          </button>
          <div>
            <div className="font-display text-xs sm:text-sm uppercase tracking-[0.14em] text-white">
              PORTFOLIO CMS
            </div>
            <div className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-neutral-400">
              {dirty
                ? 'UNSAVED LOCAL EDITS'
                : hasUnpublishedChanges
                ? 'UNPUBLISHED DRAFT ON RECORD'
                : 'SYNCED WITH PUBLISHED MAIN'}
            </div>
          </div>
        </div>

        {/* Workflow Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={busyAction !== null}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] border border-white/15 bg-[#1C2024] text-white hover:border-[#E0983F] disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5 text-[#E0983F]" />
            <span>{busyAction === 'save' ? 'Saving...' : 'Save Draft'}</span>
          </button>

          <button
            type="button"
            onClick={handlePreview}
            disabled={busyAction !== null}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] border border-white/15 bg-[#1C2024] text-white hover:border-[#E0983F] disabled:opacity-50"
          >
            <Eye className="h-3.5 w-3.5 text-[#E0983F]" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmDialog('publish')}
            disabled={busyAction !== null}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] bg-[#E0983F] text-[#14100C] font-semibold hover:brightness-110 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{busyAction === 'publish' ? 'Publishing...' : 'Publish'}</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmDialog('discard')}
            disabled={busyAction !== null || (!hasUnpublishedChanges && !dirty)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] border border-red-500/30 text-red-300 hover:bg-red-500/10 disabled:opacity-35"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Discard</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] border border-white/10 text-neutral-400 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Split Layout: Sidebar + Editor Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row">
        <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#14171A] p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="shrink-0 lg:w-full flex items-center gap-3 px-3.5 py-2.5 text-left font-mono text-xs uppercase tracking-[0.12em] transition-colors"
                style={{
                  backgroundColor: active ? 'rgba(224, 152, 63, 0.12)' : 'transparent',
                  color: active ? '#E0983F' : '#A3A3A3',
                  borderLeft: active ? '2px solid #E0983F' : '2px solid transparent',
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </aside>

        <main className="flex-1 p-5 sm:p-8 max-w-5xl">
          {notice && (
            <div
              role="status"
              className="mb-6 px-4 py-3 border flex items-center gap-3 text-xs sm:text-sm"
              style={{
                backgroundColor:
                  notice.type === 'success'
                    ? 'rgba(224, 152, 63, 0.08)'
                    : 'rgba(239, 68, 68, 0.08)',
                borderColor:
                  notice.type === 'success' ? '#E0983F' : 'rgba(239, 68, 68, 0.5)',
                color: notice.type === 'success' ? '#F5E7D3' : '#FCA5A5',
              }}
            >
              {notice.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-[#E0983F] shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />
              )}
              <span>{notice.text}</span>
            </div>
          )}

          {draft && activeTab === 'overview' && (
            <OverviewPanel
              data={draft}
              hasUnpublishedChanges={hasUnpublishedChanges || dirty}
              storageMode={storageMode}
              branch={branch}
            />
          )}
          {draft && activeTab === 'hero' && (
            <HeroProfileEditor data={draft} onChange={updateDraft} />
          )}
          {draft && activeTab === 'about' && (
            <AboutStatsEditor data={draft} onChange={updateDraft} />
          )}
          {draft && activeTab === 'skills' && (
            <SkillsEditor data={draft} onChange={updateDraft} />
          )}
          {draft && activeTab === 'projects' && (
            <ProjectsEditor data={draft} onChange={updateDraft} />
          )}
          {draft && activeTab === 'experience' && (
            <ExperienceEditor data={draft} onChange={updateDraft} />
          )}
          {draft && activeTab === 'education' && (
            <EducationCredentialsEditor data={draft} onChange={updateDraft} />
          )}
          {draft && activeTab === 'contact' && (
            <ContactSocialEditor data={draft} onChange={updateDraft} />
          )}
        </main>
      </div>

      {/* Confirmation Dialog */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md bg-[#181B1F] border border-[#E0983F]/40 p-6 space-y-4">
            <h3 className="font-display text-base uppercase tracking-[0.12em] text-white">
              {confirmDialog === 'publish'
                ? 'Publish Draft to Live Site?'
                : 'Discard Unpublished Draft?'}
            </h3>
            <p className="text-xs leading-relaxed text-neutral-300">
              {confirmDialog === 'publish'
                ? 'This commits your draft content to the main branch and updates the public portfolio immediately.'
                : 'This reverts all draft modifications back to the currently published main version.'}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 font-mono text-xs border border-white/15 text-neutral-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDialog === 'publish' ? handlePublish : handleDiscard}
                className="px-4 py-2 font-mono text-xs font-semibold"
                style={{
                  backgroundColor: confirmDialog === 'publish' ? '#E0983F' : '#DC2626',
                  color: confirmDialog === 'publish' ? '#14100C' : '#FFFFFF',
                }}
              >
                {confirmDialog === 'publish' ? 'Confirm Publish' : 'Confirm Discard'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
