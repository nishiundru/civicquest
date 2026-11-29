import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('CivicQuest ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let displayDetail = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; path?: string };
        if (parsed?.error) {
          displayDetail = parsed.path ? `${parsed.error} (${parsed.path})` : parsed.error;
        }
      } catch {
        // Keep plain message
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAFAF9] px-4 text-[#18181B]">
          <div className="w-full max-w-md rounded-lg border border-[#E4E4E7] bg-white p-6">
            <h1 className="font-display text-xl font-bold tracking-[-0.025em] text-[#18181B]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#52525B]">{displayDetail}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#115E59] cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
