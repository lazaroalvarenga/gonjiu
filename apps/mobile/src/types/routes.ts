/**
 * Type-safe route definitions
 * Eliminates the need for 'as any' type assertions
 */

export type StudentRoute =
  | '/(student)/home'
  | '/(student)/classes'
  | `/(student)/classes/${string}`
  | '/(student)/progress'
  | '/(student)/invoices'
  | `/(student)/invoices/${string}`
  | '/(student)/check-ins'
  | '/(student)/profile'
  | '/(student)/profile/edit'
  | '/(student)/support';

export type AdminRoute =
  | '/(admin)/dashboard'
  | '/(admin)/students'
  | '/(admin)/students/new'
  | `/(admin)/students/${string}`
  | `/(admin)/students/${string}/edit`
  | '/(admin)/classes'
  | '/(admin)/classes/new'
  | `/(admin)/classes/${string}`
  | '/(admin)/finance'
  | '/(admin)/invoices'
  | `/(admin)/invoices/${string}`
  | '/(admin)/instructors'
  | '/(admin)/instructors/new'
  | `/(admin)/instructors/${string}`
  | '/(admin)/settings'
  | '/(admin)/profile/edit';

export type ProfessorRoute =
  | '/(professor)/dashboard'
  | '/(professor)/classes'
  | '/(professor)/classes/today'
  | `/(professor)/classes/${string}`
  | `/(professor)/classes/${string}/students`
  | `/(professor)/classes/${string}/students/${string}/validate`
  | '/(professor)/students'
  | `/(professor)/students/${string}/progress`
  | `/(professor)/students/${string}/history`
  | '/(professor)/support';

export type GuardianRoute =
  | '/(guardian)/home'
  | '/(guardian)/progress'
  | '/(guardian)/check-ins'
  | '/(guardian)/invoices'
  | `/(guardian)/invoices/${string}`
  | '/(guardian)/profile'
  | '/(guardian)/support'
  | '/(guardian)/select-student';

export type AuthRoute =
  | '/login'
  | '/login-otp'
  | '/login-password'
  | '/signup'
  | '/set-password'
  | '/email-sent'
  | '/user-not-found'
  | '/first-access';

export type AppRoute =
  | StudentRoute
  | AdminRoute
  | ProfessorRoute
  | GuardianRoute
  | AuthRoute;

/**
 * Helper type for route parameters
 */
export type RouteParams<T extends AppRoute> =
  T extends `/${string}/${string}/${infer Param}`
    ? { id: Param }
    : T extends `/${string}/${string}/${string}/${infer Param}`
      ? { id: Param }
      : never;
