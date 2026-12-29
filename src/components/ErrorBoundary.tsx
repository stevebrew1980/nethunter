import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error) {
    console.error('RootShell runtime error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#070b0e] text-[#d8e7e2] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#0c1217] border border-[#1d2d35] rounded-lg p-6 space-y-4">
            <h1 className="font-display text-xl font-semibold text-[#ff5c6a]">Terminal Session Interrupted</h1>
            <p className="text-sm text-[#8ea6a0] leading-relaxed break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-[#34f5a8] text-[#070b0e] rounded-md hover:bg-[#5df7ba] transition-colors"
            >
              Reload Session
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
