import { ReactNode, useState, useEffect } from "react";
import { Spinner } from "@/components/ui/loading-spinner";
import { ErrorState, DataLoadErrorState } from "@/components/ui/error-states";
import { cn } from "@/lib/utils";

interface AsyncStateWrapperProps {
  isLoading: boolean;
  error?: Error | string | null;
  onRetry?: () => void;
  loadingFallback?: ReactNode;
  errorFallback?: ReactNode;
  emptyState?: ReactNode;
  isEmpty?: boolean;
  children: ReactNode;
  className?: string;
  minLoadingTime?: number; // Minimum time to show loading state
}

export function AsyncStateWrapper({
  isLoading,
  error,
  onRetry,
  loadingFallback,
  errorFallback,
  emptyState,
  isEmpty = false,
  children,
  className,
  minLoadingTime = 0,
}: AsyncStateWrapperProps) {
  const [showLoading, setShowLoading] = useState(isLoading);

  useEffect(() => {
    if (isLoading) {
      setShowLoading(true);
    } else if (minLoadingTime > 0) {
      const timer = setTimeout(() => setShowLoading(false), minLoadingTime);
      return () => clearTimeout(timer);
    } else {
      setShowLoading(false);
    }
  }, [isLoading, minLoadingTime]);

  if (showLoading) {
    return (
      <div className={cn("animate-fade-in", className)}>
        {loadingFallback || (
          <div className="flex items-center justify-center py-16">
            <Spinner size="lg" />
          </div>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("animate-fade-in", className)}>
        {errorFallback || (
          <DataLoadErrorState onRetry={onRetry} />
        )}
      </div>
    );
  }

  if (isEmpty && emptyState) {
    return (
      <div className={cn("animate-fade-in", className)}>
        {emptyState}
      </div>
    );
  }

  return <div className={cn("animate-fade-in", className)}>{children}</div>;
}

// Hook for managing async data state
interface UseAsyncStateOptions<T> {
  initialData?: T;
  loadingDelay?: number;
}

interface AsyncState<T> {
  data: T | undefined;
  isLoading: boolean;
  error: Error | null;
}

export function useAsyncState<T>(
  fetchFn: () => Promise<T>,
  deps: any[] = [],
  options: UseAsyncStateOptions<T> = {}
) {
  const [state, setState] = useState<AsyncState<T>>({
    data: options.initialData,
    isLoading: true,
    error: null,
  });

  const refetch = async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const data = await fetchFn();
      setState({ data, isLoading: false, error: null });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err : new Error(String(err)),
      }));
    }
  };

  useEffect(() => {
    refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ...state, refetch };
}

// Simulated loading hook for mock data
export function useSimulatedLoading(duration: number = 1000) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  const reload = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), duration);
  };

  return { isLoading, reload };
}
