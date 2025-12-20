import { createServerClient } from '@gonjiu/supabase';

export async function markOverdueInvoicesJob() {
  console.log('⏰ Starting overdue invoices job...');

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase configuration');
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey);

  // Get all open invoices past due date
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split('T')[0];

  const { data: overdueInvoices, error: invoicesError } = await supabase
    .from('invoices')
    .select('id, subscription_id, status')
    .eq('status', 'open')
    .lt('due_date', todayStr);

  if (invoicesError) {
    throw new Error(`Failed to fetch overdue invoices: ${invoicesError.message}`);
  }

  if (!overdueInvoices || overdueInvoices.length === 0) {
    console.log('✅ No overdue invoices found');
    return;
  }

  console.log(`📋 Found ${overdueInvoices.length} overdue invoices`);

  let updated = 0;
  let errors = 0;

  for (const invoice of overdueInvoices) {
    try {
      // Update invoice status
      const { error: invoiceError } = await supabase
        .from('invoices')
        .update({ status: 'overdue' })
        .eq('id', invoice.id);

      if (invoiceError) {
        console.error(`❌ Failed to update invoice ${invoice.id}:`, invoiceError);
        errors++;
        continue;
      }

      // Update subscription to past_due
      const { error: subscriptionError } = await supabase
        .from('subscriptions')
        .update({ status: 'past_due' })
        .eq('id', invoice.subscription_id);

      if (subscriptionError) {
        console.error(`❌ Failed to update subscription ${invoice.subscription_id}:`, subscriptionError);
        errors++;
        continue;
      }

      updated++;
      console.log(`✅ Marked invoice ${invoice.id} as overdue`);
    } catch (error) {
      console.error(`❌ Error processing invoice ${invoice.id}:`, error);
      errors++;
    }
  }

  console.log(`✅ Overdue invoices job complete: ${updated} updated, ${errors} errors`);
}

