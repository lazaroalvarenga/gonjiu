import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
// TODO: Re-enable when types package is rebuilt
// import { TimelineEvent, TimelineResponse } from '@gonjiu/types';
type TimelineEvent = any; // Temporary until types package is rebuilt
type TimelineResponse = any; // Temporary until types package is rebuilt
import { apiRequest } from '../src/utils/apiClient';

type PeriodFilter = 'all' | 'month' | '3months' | '6months' | 'year';

export function useTimeline(
  profileId: string | null,
  period: PeriodFilter = 'all'
) {
  const { user, isAuthenticated } = useAuth();
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const limit = 50;

  const fetchTimeline = useCallback(
    async (reset = false) => {
      if (!isAuthenticated || !user || !profileId) {
        setLoading(false);
        return;
      }

      const currentOffset = reset ? 0 : offset;
      setLoading(true);
      setError(null);

      try {
        const response = await apiRequest<TimelineResponse>(
          `/timeline/${profileId}?period=${period}&limit=${limit}&offset=${currentOffset}`,
          {
            method: 'GET',
          }
        );

        if (!response.ok) {
          throw new Error('Erro ao buscar timeline');
        }

        const data = response.data;
        if (data) {
          if (reset) {
            setEvents(data.events);
          } else {
            setEvents((prev) => [...prev, ...data.events]);
          }
          setTotal(data.total);
          setHasMore(data.hasMore);
          setOffset(currentOffset + data.events.length);
        }
      } catch (err: any) {
        console.error('Error fetching timeline:', err);
        setError(err.message || 'Erro ao carregar timeline');
        if (reset) {
          setEvents([]);
        }
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, user, profileId, period, offset]
  );

  useEffect(() => {
    fetchTimeline(true);
  }, [profileId, period]); // Reset when profileId or period changes

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchTimeline(false);
    }
  }, [loading, hasMore, fetchTimeline]);

  return {
    events,
    loading,
    error,
    total,
    hasMore,
    loadMore,
    refetch: () => fetchTimeline(true),
  };
}
