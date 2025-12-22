import { createServerClient } from '@gonjiu/supabase';

/**
 * Job to create class occurrences for the next 4 weeks
 * Should run weekly (e.g., every Sunday night)
 *
 * Logic:
 * - Get all active classes
 * - For each class, calculate all dates in the next 4 weeks that fall on its day_of_week
 * - Create class_occurrence if it doesn't exist (idempotent)
 * - Creates occurrences for the next 28 days (4 weeks)
 *
 * This ensures:
 * - Students always see upcoming classes
 * - Admin doesn't need to manually create occurrences
 * - System is resilient if job fails (can re-run safely)
 */
export async function createClassOccurrencesJob() {
  console.log('📅 Starting class occurrences creation job...');

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase configuration');
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey);

  // Get all active classes
  const { data: classes, error: classesError } = await supabase
    .from('classes')
    .select('id, day_of_week, start_time, end_time, name')
    .eq('active', true);

  if (classesError) {
    throw new Error(`Failed to fetch classes: ${classesError.message}`);
  }

  if (!classes || classes.length === 0) {
    console.log('✅ No active classes found');
    return;
  }

  console.log(`📚 Found ${classes.length} active classes`);

  // Calculate date range: next 4 weeks (28 days) starting from today
  // This ensures we always have occurrences available for the next month
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weeksAhead = 4; // Create occurrences for next 4 weeks
  const daysAhead = weeksAhead * 7;

  let created = 0;
  let skipped = 0;
  let errors = 0;

  // For each class, create occurrences for the next 4 weeks
  for (const classItem of classes) {
    try {
      // Generate dates for the next N weeks that match this class's day_of_week
      const datesToCreate: Date[] = [];

      for (let i = 0; i < daysAhead; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);

        // Check if this date matches the class's day_of_week
        // JavaScript: 0 = Sunday, 1 = Monday, ..., 6 = Saturday
        // Database: 0 = Sunday, 1 = Monday, ..., 6 = Saturday (same!)
        if (date.getDay() === classItem.day_of_week) {
          datesToCreate.push(date);
        }
      }

      if (datesToCreate.length === 0) {
        console.log(
          `⏭️  No matching dates for class ${classItem.name} (day ${classItem.day_of_week})`
        );
        continue;
      }

      // For each matching date, check if occurrence exists and create if not
      for (const date of datesToCreate) {
        const dateStr = date.toISOString().split('T')[0];

        // Check if occurrence already exists
        const { data: existingOccurrence } = await supabase
          .from('class_occurrences')
          .select('id')
          .eq('class_id', classItem.id)
          .eq('occurrence_date', dateStr)
          .single();

        if (existingOccurrence) {
          skipped++;
          continue;
        }

        // Create new occurrence
        const { error: createError } = await supabase
          .from('class_occurrences')
          .insert({
            class_id: classItem.id,
            occurrence_date: dateStr,
            start_time: classItem.start_time,
            end_time: classItem.end_time,
          });

        if (createError) {
          console.error(
            `❌ Failed to create occurrence for class ${classItem.name} on ${dateStr}:`,
            createError
          );
          errors++;
          continue;
        }

        created++;
        console.log(
          `✅ Created occurrence for class "${classItem.name}" on ${dateStr}`
        );
      }
    } catch (error) {
      console.error(`❌ Error processing class ${classItem.id}:`, error);
      errors++;
    }
  }

  console.log(
    `✅ Class occurrences creation complete: ${created} created, ${skipped} skipped, ${errors} errors`
  );
}
