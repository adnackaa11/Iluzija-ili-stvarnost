import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Neočekivana greška u aplikaciji.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('App ErrorBoundary caught error:', error, errorInfo);
  }

  private handleReload = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      const isQuota = this.state.errorMessage.toLowerCase().includes('quota exceeded');
      return (
        <div className="min-h-dvh bg-[#030309] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-violet-500/30 bg-[#090918] p-8 text-center">
            <AlertTriangle className="w-10 h-10 text-cyan-300 mx-auto mb-4" />
            <h1 className="font-display text-2xl tracking-wide text-white mb-3">
              Došlo je do prekida veze
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              {isQuota
                ? 'Dnevna besplatna kvota baze podataka je dostignuta. Kvota se obnavlja sljedećeg dana u ponoć (pacifičko vrijeme).'
                : 'Aplikacija je naišla na grešku pri učitavanju ili komunikaciji s bazom podataka. Pokušajte ponovo.'}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white border border-cyan-400/60 bg-cyan-500/10 hover:bg-cyan-500/20 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Osvježi stranicu
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
