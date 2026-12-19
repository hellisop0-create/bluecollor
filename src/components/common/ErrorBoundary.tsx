import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Kaarshud ErrorBoundary:', error);

    // A deployment can leave an open tab with an old Vite chunk URL. Retry
    // once so the browser fetches the current index/chunk manifest.
    const message = error.message || '';
    const isDynamicImportError =
      /failed to fetch dynamically imported module|dynamically imported module|loading chunk/i.test(message);
    if (isDynamicImportError) {
      try {
        const recoveryKey = 'kaarshud_dynamic_import_recovery';
        if (!sessionStorage.getItem(recoveryKey)) {
          sessionStorage.setItem(recoveryKey, 'true');
          window.location.reload();
        }
      } catch {
        // Keep the visible error screen if browser storage is unavailable.
      }
    }
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      if (/failed to fetch dynamically imported module|dynamically imported module|loading chunk/i.test(friendly)) {
        friendly = 'A new version of the website is available. Reloading the latest version…';
      }
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          friendly = `Database access issue (${parsed.operationType} on ${parsed.path}): ${parsed.error}`;
        }
      } catch {
        // plain error message
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bc-bg-main)] text-[var(--bc-text-primary)]">
          <div className="max-w-md w-full bc-surface-elevated rounded-2xl p-8 text-center space-y-4 bc-blue-glow">
            <div className="w-12 h-12 mx-auto rounded-xl bg-[#EF5350]/15 text-[#EF5350] flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold">Something went wrong</h1>
            <p className="text-sm text-[var(--bc-text-secondary)] break-words">{friendly}</p>
            <button
              onClick={() => window.location.reload()}
              className="bc-btn-primary inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
