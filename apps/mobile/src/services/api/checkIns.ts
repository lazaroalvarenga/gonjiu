/**
 * Check-ins API service
 * Centralized API calls for check-ins
 */

import { apiRequest } from '../../utils/apiClient';
import type { CheckIn, CreateCheckIn } from '@gonjiu/types';

export interface CheckInFilters {
  profileId?: string;
  classOccurrenceId?: string;
  startDate?: string;
  endDate?: string;
}

export interface CheckInListResponse {
  data: CheckIn[];
  total?: number;
}

/**
 * Get list of check-ins
 */
export async function getCheckIns(
  filters?: CheckInFilters
): Promise<CheckIn[]> {
  const params = new URLSearchParams();
  
  if (filters?.profileId) {
    params.append('profileId', filters.profileId);
  }
  if (filters?.classOccurrenceId) {
    params.append('classOccurrenceId', filters.classOccurrenceId);
  }
  if (filters?.startDate) {
    params.append('startDate', filters.startDate);
  }
  if (filters?.endDate) {
    params.append('endDate', filters.endDate);
  }

  const queryString = params.toString();
  const endpoint = queryString ? `/check-ins?${queryString}` : '/check-ins';

  const response = await apiRequest<CheckIn[]>(endpoint, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch check-ins');
  }

  return response.data;
}

/**
 * Create a new check-in
 */
export async function createCheckIn(
  data: CreateCheckIn
): Promise<CheckIn> {
  const response = await apiRequest<CheckIn>('/check-ins', {
    method: 'POST',
    body: data,
  });

  if (!response.ok) {
    throw new Error('Failed to create check-in');
  }

  return response.data;
}

/**
 * Delete a check-in
 */
export async function deleteCheckIn(checkInId: string): Promise<void> {
  const response = await apiRequest(`/check-ins/${checkInId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete check-in');
  }
}

/**
 * Check-ins service object
 */
export const checkInsService = {
  list: getCheckIns,
  create: createCheckIn,
  delete: deleteCheckIn,
};

