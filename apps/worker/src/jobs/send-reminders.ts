import { createServerClient } from '@gonjiu/supabase';

/**
 * Job to send automatic reminders
 * Should run daily (e.g., every morning at 8 AM)
 *
 * Sends reminders for:
 * - Classes happening today (1 hour before)
 * - Invoices due in 3 days
 * - Invoices overdue (1 day after due date)
 */
export async function sendRemindersJob() {
  console.log('🔔 Starting reminders job...');

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const apiUrl = process.env.API_URL || 'http://localhost:3001';

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase configuration');
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey);

  let remindersSent = 0;
  let errors = 0;

  // 1. Send class reminders (classes happening in 1 hour)
  try {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

    // Get class occurrences happening in the next hour
    const { data: upcomingClasses, error: classesError } = await supabase
      .from('class_occurrences')
      .select(
        'id, occurrence_date, start_time, classes(id, name), check_ins(profile_id, profiles(id, email, full_name))'
      )
      .eq('occurrence_date', now.toISOString().split('T')[0])
      .gte('start_time', now.toTimeString().slice(0, 5))
      .lte('start_time', oneHourLater.toTimeString().slice(0, 5));

    if (classesError) {
      console.error('Error fetching upcoming classes:', classesError);
    } else if (upcomingClasses && upcomingClasses.length > 0) {
      console.log(`📅 Found ${upcomingClasses.length} classes happening soon`);

      for (const classOccurrence of upcomingClasses) {
        if (!classOccurrence.classes) continue;

        // Get all students with active subscriptions for this class
        // For MVP, we'll send to all students (you can filter by subscription later)
        const { data: students } = await supabase
          .from('profiles')
          .select('id, email, full_name')
          .eq('role', 'student')
          .limit(100); // Limit for MVP

        if (students) {
          for (const student of students) {
            try {
              // Check if student already checked in
              const hasCheckedIn = classOccurrence.check_ins?.some(
                (ci: any) => ci.profile_id === student.id
              );

              if (hasCheckedIn) continue;

              // Send class reminder (email + push)
              const emailResponse = await fetch(
                `${apiUrl}/notifications/send-class-reminder`,
                {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    email: student.email,
                    className: classOccurrence.classes.name,
                    classDate: classOccurrence.occurrence_date,
                    classTime: classOccurrence.start_time,
                    fullName: student.full_name,
                  }),
                }
              );

              // Send push notification
              const pushResponse = await fetch(`${apiUrl}/notifications/send`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${supabaseKey}`, // Use service role for internal calls
                },
                body: JSON.stringify({
                  type: 'class_reminder',
                  userId: student.id,
                  title: `Aula chegando: ${classOccurrence.classes.name}`,
                  body: `Sua aula ${classOccurrence.classes.name} começa em 1 hora!`,
                  data: {
                    screen: '/(student)/classes',
                    classOccurrenceId: classOccurrence.id,
                  },
                }),
              });

              if (emailResponse.ok || pushResponse.ok) {
                remindersSent++;
                console.log(
                  `✅ Sent class reminder to ${student.email} for ${classOccurrence.classes.name} (email: ${emailResponse.ok}, push: ${pushResponse.ok})`
                );
              } else {
                errors++;
                console.error(
                  `❌ Failed to send class reminder to ${student.email}`
                );
              }
            } catch (error) {
              errors++;
              console.error(
                `❌ Error sending class reminder to ${student.email}:`,
                error
              );
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Error processing class reminders:', error);
    errors++;
  }

  // 2. Send invoice reminders (due in 3 days)
  try {
    const today = new Date();
    const threeDaysLater = new Date(today);
    threeDaysLater.setDate(threeDaysLater.getDate() + 3);
    const threeDaysLaterStr = threeDaysLater.toISOString().split('T')[0];

    const { data: upcomingInvoices, error: invoicesError } = await supabase
      .from('invoices')
      .select(
        'id, amount, due_date, subscriptions(profile_id, profiles(id, email, full_name))'
      )
      .eq('status', 'open')
      .eq('due_date', threeDaysLaterStr);

    if (invoicesError) {
      console.error('Error fetching upcoming invoices:', invoicesError);
    } else if (upcomingInvoices && upcomingInvoices.length > 0) {
      console.log(`💰 Found ${upcomingInvoices.length} invoices due in 3 days`);

      for (const invoice of upcomingInvoices) {
        if (!invoice.subscriptions || !invoice.subscriptions.profiles) continue;

        const profile = invoice.subscriptions.profiles as any;

        try {
          // Send email reminder
          const emailResponse = await fetch(
            `${apiUrl}/notifications/send-invoice-reminder`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                email: profile.email,
                invoiceAmount: invoice.amount,
                dueDate: invoice.due_date,
                fullName: profile.full_name,
                daysUntilDue: 3,
              }),
            }
          );

          // Send push notification
          const pushResponse = await fetch(`${apiUrl}/notifications/send`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${supabaseKey}`,
            },
            body: JSON.stringify({
              type: 'invoice_reminder',
              userId: profile.id,
              title: 'Fatura vencendo em 3 dias',
              body: `Sua fatura de R$ ${(invoice.amount / 100).toFixed(2)} vence em 3 dias`,
              data: {
                screen: '/(student)/invoices',
                invoiceId: invoice.id,
              },
            }),
          });

          if (emailResponse.ok || pushResponse.ok) {
            remindersSent++;
            console.log(
              `✅ Sent invoice reminder to ${profile.email} (due in 3 days) (email: ${emailResponse.ok}, push: ${pushResponse.ok})`
            );
          } else {
            errors++;
            console.error(
              `❌ Failed to send invoice reminder to ${profile.email}`
            );
          }
        } catch (error) {
          errors++;
          console.error(
            `❌ Error sending invoice reminder to ${profile.email}:`,
            error
          );
        }
      }
    }
  } catch (error) {
    console.error('Error processing invoice reminders:', error);
    errors++;
  }

  // 3. Send overdue invoice reminders (1 day after due date)
  try {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const { data: overdueInvoices, error: overdueError } = await supabase
      .from('invoices')
      .select(
        'id, amount, due_date, subscriptions(profile_id, profiles(id, email, full_name))'
      )
      .eq('status', 'overdue')
      .eq('due_date', yesterdayStr);

    if (overdueError) {
      console.error('Error fetching overdue invoices:', overdueError);
    } else if (overdueInvoices && overdueInvoices.length > 0) {
      console.log(
        `⚠️ Found ${overdueInvoices.length} invoices overdue by 1 day`
      );

      for (const invoice of overdueInvoices) {
        if (!invoice.subscriptions || !invoice.subscriptions.profiles) continue;

        const profile = invoice.subscriptions.profiles as any;
        const daysOverdue = Math.floor(
          (today.getTime() - new Date(invoice.due_date).getTime()) /
            (1000 * 60 * 60 * 24)
        );

        try {
          // Send email reminder
          const emailResponse = await fetch(
            `${apiUrl}/notifications/send-invoice-reminder`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                email: profile.email,
                invoiceAmount: invoice.amount,
                dueDate: invoice.due_date,
                fullName: profile.full_name,
                daysUntilDue: -daysOverdue, // Negative = overdue
              }),
            }
          );

          // Send push notification
          const pushResponse = await fetch(`${apiUrl}/notifications/send`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${supabaseKey}`,
            },
            body: JSON.stringify({
              type: 'invoice_overdue',
              userId: profile.id,
              title: `⚠️ Fatura vencida há ${daysOverdue} dia${daysOverdue !== 1 ? 's' : ''}`,
              body: `Sua fatura de R$ ${(invoice.amount / 100).toFixed(2)} está vencida`,
              data: {
                screen: '/(student)/invoices',
                invoiceId: invoice.id,
              },
            }),
          });

          if (emailResponse.ok || pushResponse.ok) {
            remindersSent++;
            console.log(
              `✅ Sent overdue invoice reminder to ${profile.email} (${daysOverdue} days overdue) (email: ${emailResponse.ok}, push: ${pushResponse.ok})`
            );
          } else {
            errors++;
            console.error(
              `❌ Failed to send overdue invoice reminder to ${profile.email}`
            );
          }
        } catch (error) {
          errors++;
          console.error(
            `❌ Error sending overdue invoice reminder to ${profile.email}:`,
            error
          );
        }
      }
    }
  } catch (error) {
    console.error('Error processing overdue invoice reminders:', error);
    errors++;
  }

  console.log(
    `✅ Reminders job complete: ${remindersSent} sent, ${errors} errors`
  );
}
