# MVP Enhancements Plan: Timeline, Notes, Payment History

## Overview
Three focused enhancements to improve visibility and context for student progress tracking.

---

## Feature A: Unified Student Timeline

### User Stories

**Student:**
- As a student, I want to see a unified timeline of my progress (graduations, check-ins, payments) so I can understand my journey at a glance.

**Guardian:**
- As a guardian, I want to see a unified timeline of my student's progress so I can track their evolution without navigating multiple screens.

**Instructor:**
- As an instructor, I want to see a unified timeline of a student's progress so I can understand their history before validating new progressions.

**Admin:**
- As an admin, I want to see a unified timeline of any student's progress so I can have complete context when resolving issues.

### Scope Boundaries

**IN SCOPE:**
- Single unified timeline view showing: graduations, check-ins, payment status changes (paid/overdue)
- Chronological ordering (newest first, with option to reverse)
- Minimal filtering: optional period filter (all, month, 3 months, 6 months, year)
- Tap to navigate to existing detail screens (class details, invoice details, progress detail)
- Read-only for all roles

**OUT OF SCOPE:**
- Creating new events from timeline
- Editing events from timeline
- Filtering by event type
- Search functionality
- Export/print
- Notifications based on timeline events
- Social sharing
- Comments on timeline items

### UX Rules

**Layout:**
- Vertical timeline with left-aligned items
- Each item: icon (state-based) + short title (max 40 chars) + date (relative: "2 days ago" or absolute: "Jan 15, 2024")
- Group by month (optional, can be simple list)
- No decorative lines between items (minimal visual noise)
- Tap entire row to navigate to detail (if applicable)

**States:**
- Graduation: trophy icon, "Promovido para [Belt]", date
- Check-in: checkmark icon, "Presença confirmada", class name + date
- Payment: currency icon, "Fatura paga" or "Fatura vencida", amount + date
- Status change: info icon, "Status alterado", description + date

**Empty State:**
- "Nenhum evento registrado ainda"
- Neutral, factual tone

**Loading:**
- Skeleton or minimal spinner
- No progress bars or percentages

### Acceptance Criteria

- [ ] Timeline shows graduations, check-ins, and payment status changes
- [ ] Items are ordered chronologically (newest first by default)
- [ ] Each item shows icon, title, and date
- [ ] Tapping an item navigates to existing detail screen (if applicable)
- [ ] Optional period filter works correctly
- [ ] Empty state displays when no events
- [ ] Timeline loads in < 2 seconds for typical student (50-100 events)
- [ ] All roles can view timeline (read-only)
- [ ] No new navigation section required (embedded in existing screens)

---

## Feature B: Instructor Short Notes

### User Stories

**Instructor:**
- As an instructor, I want to add a short note (max 140 chars) when validating a student's progression so I can record context without complexity.

**Admin:**
- As an admin, I want to see notes added by instructors during progress validation so I can understand the context of graduations.

**Student/Guardian:**
- As a student/guardian, I want to see notes added by instructors (if visible) so I can understand the context of my progress.

### Scope Boundaries

**IN SCOPE:**
- Optional note field (max 140 chars) attached to graduation validation
- Single-line or small textarea input
- Character counter (140 - current)
- Save only when changed
- Minimal success feedback
- Notes visible in progress timeline and graduation history
- Read-only for Student/Guardian

**OUT OF SCOPE:**
- Editing notes after creation
- Deleting notes
- Notes on check-ins
- Notes on payments
- Threading/replies
- Emojis/attachments
- Rich text formatting
- Mentions/tags
- Search notes
- Export notes

### UX Rules

**Input:**
- Small textarea (2-3 lines visible)
- Character counter: "X/140" (subtle, bottom-right)
- Placeholder: "Observação opcional (máx. 140 caracteres)"
- "Salvar" button only enabled when text changed
- Success: brief toast or inline checkmark (1-2 seconds)

**Display:**
- In graduation history: show note below graduation details
- In timeline: show note as subtitle if present
- Truncate at 140 chars (never exceeds)
- Neutral, factual presentation

**Validation:**
- Max 140 characters (hard limit)
- No special character restrictions
- Trim whitespace on save

### Acceptance Criteria

- [ ] Note input appears in graduation validation flow (Instructor/Admin only)
- [ ] Character limit enforced (140 chars)
- [ ] Character counter displays correctly
- [ ] Save button only enabled when text changed
- [ ] Success feedback appears after save
- [ ] Notes display in graduation history
- [ ] Notes display in timeline (if present)
- [ ] Notes are read-only for Student/Guardian
- [ ] Notes are stored with graduation record
- [ ] No notes on check-ins or payments

---

## Feature C: Payment Status History

### User Stories

**Student:**
- As a student, I want to see my payment history in my profile so I can understand my financial status at a glance.

**Guardian:**
- As a guardian, I want to see payment history for my student so I can track financial responsibility.

**Admin:**
- As an admin, I want to see payment history for any student so I can resolve payment issues.

### Scope Boundaries

**IN SCOPE:**
- List of invoices with status, date, amount
- Most recent first
- Clear state colors (paid: green, pending: yellow, overdue: red)
- Tap to navigate to invoice detail (existing screen)
- Embedded in Student Profile screen
- Read-only for all roles

**OUT OF SCOPE:**
- Payment actions from history
- Filtering by status
- Search functionality
- Export/print
- Payment method details
- Transaction IDs
- Refund history
- Payment plans/installments
- Financial reports/analytics

### UX Rules

**Layout:**
- Card-based list in Student Profile
- Each item: status badge + amount + due date
- Most recent first
- Overdue items visually prioritized (red background or border)
- Tap entire row to navigate to invoice detail

**States:**
- Paid: green badge, "Pago", date, amount
- Pending: yellow badge, "Pendente", due date, amount
- Overdue: red badge, "Vencido", due date, amount

**Empty State:**
- "Nenhuma fatura registrada"
- Neutral, factual tone

**Loading:**
- Skeleton or minimal spinner

### Acceptance Criteria

- [ ] Payment history displays in Student Profile
- [ ] List shows status, date, amount for each invoice
- [ ] Most recent invoices appear first
- [ ] Overdue invoices are visually highlighted
- [ ] Tapping an invoice navigates to invoice detail
- [ ] Empty state displays when no invoices
- [ ] All roles can view history (read-only)
- [ ] No new navigation section required (embedded in profile)

---

## Data Model Changes

### New Tables/Columns

**1. Timeline Events (Virtual/Computed)**
- No new table needed; computed from existing tables:
  - `profile_graduation_history` (graduations)
  - `check_ins` (attendance)
  - `invoices` (payment status changes)

**2. Graduation Notes**
- Add column to existing `profile_graduation_history`:
  - `instructor_note TEXT` (max 140 chars, nullable)

**3. Payment History**
- Use existing `invoices` table
- No new columns needed

### Indexes

```sql
-- Already exists: idx_profile_graduation_history_profile_id
-- Already exists: idx_check_ins_profile_id
-- Already exists: idx_invoices_subscription_id
-- Already exists: idx_invoices_status
-- Already exists: idx_invoices_due_date

-- Add composite index for timeline queries
CREATE INDEX idx_check_ins_profile_created ON check_ins(profile_id, created_at DESC);
CREATE INDEX idx_graduation_history_profile_awarded ON profile_graduation_history(profile_id, awarded_at DESC);
```

### RLS Implications

**Timeline:**
- Students: can view their own timeline
- Guardians: can view timeline of their students
- Instructors: can view timeline of students in their company
- Admins: can view timeline of any student in their company

**Notes:**
- Students/Guardians: can read notes (if visible)
- Instructors/Admins: can create notes during graduation
- No editing/deleting (out of scope)

**Payment History:**
- Students: can view their own invoices
- Guardians: can view invoices of their students
- Admins: can view all invoices in their company

---

## API/Data Access Strategy

### Approach: Supabase Client Queries (Not RPC)

**Rationale:**
- Simpler to maintain
- Better TypeScript integration
- Easier to paginate
- No need for complex SQL functions

### Endpoints

**1. Timeline**
```
GET /api/timeline/:profileId?period=all|month|3months|6months|year&limit=50&offset=0
```
- Returns unified timeline events
- Paginated (limit/offset)
- Period filter optional
- Single query with UNION or multiple queries merged in code

**2. Graduation Notes**
- Part of existing graduation endpoints:
  - `POST /api/graduations/promote` - add note
  - `GET /api/graduations/history/:profileId` - includes notes

**3. Payment History**
```
GET /api/invoices?profileId=xxx&limit=20&offset=0
```
- Use existing endpoint
- Already supports profileId filter

### TypeScript Types

```typescript
export type TimelineEventType = 'graduation' | 'check_in' | 'payment';

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  title: string;
  date: string; // ISO date
  relativeDate?: string; // "2 days ago"
  icon: string; // icon name
  metadata: {
    // Type-specific data
    graduation_level_id?: string;
    graduation_level_name?: string;
    class_occurrence_id?: string;
    class_name?: string;
    invoice_id?: string;
    amount?: number;
    status?: string;
  };
  instructor_note?: string; // if type === 'graduation'
}

export interface TimelineResponse {
  events: TimelineEvent[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}
```

### Pagination Strategy

- Default: 50 events per page
- Offset-based pagination
- Client-side merge of different event types
- Or: Single SQL query with UNION (more performant)

**Recommended:** Single query with UNION for better performance:

```sql
SELECT 
  'graduation' as event_type,
  id,
  profile_id,
  awarded_at as event_date,
  graduation_level_id as related_id,
  instructor_note
FROM profile_graduation_history
WHERE profile_id = $1 AND awarded_at >= $2

UNION ALL

SELECT 
  'check_in' as event_type,
  id,
  profile_id,
  created_at as event_date,
  class_occurrence_id as related_id,
  NULL as instructor_note
FROM check_ins
WHERE profile_id = $1 AND created_at >= $2

UNION ALL

SELECT 
  'payment' as event_type,
  id,
  subscription_id as profile_id, -- need to join to get profile_id
  updated_at as event_date,
  id as related_id,
  NULL as instructor_note
FROM invoices
WHERE subscription_id IN (SELECT id FROM subscriptions WHERE profile_id = $1)
  AND updated_at >= $2

ORDER BY event_date DESC
LIMIT $3 OFFSET $4;
```

---

## UI Implementation Plan

### Screen Locations

**1. Timeline**
- **Student Progress Screen:** Add "Timeline" section or replace existing timeline with unified version
- **Guardian Progress Screen:** Same as student
- **Instructor Student Progress Screen:** Add "Timeline" section
- **Admin Student Details Screen:** Add "Timeline" section

**2. Notes**
- **Instructor Student Progress Screen:** Add note input in "Validar Progressão" modal
- **All Progress Screens:** Display notes in graduation history and timeline

**3. Payment History**
- **Student Profile Screen:** Add "Histórico de Pagamentos" card
- **Guardian Profile Screen:** Same as student (for their student)
- **Admin Student Details Screen:** Already exists in financial section

### New Components

**1. TimelineList**
- Location: `apps/mobile/components/TimelineList.tsx`
- Props: `events: TimelineEvent[]`, `onEventPress?: (event: TimelineEvent) => void`
- Features: Vertical list, icon + title + date, tap handler

**2. TimelineItem**
- Location: `apps/mobile/components/TimelineItem.tsx`
- Props: `event: TimelineEvent`, `onPress?: () => void`
- Features: Row layout, icon, title, date, optional note

**3. NoteInput**
- Location: `apps/mobile/components/NoteInput.tsx`
- Props: `value: string`, `onChange: (text: string) => void`, `maxLength: number`
- Features: Textarea, character counter, validation

**4. PaymentHistoryCard**
- Location: `apps/mobile/components/PaymentHistoryCard.tsx`
- Props: `invoices: Invoice[]`, `onInvoicePress?: (invoice: Invoice) => void`
- Features: List of invoices, status badges, tap handler

### Loading/Empty/Error States

**Timeline:**
- Loading: Skeleton list (3-4 items)
- Empty: "Nenhum evento registrado ainda"
- Error: "Erro ao carregar histórico" + retry button

**Notes:**
- Loading: Disabled input
- Error: Inline error message
- Success: Brief checkmark (1-2 seconds)

**Payment History:**
- Loading: Skeleton list (2-3 items)
- Empty: "Nenhuma fatura registrada"
- Error: "Erro ao carregar faturas" + retry button

---

## Implementation Checklist

### Phase 1: Database & API

- [ ] **1.1** Create migration for `instructor_note` column in `profile_graduation_history`
- [ ] **1.2** Create indexes for timeline queries
- [ ] **1.3** Update TypeScript types for graduation with note
- [ ] **1.4** Update `POST /api/graduations/promote` to accept and save note
- [ ] **1.5** Update `GET /api/graduations/history/:profileId` to return notes
- [ ] **1.6** Create `GET /api/timeline/:profileId` endpoint with UNION query
- [ ] **1.7** Add RLS policies for timeline access
- [ ] **1.8** Test API endpoints with various filters

### Phase 2: Timeline Component

- [ ] **2.1** Create `TimelineItem` component
- [ ] **2.2** Create `TimelineList` component
- [ ] **2.3** Create `useTimeline` hook
- [ ] **2.4** Add timeline section to Student Progress screen
- [ ] **2.5** Add timeline section to Guardian Progress screen
- [ ] **2.6** Add timeline section to Instructor Student Progress screen
- [ ] **2.7** Add timeline section to Admin Student Details screen
- [ ] **2.8** Implement period filter (optional)
- [ ] **2.9** Implement navigation to detail screens
- [ ] **2.10** Add loading/empty/error states

### Phase 3: Notes Feature

- [ ] **3.1** Create `NoteInput` component
- [ ] **3.2** Update graduation validation modal to include note input
- [ ] **3.3** Update graduation history display to show notes
- [ ] **3.4** Update timeline to show notes for graduations
- [ ] **3.5** Add character counter and validation
- [ ] **3.6** Add success feedback
- [ ] **3.7** Test note creation and display

### Phase 4: Payment History

- [ ] **4.1** Create `PaymentHistoryCard` component
- [ ] **4.2** Add payment history section to Student Profile
- [ ] **4.3** Add payment history section to Guardian Profile
- [ ] **4.4** Implement navigation to invoice details
- [ ] **4.5** Add loading/empty/error states
- [ ] **4.6** Style overdue items with red highlight

### Phase 5: Testing & Polish

- [ ] **5.1** Test timeline with various event types
- [ ] **5.2** Test timeline pagination
- [ ] **5.3** Test notes creation and display
- [ ] **5.4** Test payment history display
- [ ] **5.5** Verify RLS policies work correctly
- [ ] **5.6** Performance test with large datasets
- [ ] **5.7** Verify all roles can access appropriate data
- [ ] **5.8** Final UI/UX review

---

## Notes

- Timeline uses UNION query for performance (single database round-trip)
- Notes are optional and minimal (140 chars max)
- Payment history is read-only and embedded in profile
- All features respect existing RLS policies
- No new navigation sections required
- All components follow existing design system

