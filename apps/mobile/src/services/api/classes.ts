/**
 * Classes API service
 * Centralized API calls for classes and class occurrences
 */

import { apiRequest } from '../../utils/apiClient';
import type { Class, ClassOccurrence, CreateClass, UpdateClass } from '@gonjiu/types';

export interface ClassOccurrenceFilters {
  classId?: string;
  startDate?: string;
  endDate?: string;
  dayOfWeek?: number;
}

/**
 * Get list of classes
 */
export async function getClasses(): Promise<Class[]> {
  const response = await apiRequest<Class[]>('/classes', {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch classes');
  }

  return response.data;
}

/**
 * Get a single class by ID
 */
export async function getClass(classId: string): Promise<Class> {
  const response = await apiRequest<Class>(`/classes/${classId}`, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch class');
  }

  return response.data;
}

/**
 * Create a new class
 */
export async function createClass(data: CreateClass): Promise<Class> {
  const response = await apiRequest<Class>('/classes', {
    method: 'POST',
    body: data,
  });

  if (!response.ok) {
    throw new Error('Failed to create class');
  }

  return response.data;
}

/**
 * Update a class
 */
export async function updateClass(
  classId: string,
  data: UpdateClass
): Promise<Class> {
  const response = await apiRequest<Class>(`/classes/${classId}`, {
    method: 'PATCH',
    body: data,
  });

  if (!response.ok) {
    throw new Error('Failed to update class');
  }

  return response.data;
}

/**
 * Get class occurrences
 */
export async function getClassOccurrences(
  filters?: ClassOccurrenceFilters
): Promise<ClassOccurrence[]> {
  const params = new URLSearchParams();
  
  if (filters?.classId) {
    params.append('classId', filters.classId);
  }
  if (filters?.startDate) {
    params.append('startDate', filters.startDate);
  }
  if (filters?.endDate) {
    params.append('endDate', filters.endDate);
  }
  if (filters?.dayOfWeek !== undefined) {
    params.append('dayOfWeek', filters.dayOfWeek.toString());
  }

  const queryString = params.toString();
  const endpoint = queryString
    ? `/class-occurrences?${queryString}`
    : '/class-occurrences';

  const response = await apiRequest<ClassOccurrence[]>(endpoint, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch class occurrences');
  }

  return response.data;
}

/**
 * Get a single class occurrence by ID
 */
export async function getClassOccurrence(
  occurrenceId: string
): Promise<ClassOccurrence> {
  const response = await apiRequest<ClassOccurrence>(
    `/class-occurrences/${occurrenceId}`,
    {
      method: 'GET',
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch class occurrence');
  }

  return response.data;
}

/**
 * Classes service object
 */
export const classesService = {
  list: getClasses,
  get: getClass,
  create: createClass,
  update: updateClass,
  occurrences: {
    list: getClassOccurrences,
    get: getClassOccurrence,
  },
};

