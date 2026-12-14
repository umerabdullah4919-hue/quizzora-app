import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Monitor, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { soundEngine } from '../utils/soundEngine';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    soundEngine.playClick();
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`flex items-center gap-2 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
          compact
            ? 'border border-amber-400/50 bg-amber-500/20 px-3.5 py-1.5 text-xs text-amber-200 hover:bg-amber-500/30 hover:border-amber-300'
            : 'bg-amber-500 px-4 py-2 text-xs sm:text-sm text-slate-950 hover:bg-amber-400'
        }`}
      >
        <Download className={`h-3.5 w-3.5 ${compact ? 'text-amber-300' : 'text-slate-950'}`} />
        Install App
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#121C2E] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src="/pwa-192x192.png"
                  alt="Quizzora App Icon"
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-2xl border border-amber-400/30 object-cover"
                />
                <div>
                  <h3 id="pwa-install-title" className="font-display text-lg font-bold text-white">
                    Install Quizzora on Desktop
                  </h3>
                  <p className="text-xs text-slate-400">
                    Works offline · Native window & desktop icon
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-5 space-y-2.5 rounded-xl border border-white/10 bg-[#0D1524] p-4 text-sm text-slate-300">
                <p className="font-semibold text-white">iPhone / iPad (Safari):</p>
                <p>1. Tap the <strong>Share</strong> icon in Safari’s bottom toolbar.</p>
                <p>2. Scroll down and select <strong>Add to Home Screen</strong>.</p>
              </div>
            ) : (
              <div className="mt-5 space-y-3 rounded-xl border border-white/10 bg-[#0D1524] p-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <div className="flex items-center gap-2 font-semibold text-white">
                  <Monitor className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>Windows / Mac (Chrome or Edge):</span>
                </div>
                {isInIframe && (
                  <p className="text-amber-200">
                    1. Click <strong>Open Standalone Tab</strong> below first — browsers hide the Desktop Install icon inside preview windows.
                  </p>
                )}
                <p>
                  {isInIframe ? '2.' : '1.'} In the new tab, click <strong>Install App</strong> or the <strong>Install</strong> icon on the right side of the browser address bar (or Chrome menu ⋮ → <strong>Cast, save, and share</strong> → <strong>Install page as app</strong>).
                </p>
                <p>
                  {isInIframe ? '3.' : '2.'} Click <strong>Install</strong> — Quizzora will appear with its icon on your Desktop and Start Menu / Applications.
                </p>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0D1524] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-white/25"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Link Copied' : 'Copy Link'}
              </button>

              {isInIframe && (
                <a
                  href={typeof window !== 'undefined' ? window.location.href : '/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                >
                  Open Standalone Tab
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function DesktopInstallBanner() {
  const { isInstalled } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || dismissed) return null;

  return (
    <div className="border-b border-amber-400/20 bg-[#0E1729]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/pwa-192x192.png"
            alt="Quizzora App Icon"
            referrerPolicy="no-referrer"
            className="h-8 w-8 shrink-0 rounded-lg border border-amber-400/40 object-cover"
          />
          <p className="truncate text-xs sm:text-sm text-slate-200">
            <span className="font-semibold text-white">Quizzora Desktop App</span>
            <span className="hidden sm:inline text-slate-400">
              {' '}— Download to your Desktop with app icon & offline support
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss install banner"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-400/40 bg-[#121C2E] px-3.5 py-2 text-xs font-medium text-amber-200 shadow-lg">
      <span>Offline Mode · Cached questions active</span>
    </div>
  );
}
