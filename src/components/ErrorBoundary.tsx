import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[WebMagazine] Sandbox error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#0c0c0f] p-8 text-center text-[#f4f3ef]">
          <p className="font-mono-code text-xs uppercase tracking-[0.2em] text-rose-400">
            Render Fallback
          </p>
          <h2 className="mt-2 text-2xl font-semibold">
            {this.props.fallbackTitle ?? 'Could not initialize interactive preview'}
          </h2>
          <p className="mt-2 max-w-md text-sm text-neutral-400">{this.state.message}</p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              this.props.onReset?.();
            }}
            className="mt-6 rounded-full bg-white px-5 py-2 text-sm font-medium text-black transition hover:bg-neutral-200"
          >
            Retry Effect
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
