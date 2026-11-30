import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Laptop,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { isElectron } from '../utils/isElectron';

interface DownloadWindowsButtonProps {
  variant?: 'navbar' | 'hero' | 'compact';
  className?: string;
}

export const INSTALLER_FILENAME = 'CyberAware-Setup-1.0.0.exe';
export const APP_VERSION = 'v1.0.0';
export const INSTALLER_SIZE = '~134 MB';
export const GITHUB_REPO = 'rupeshspnhr-spec/cyberware';
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO}`;
export const GITHUB_RELEASE_DOWNLOAD_URL = `${GITHUB_REPO_URL}/releases/download/${APP_VERSION}/${INSTALLER_FILENAME}`;
export const GITHUB_RELEASES_PAGE_URL = `${GITHUB_REPO_URL}/releases`;

/**
 * Returns the correct installer download URL depending on runtime environment:
 * - Localhost dev server: uses local downloads directory
 * - Production GitHub Pages / live web: uses official GitHub Releases CDN direct link
 */
export function getInstallerDownloadUrl(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0') {
      return `./downloads/${INSTALLER_FILENAME}`;
    }
  }
  return GITHUB_RELEASE_DOWNLOAD_URL;
}

export const INSTALLER_DOWNLOAD_URL = GITHUB_RELEASE_DOWNLOAD_URL;

export function DownloadWindowsButton({
  variant = 'navbar',
  className = '',
}: DownloadWindowsButtonProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // If running inside the desktop Electron application, do NOT render the download button or modal
  if (isElectron()) {
    return null;
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    if (modalOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // Prevent body scrolling behind modal
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  const triggerInstallerDownload = () => {
    const url = getInstallerDownloadUrl();
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', INSTALLER_FILENAME);
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClick = () => {
    triggerInstallerDownload();
    setModalOpen(true);
  };

  const modalDialog = modalOpen ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5"
      style={{ margin: 0 }}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={() => setModalOpen(false)}
      />

      {/* Modal Card — Strictly centered vertically and horizontally in the middle of viewport */}
      <div className="relative flex max-h-[90vh] w-full max-w-xl flex-col rounded-2xl border border-[#2F3D4F] bg-[#10151C] shadow-2xl backdrop-blur-xl z-10 animate-in fade-in zoom-in-95 duration-150 my-auto">
        {/* Header (Sticky at top of dialog) with matching Laptop icon */}
        <div className="flex shrink-0 items-start justify-between border-b border-[#212B38] p-5 sm:p-6 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 shadow-xs">
              <Laptop className="h-6 w-6 text-emerald-400" aria-hidden="true" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3
                  id="download-modal-title"
                  className="font-display text-lg font-bold text-[#EEF2F6]"
                >
                  CyberAware for Windows
                </h3>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                  {APP_VERSION}
                </span>
              </div>
              <p className="text-xs text-[#8B98AA]">
                Official Standalone Desktop Installer · 64-bit Windows 10 &amp; 11
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="rounded-lg p-1.5 text-[#8B98AA] transition-colors hover:bg-[#1A2330] hover:text-[#EEF2F6]"
            aria-label="Close download dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
          {/* Download Status Banner */}
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Your installer download has started automatically!</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#A7F3D0]">
              <span>
                File: <code className="font-mono font-semibold text-emerald-200">{INSTALLER_FILENAME}</code>
              </span>
              <span>Size: <strong className="font-mono text-emerald-200">{INSTALLER_SIZE}</strong></span>
              <span>Delivery: <strong className="font-mono text-emerald-200">Official GitHub CDN</strong></span>
            </div>
            <div className="mt-2.5 pt-2.5 border-t border-emerald-500/20 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#CBD5E1]">
              <span>If your download didn&apos;t start automatically:</span>
              <a
                href={getInstallerDownloadUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-emerald-300 underline hover:text-emerald-200"
              >
                Click here to start download
              </a>
            </div>
          </div>

          {/* Complete Step-by-Step Installation Guide */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#CBD5E1] mb-2.5">
              Complete Installation Steps (Follow in order):
            </p>

            <div className="space-y-3">
              {/* Step 1 */}
              <div className="flex items-start gap-3 rounded-xl border border-[#212B38] bg-[#0B0F14] p-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 font-mono text-xs font-bold text-emerald-400">
                  1
                </span>
                <div className="text-xs">
                  <p className="font-semibold text-[#EEF2F6]">
                    Locate the Downloaded File
                  </p>
                  <p className="mt-1 text-[#8B98AA] leading-relaxed">
                    Open your browser&apos;s Downloads menu or check your <code className="text-emerald-300 font-mono">Downloads</code> folder. Click <strong className="text-[#EEF2F6]">{INSTALLER_FILENAME}</strong> to open it.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/20 font-mono text-xs font-bold text-amber-400">
                  2
                </span>
                <div className="text-xs">
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-amber-300">
                      Windows SmartScreen Warning (If Shown)
                    </p>
                    <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
                  </div>
                  <p className="mt-1 text-[#CBD5E1] leading-relaxed">
                    If Windows displays <em>&quot;Windows protected your PC&quot;</em>:
                  </p>
                  <ol className="mt-1.5 list-decimal pl-4 space-y-1 text-[#9AA7B8]">
                    <li>Click on the blue underline text: <strong className="text-amber-200">&quot;More info&quot;</strong>.</li>
                    <li>Click the button that appears: <strong className="text-emerald-300">&quot;Run anyway&quot;</strong>.</li>
                  </ol>
                  <p className="mt-1 text-[11px] text-[#8B98AA]">
                    <em>(This prompt is normal for newly compiled academic lab executables).</em>
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start gap-3 rounded-xl border border-[#212B38] bg-[#0B0F14] p-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 font-mono text-xs font-bold text-emerald-400">
                  3
                </span>
                <div className="text-xs">
                  <p className="font-semibold text-[#EEF2F6]">
                    Run the Setup Wizard
                  </p>
                  <p className="mt-1 text-[#8B98AA] leading-relaxed">
                    Choose your preferred installation folder and click <strong className="text-[#EEF2F6]">&quot;Install&quot;</strong>. The setup completes in approximately 5 seconds.
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-start gap-3 rounded-xl border border-[#212B38] bg-[#0B0F14] p-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 font-mono text-xs font-bold text-emerald-400">
                  4
                </span>
                <div className="text-xs">
                  <p className="font-semibold text-[#EEF2F6]">
                    Launch via Desktop or Start Menu
                  </p>
                  <p className="mt-1 text-[#8B98AA] leading-relaxed">
                    The installer automatically creates a <strong className="text-[#EEF2F6]">Desktop shortcut</strong> and a <strong className="text-[#EEF2F6]">Start Menu entry</strong> labelled <em>CyberAware</em>. Double-click the shortcut anytime to launch.
                  </p>
                </div>
              </div>

              {/* Step 5 */}
              <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 font-mono text-xs font-bold text-emerald-400">
                  5
                </span>
                <div className="text-xs">
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-emerald-300">
                      Sign In with Your Website Account
                    </p>
                    <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                  </div>
                  <p className="mt-1 text-[#CBD5E1] leading-relaxed">
                    Open the CyberAware desktop app, click <strong className="text-emerald-300">&quot;Sign In&quot;</strong>, and enter the same account credentials created on this website. Your scan history, quiz scores, and preferences will load automatically!
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Guarantees */}
          <div className="rounded-lg border border-[#212B38] bg-[#0B0F14] p-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8B98AA]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Windows 10 &amp; 11 (64-bit Compatible)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Shares Unified User Database
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              100% Virus &amp; Malware Free
            </span>
          </div>
        </div>

        {/* Footer Actions (Sticky at bottom of dialog) */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#212B38] p-4 sm:p-5 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerInstallerDownload}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-[#06110D] transition-colors hover:bg-emerald-400 active:scale-95 shadow-sm"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Installer (.exe)</span>
            </button>

            <a
              href={GITHUB_RELEASES_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2F3D4F] bg-[#161D26] px-3.5 py-2.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:bg-[#1E2734] hover:text-[#EEF2F6]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
              <span>GitHub Releases</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="rounded-lg border border-[#2F3D4F] bg-[#161D26] px-5 py-2.5 text-xs font-semibold text-[#CBD5E1] transition-colors hover:bg-[#1E2734] hover:text-[#EEF2F6]"
          >
            Got It / Close
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      {variant === 'navbar' && (
        <button
          type="button"
          onClick={handleClick}
          title="Download CyberAware Windows Desktop App"
          className={`hidden md:inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-emerald-400 transition-all duration-150 hover:border-emerald-500/50 hover:bg-emerald-500/20 active:scale-95 shadow-xs shrink-0 ${className}`}
        >
          <Laptop className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
          <span className="hidden 2xl:inline">Download CyberAware for Windows</span>
          <span className="hidden md:inline 2xl:hidden">Download Windows App</span>
        </button>
      )}

      {variant === 'hero' && (
        <button
          type="button"
          onClick={handleClick}
          className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-lg border border-emerald-500/40 bg-gradient-to-r from-emerald-500/15 to-teal-500/15 px-5 py-2.5 text-sm font-semibold text-emerald-300 shadow-sm transition-all duration-150 hover:border-emerald-500/70 hover:from-emerald-500/25 hover:to-teal-500/25 hover:text-emerald-200 active:scale-95 ${className}`}
        >
          <Laptop className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>Download CyberAware for Windows</span>
          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
            {APP_VERSION}
          </span>
        </button>
      )}

      {variant === 'compact' && (
        <button
          type="button"
          onClick={handleClick}
          className={`inline-flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20 ${className}`}
        >
          <Laptop className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          <span>Download CyberAware for Windows</span>
        </button>
      )}

      {/* Render modal directly into document.body via Portal to escape header's containing block and center perfectly */}
      {mounted && typeof document !== 'undefined' && modalDialog
        ? createPortal(modalDialog, document.body)
        : modalDialog}
    </>
  );
}
