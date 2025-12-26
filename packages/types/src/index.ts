import { z } from 'zod';

// Enums
export const RoleSchema = z.enum(['student', 'guardian', 'admin', 'professor']);
export type Role = z.infer<typeof RoleSchema>;

export const SubscriptionStatusSchema = z.enum([
  'active',
  'past_due',
  'canceled',
]);
export type SubscriptionStatus = z.infer<typeof SubscriptionStatusSchema>;

export const InvoiceStatusSchema = z.enum(['open', 'paid', 'overdue']);
export type InvoiceStatus = z.infer<typeof InvoiceStatusSchema>;

export const PaymentMethodSchema = z.enum(['pix', 'manual']);
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

// Auth
export const LoginPayloadSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export type LoginPayload = z.infer<typeof LoginPayloadSchema>;

// Company
export const CompanySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  pix_key: z.string().nullable(),
  logo_url: z.string().url().nullable(),
  notification_email: z.string().email().nullable(),
  notification_phone: z.string().nullable(),
  payment_notifications_enabled: z.boolean(),
  email_notifications_enabled: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Company = z.infer<typeof CompanySchema>;

export const UpdateCompanySchema = z.object({
  name: z.string().min(1).optional(),
  pix_key: z.string().nullable().optional(),
  logo_url: z.string().url().nullable().optional(),
  notification_email: z.string().email().nullable().optional(),
  notification_phone: z.string().nullable().optional(),
  payment_notifications_enabled: z.boolean().optional(),
  email_notifications_enabled: z.boolean().optional(),
});

export type UpdateCompany = z.infer<typeof UpdateCompanySchema>;

// Profile
export const ProfileSchema = z.object({
  id: z.string().uuid(),
  company_id: z.string().uuid(),
  role: RoleSchema,
  full_name: z.string(),
  email: z.string().email(),
  phone: z.string().nullable(),
  birth_date: z.string().date().nullable(),
  avatar_url: z.string().url().nullable(),
  emergency_contact_name: z.string().nullable(),
  emergency_contact_phone: z.string().nullable(),
  medical_notes: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Profile = z.infer<typeof ProfileSchema>;

export const CreateProfileSchema = z.object({
  company_id: z.string().uuid(),
  role: RoleSchema,
  full_name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  birth_date: z.string().date().optional(),
  avatar_url: z.string().url().optional(),
  password: z.string().min(6),
});

export type CreateProfile = z.infer<typeof CreateProfileSchema>;

export const UpdateProfileSchema = z
  .object({
    full_name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    phone: z.string().nullable().optional(),
    birth_date: z.string().date().nullable().optional(),
    avatar_url: z.string().url().nullable().optional(),
    emergency_contact_name: z.string().nullable().optional(),
    emergency_contact_phone: z.string().nullable().optional(),
    medical_notes: z.string().nullable().optional(),
  })
  .refine(
    (data) => {
      const hasName =
        data.emergency_contact_name !== undefined &&
        data.emergency_contact_name !== null &&
        data.emergency_contact_name.trim() !== '';
      const hasPhone =
        data.emergency_contact_phone !== undefined &&
        data.emergency_contact_phone !== null &&
        data.emergency_contact_phone.trim() !== '';

      // Se um campo está preenchido, o outro também deve estar
      if (hasName && !hasPhone) return false;
      if (hasPhone && !hasName) return false;
      return true;
    },
    {
      message:
        'Nome e telefone do contato de emergência devem ser informados juntos',
      path: ['emergency_contact_phone'], // Erro aparece no campo de telefone
    }
  );

export type UpdateProfile = z.infer<typeof UpdateProfileSchema>;

// Profile Guardian
export const ProfileGuardianSchema = z.object({
  id: z.string().uuid(),
  guardian_id: z.string().uuid(),
  student_id: z.string().uuid(),
  created_at: z.string(),
});

export type ProfileGuardian = z.infer<typeof ProfileGuardianSchema>;

export const CreateProfileGuardianSchema = z.object({
  guardian_id: z.string().uuid(),
  student_id: z.string().uuid(),
});

export type CreateProfileGuardian = z.infer<typeof CreateProfileGuardianSchema>;

// Graduation Level
export const GraduationLevelSchema = z.object({
  id: z.string().uuid(),
  company_id: z.string().uuid(),
  name: z.string(),
  belt_color: z.string(),
  order_index: z.number().int(),
  sport_type: z.string().default('bjj'),
  age_category: z.enum(['child', 'adult']).default('adult'),
  degree: z.number().int().default(0),
  min_age: z.number().int().nullable().optional(),
  max_age: z.number().int().nullable().optional(),
  min_time_months: z.number().int().nullable().optional(),
  metadata: z.record(z.any()).default({}),
  created_at: z.string(),
});

export type GraduationLevel = z.infer<typeof GraduationLevelSchema>;

export const CreateGraduationLevelSchema = z.object({
  company_id: z.string().uuid(),
  name: z.string().min(1),
  belt_color: z.string().min(1),
  order_index: z.number().int(),
  sport_type: z.string().default('bjj').optional(),
  age_category: z.enum(['child', 'adult']).default('adult').optional(),
  degree: z.number().int().default(0).optional(),
  min_age: z.number().int().nullable().optional(),
  max_age: z.number().int().nullable().optional(),
  min_time_months: z.number().int().nullable().optional(),
  metadata: z.record(z.any()).default({}).optional(),
});

export type CreateGraduationLevel = z.infer<typeof CreateGraduationLevelSchema>;

// Profile Graduation History
export const ProfileGraduationHistorySchema = z.object({
  id: z.string().uuid(),
  profile_id: z.string().uuid(),
  graduation_level_id: z.string().uuid(),
  awarded_at: z.string(),
  awarded_by: z.string().uuid().nullable(),
  instructor_note: z.string().max(140).nullable(),
  // Legacy field name for backward compatibility
  notes: z.string().max(140).nullable().optional(),
});

export type ProfileGraduationHistory = z.infer<
  typeof ProfileGraduationHistorySchema
>;

export const PromoteStudentSchema = z.object({
  profile_id: z.string().uuid(),
  graduation_level_id: z.string().uuid(),
  instructor_note: z.string().max(140).optional(),
  // Legacy field name for backward compatibility
  notes: z.string().max(140).optional(),
});

export type PromoteStudent = z.infer<typeof PromoteStudentSchema>;

// Product
export const ProductSchema = z.object({
  id: z.string().uuid(),
  company_id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Product = z.infer<typeof ProductSchema>;

export const CreateProductSchema = z.object({
  company_id: z.string().uuid(),
  name: z.string().min(1),
  description: z.string().optional(),
  active: z.boolean().default(true),
});

export type CreateProduct = z.infer<typeof CreateProductSchema>;

// Price
export const PriceSchema = z.object({
  id: z.string().uuid(),
  product_id: z.string().uuid(),
  amount: z.number().int().positive(), // in cents
  currency: z.string().default('BRL'),
  interval_type: z.literal('month'),
  active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Price = z.infer<typeof PriceSchema>;

export const CreatePriceSchema = z.object({
  product_id: z.string().uuid(),
  amount: z.number().int().positive(), // in cents
  currency: z.string().default('BRL'),
  interval_type: z.literal('month'),
  active: z.boolean().default(true),
});

export type CreatePrice = z.infer<typeof CreatePriceSchema>;

// Subscription
export const SubscriptionSchema = z.object({
  id: z.string().uuid(),
  profile_id: z.string().uuid(),
  price_id: z.string().uuid(),
  status: SubscriptionStatusSchema,
  current_period_start: z.string(),
  current_period_end: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Subscription = z.infer<typeof SubscriptionSchema>;

export const CreateSubscriptionSchema = z.object({
  profile_id: z.string().uuid(),
  price_id: z.string().uuid(),
  status: SubscriptionStatusSchema.default('active'),
  current_period_start: z.string(),
  current_period_end: z.string(),
});

export type CreateSubscription = z.infer<typeof CreateSubscriptionSchema>;

// Class
export const ClassSchema = z.object({
  id: z.string().uuid(),
  company_id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  day_of_week: z.number().int().min(0).max(6), // 0 = Sunday
  start_time: z.string(), // TIME format
  end_time: z.string(), // TIME format
  active: z.boolean(),
  instructor_id: z.string().uuid().nullable(),
  capacity: z.number().int().positive().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Class = z.infer<typeof ClassSchema>;

export const CreateClassSchema = z.object({
  company_id: z.string().uuid(),
  name: z.string().min(1),
  description: z.string().optional(),
  day_of_week: z.number().int().min(0).max(6),
  start_time: z.string().regex(/^\d{2}:\d{2}:\d{2}$/), // HH:MM:SS
  end_time: z.string().regex(/^\d{2}:\d{2}:\d{2}$/), // HH:MM:SS
  active: z.boolean().default(true),
  instructor_id: z.string().uuid().optional(),
  capacity: z.number().int().positive().nullable().optional(),
});

export type CreateClass = z.infer<typeof CreateClassSchema>;

// Class Occurrence
export const ClassOccurrenceSchema = z.object({
  id: z.string().uuid(),
  class_id: z.string().uuid(),
  occurrence_date: z.string().date(),
  start_time: z.string(), // TIME format
  end_time: z.string(), // TIME format
  created_at: z.string(),
});

export type ClassOccurrence = z.infer<typeof ClassOccurrenceSchema>;

export const CreateClassOccurrenceSchema = z.object({
  class_id: z.string().uuid(),
  occurrence_date: z.string().date(),
  start_time: z.string().regex(/^\d{2}:\d{2}:\d{2}$/),
  end_time: z.string().regex(/^\d{2}:\d{2}:\d{2}$/),
});

export type CreateClassOccurrence = z.infer<typeof CreateClassOccurrenceSchema>;

// Check-in
export const CheckInSchema = z.object({
  id: z.string().uuid(),
  profile_id: z.string().uuid(),
  class_occurrence_id: z.string().uuid(),
  checked_in_at: z.string(),
  created_at: z.string(),
});

export type CheckIn = z.infer<typeof CheckInSchema>;

export const CreateCheckInSchema = z.object({
  profile_id: z.string().uuid(),
  class_occurrence_id: z.string().uuid(),
});

export type CreateCheckIn = z.infer<typeof CreateCheckInSchema>;

// Invoice
export const InvoiceSchema = z.object({
  id: z.string().uuid(),
  subscription_id: z.string().uuid(),
  status: InvoiceStatusSchema,
  amount: z.number().int().positive(), // in cents
  currency: z.string().default('BRL'),
  due_date: z.string().date(),
  paid_at: z.string().nullable(),
  payment_method: PaymentMethodSchema.nullable(),
  pix_key: z.string().nullable(),
  internal_note: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Invoice = z.infer<typeof InvoiceSchema>;

export const UpdateInvoiceSchema = z.object({
  status: InvoiceStatusSchema.optional(),
  paid_at: z.string().optional(),
  payment_method: PaymentMethodSchema.optional(),
  pix_key: z.string().optional(),
  internal_note: z.string().nullable().optional(),
});

export type UpdateInvoice = z.infer<typeof UpdateInvoiceSchema>;

// Timeline
export const TimelineEventTypeSchema = z.enum([
  'graduation',
  'check_in',
  'payment',
]);
export type TimelineEventType = z.infer<typeof TimelineEventTypeSchema>;

export const TimelineEventSchema = z.object({
  id: z.string().uuid(),
  type: TimelineEventTypeSchema,
  title: z.string(),
  date: z.string(), // ISO date
  relativeDate: z.string().optional(), // "2 days ago"
  icon: z.string(), // icon name
  metadata: z.object({
    graduation_level_id: z.string().uuid().optional(),
    graduation_level_name: z.string().optional(),
    class_occurrence_id: z.string().uuid().optional(),
    class_name: z.string().optional(),
    invoice_id: z.string().uuid().optional(),
    amount: z.number().optional(),
    status: z.string().optional(),
  }),
  instructor_note: z.string().optional(), // if type === 'graduation'
});

export type TimelineEvent = z.infer<typeof TimelineEventSchema>;

export const TimelineResponseSchema = z.object({
  events: z.array(TimelineEventSchema),
  total: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
  hasMore: z.boolean(),
});

export type TimelineResponse = z.infer<typeof TimelineResponseSchema>;

// API Responses
export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  timestamp: z.string(),
  uptime: z.number(),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

// Check-in validation
export const CheckInValidationSchema = z.object({
  can_check_in: z.boolean(),
  reason: z.string().optional(),
});

export type CheckInValidation = z.infer<typeof CheckInValidationSchema>;

// Auth - Check Email
export const CheckEmailPayloadSchema = z.object({
  email: z.string().email(),
});

export type CheckEmailPayload = z.infer<typeof CheckEmailPayloadSchema>;

export const CheckEmailResponseSchema = z.object({
  exists: z.boolean(),
  has_password: z.boolean(),
  full_name: z.string().optional(),
});

export type CheckEmailResponse = z.infer<typeof CheckEmailResponseSchema>;

// Auth - Create Password
export const CreatePasswordPayloadSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export type CreatePasswordPayload = z.infer<typeof CreatePasswordPayloadSchema>;

// Auth - Sign Up
export const SignUpPayloadSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  full_name: z.string().min(2),
});

export type SignUpPayload = z.infer<typeof SignUpPayloadSchema>;

// Auth - Send Password Setup Email
export const SendPasswordSetupEmailPayloadSchema = z.object({
  email: z.string().email(),
});

export type SendPasswordSetupEmailPayload = z.infer<
  typeof SendPasswordSetupEmailPayloadSchema
>;

// Auth - Set Password with Token (DEPRECATED - usar OTP)
export const SetPasswordWithTokenPayloadSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(6),
});

export type SetPasswordWithTokenPayload = z.infer<
  typeof SetPasswordWithTokenPayloadSchema
>;

// Auth - Send OTP
export const SendOTPPayloadSchema = z.object({
  email: z.string().email(),
});

export type SendOTPPayload = z.infer<typeof SendOTPPayloadSchema>;

// Auth - Verify OTP
export const VerifyOTPPayloadSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6, 'Código deve ter 6 dígitos'),
});

export type VerifyOTPPayload = z.infer<typeof VerifyOTPPayloadSchema>;
