import {Component, type ErrorInfo, type ReactNode} from 'react';
import {AlertTriangle, RefreshCw} from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {hasError: false, message: ''};

  static getDerivedStateFromError(error: Error): State {
    let message = 'Une erreur inattendue est survenue.';
    if (error.message.includes('permission') || error.message.includes('PERMISSION_DENIED')) {
      message = 'Accès refusé par les règles de sécurité. Veuillez vous connecter.';
    }
    return {hasError: true, message};
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F4F7F5] p-6">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <AlertTriangle size={28} />
            </div>
            <h1 className="mt-4 font-display text-xl font-extrabold text-[#10243E]">
              Oups, une erreur s’est produite
            </h1>
            <p className="mt-2 text-sm text-slate-600">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#0B7A3E] px-6 text-sm font-bold text-white"
            >
              <RefreshCw size={16} />
              Recharger l’application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
