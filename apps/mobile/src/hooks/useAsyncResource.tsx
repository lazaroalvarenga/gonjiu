/**
 * Base hook for async resource fetching
 * Reduces duplication across multiple hooks
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { logger } from '../utils/logger';

export interface UseAsyncResourceOptions<T> {
  /**
   * Function that fetches the resource
   */
  fetcher: () => Promise<T>;

  /**
   * Dependencies that trigger refetch
   */
  deps?: any[];

  /**
   * Whether to fetch immediately on mount
   */
  enabled?: boolean;

  /**
   * Transform function for the data
   */
  transform?: (data: T) => T;

  /**
   * Initial data value
   */
  initialData?: T | null;
}

export interface UseAsyncResourceResult<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Generic hook for fetching async resources
 *
 * @example
 * ```tsx
 * const { data, loading, error, refetch } = useAsyncResource({
 *   fetcher: () => checkInsService.list({ profileId: user?.id }),
 *   deps: [user?.id],
 *   enabled: !!user,
 * });
 * ```
 */
export function useAsyncResource<T>({
  fetcher,
  deps = [],
  enabled = true,
  transform,
  initialData = null,
}: UseAsyncResourceOptions<T>): UseAsyncResourceResult<T> {
  const [data, setData] = useState<T | null>(initialData);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<Error | null>(null);
  const mountedRef = useRef(true);

  const fetchData = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await fetcher();
      const transformedResult = transform ? transform(result) : result;

      if (mountedRef.current) {
        setData(transformedResult);
        setError(null);
      }
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error('Unknown error occurred');

      logger.error('Failed to fetch resource', error, { deps });

      if (mountedRef.current) {
        setError(error);
        setData(null);
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [fetcher, enabled, transform, ...deps]);

  useEffect(() => {
    mountedRef.current = true;
    fetchData();

    return () => {
      mountedRef.current = false;
    };
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
}
