import { createServerClient } from '@gonjiu/supabase';

export async function generateInvoicesJob() {
  console.log('📄 Starting invoice generation job...');

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase configuration');
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey);

  // Get all active subscriptions that need a new invoice
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const { data: subscriptions, error: subscriptionsError } = await supabase
    .from('subscriptions')
    .select('*, prices(*, products(*))')
    .eq('status', 'active')
    .lte('current_period_end', today.toISOString().split('T')[0]);

  if (subscriptionsError) {
    throw new Error(`Failed to fetch subscriptions: ${subscriptionsError.message}`);
  }

  if (!subscriptions || subscriptions.length === 0) {
    console.log('✅ No subscriptions need new invoices');
    return;
  }

  console.log(`📋 Found ${subscriptions.length} subscriptions needing invoices`);

  let generated = 0;
  let errors = 0;

  for (const subscription of subscriptions) {
    try {
      // Check if invoice already exists for this period
      const { data: existingInvoice } = await supabase
        .from('invoices')
        .select('id')
        .eq('subscription_id', subscription.id)
        .eq('status', 'open')
        .single();

      if (existingInvoice) {
        console.log(`⏭️  Invoice already exists for subscription ${subscription.id}`);
        continue;
      }

      // Calculate next period
      const periodStart = new Date(subscription.current_period_end);
      periodStart.setDate(periodStart.getDate() + 1); // Start next day
      const periodEnd = new Date(periodStart);
      periodEnd.setMonth(periodEnd.getMonth() + 1); // Add 1 month

      // Calculate due date (7 days from period start)
      const dueDate = new Date(periodStart);
      dueDate.setDate(dueDate.getDate() + 7);

      // Get company pix key
      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', subscription.profile_id)
        .single();

      if (!profile) {
        console.error(`❌ Profile not found for subscription ${subscription.id}`);
        errors++;
        continue;
      }

      const { data: company } = await supabase
        .from('companies')
        .select('pix_key')
        .eq('id', profile.company_id)
        .single();

      // Create invoice
      const { error: invoiceError } = await supabase.from('invoices').insert({
        subscription_id: subscription.id,
        status: 'open',
        amount: subscription.prices.amount,
        currency: subscription.prices.currency || 'BRL',
        due_date: dueDate.toISOString().split('T')[0],
        payment_method: 'pix',
        pix_key: company?.pix_key || null,
      });

      if (invoiceError) {
        console.error(`❌ Failed to create invoice for subscription ${subscription.id}:`, invoiceError);
        errors++;
        continue;
      }

      // Update subscription period
      const { error: updateError } = await supabase
        .from('subscriptions')
        .update({
          current_period_start: periodStart.toISOString(),
          current_period_end: periodEnd.toISOString(),
        })
        .eq('id', subscription.id);

      if (updateError) {
        console.error(`❌ Failed to update subscription ${subscription.id}:`, updateError);
        errors++;
        continue;
      }

      generated++;
      console.log(`✅ Generated invoice for subscription ${subscription.id}`);
    } catch (error) {
      console.error(`❌ Error processing subscription ${subscription.id}:`, error);
      errors++;
    }
  }

  console.log(`✅ Invoice generation complete: ${generated} generated, ${errors} errors`);
}

