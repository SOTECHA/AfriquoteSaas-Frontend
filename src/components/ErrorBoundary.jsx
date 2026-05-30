import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
          <h1 className="text-3xl text-ink">Something went wrong</h1>
          <p className="max-w-md text-sm text-ink-3">
            An unexpected error occurred while rendering this page. You can return to the dashboard and try again.
          </p>
          <button onClick={this.handleReset} className="btn-primary">
            Back to safety
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
