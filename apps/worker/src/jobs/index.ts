import { pingJob } from './ping';
import { generateInvoicesJob } from './generate-invoices';
import { markOverdueInvoicesJob } from './mark-overdue-invoices';

export type Job = {
  name: string;
  run: () => Promise<void>;
};

const jobs: Job[] = [
  {
    name: 'generate-invoices',
    run: generateInvoicesJob,
  },
  {
    name: 'mark-overdue-invoices',
    run: markOverdueInvoicesJob,
  },
  {
    name: 'ping',
    run: pingJob,
  },
];

export async function runJobs() {
  for (const job of jobs) {
    console.log(`\n📦 Running job: ${job.name}`);
    try {
      await job.run();
      console.log(`✅ Job ${job.name} completed`);
    } catch (error) {
      console.error(`❌ Job ${job.name} failed:`, error);
      throw error;
    }
  }
}

