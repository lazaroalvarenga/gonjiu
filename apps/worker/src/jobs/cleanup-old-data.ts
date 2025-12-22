import { createServerClient } from '@gonjiu/supabase';

/**
 * Optional cleanup job to archive or remove old data
 * Should run monthly or quarterly
 *
 * Current implementation: No-op (placeholder for future cleanup logic)
 *
 * Potential cleanup tasks:
 * - Archive old check-ins (older than 2 years)
 * - Remove old class_occurrences without check-ins (older than 6 months)
 * - Archive old invoices (older than 3 years)
 */
export async function cleanupOldDataJob() {
  console.log('🧹 Starting cleanup job...');

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase configuration');
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey);

  // For now, this is a no-op job
  // In the future, you can add cleanup logic here
  // Example: Archive check-ins older than 2 years

  const today = new Date();
  const twoYearsAgo = new Date(today);
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
  const twoYearsAgoStr = twoYearsAgo.toISOString().split('T')[0];

  // Count old check-ins (for reporting only, not deleting yet)
  const { data: oldCheckIns, error: checkInsError } = await supabase
    .from('check_ins')
    .select('id', { count: 'exact' })
    .lt('created_at', twoYearsAgoStr);

  if (checkInsError) {
    console.error('❌ Error counting old check-ins:', checkInsError);
  } else {
    const count = Array.isArray(oldCheckIns) ? oldCheckIns.length : 0;
    console.log(`📊 Found ${count} check-ins older than 2 years (not deleted)`);
  }

  // Count old class_occurrences without check-ins (for reporting only)
  const sixMonthsAgo = new Date(today);
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const sixMonthsAgoStr = sixMonthsAgo.toISOString().split('T')[0];

  const { data: oldOccurrences, error: occurrencesError } = await supabase
    .from('class_occurrences')
    .select('id', { count: 'exact' })
    .lt('occurrence_date', sixMonthsAgoStr);

  if (occurrencesError) {
    console.error('❌ Error counting old occurrences:', occurrencesError);
  } else {
    const count = Array.isArray(oldOccurrences) ? oldOccurrences.length : 0;
    console.log(
      `📊 Found ${count} class occurrences older than 6 months (not deleted)`
    );
  }

  console.log(
    '✅ Cleanup job complete (no data deleted - placeholder for future cleanup)'
  );
  console.log(
    '💡 To enable cleanup, uncomment and configure the deletion logic in this file'
  );
}
