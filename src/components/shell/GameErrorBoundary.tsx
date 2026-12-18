"use client";

import Link from "next/link";
import { Component, type ErrorInfo, type ReactNode } from "react";

interface GameErrorBoundaryProps {
  children: ReactNode;
}

interface GameErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class GameErrorBoundary extends Component<GameErrorBoundaryProps, GameErrorBoundaryState> {
  public override state: GameErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  public static getDerivedStateFromError(error: Error): GameErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || "An unexpected runtime interruption occurred.",
    };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("[ETHERIA GameErrorBoundary]", error, errorInfo.componentStack);
  }

  private readonly handleRetry = () => {
    this.setState({ hasError: false, errorMessage: null });
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="etheria-atmosphere flex min-h-screen w-full items-center justify-center px-6">
          <section className="max-w-lg border border-[#d6b779]/25 bg-[#0c1613]/85 px-8 py-10 text-center backdrop-blur-sm">
            <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.35em] text-[#d6b779] uppercase">
              Runtime Interrupted
            </p>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl tracking-[0.12em] text-[#eef2ea]">
              The Passage Unraveled
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#9eb0a7]">
              ETHERIA encountered an unexpected error while preparing the client runtime. Your
              progress is safe to reload.
            </p>
            {this.state.errorMessage ? (
              <p className="mt-4 border border-[#eef2ea]/10 bg-[#060b0a]/70 px-4 py-2.5 font-mono text-xs text-[#9eb0a7]">
                {this.state.errorMessage}
              </p>
            ) : null}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={this.handleRetry}
                className="cursor-pointer border border-[#d6b779]/60 bg-[#d6b779]/10 px-6 py-2.5 text-xs tracking-[0.22em] text-[#eef2ea] uppercase transition hover:border-[#d6b779] hover:bg-[#d6b779]/20"
              >
                Retry Session
              </button>
              <Link
                href="/"
                className="border border-[#eef2ea]/15 px-6 py-2.5 text-xs tracking-[0.22em] text-[#9eb0a7] uppercase transition hover:border-[#eef2ea]/40 hover:text-[#eef2ea]"
              >
                Return to Title
              </Link>
            </div>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
