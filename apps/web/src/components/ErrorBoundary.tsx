'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex min-h-[400px] items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Something went wrong</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    We encountered an unexpected error. Please try again or contact support if the problem persists.
                  </p>
                </div>
                {process.env.NODE_ENV === 'development' && this.state.error && (
                  <details className="text-left text-xs text-muted-foreground bg-muted p-4 rounded">
                    <summary className="cursor-pointer font-medium mb-2">Error Details</summary>
                    <pre className="whitespace-pre-wrap">{this.state.error.message}</pre>
                    {this.state.error.stack && (
                      <pre className="whitespace-pre-wrap mt-2">{this.state.error.stack}</pre>
                    )}
                  </details>
                )}
                <div className="flex gap-2 justify-center pt-2">
                  <Button onClick={this.handleRetry}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Try Again
                  </Button>
                  <Button variant="outline" asChild>
                    <a href="/dashboard"><Home className="w-4 h-4 mr-2" />Go Home</a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}