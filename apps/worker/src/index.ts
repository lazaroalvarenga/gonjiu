import dotenv from 'dotenv';
import { runJobs } from './jobs';

dotenv.config();

async function main() {
  console.log('🚀 Worker starting...');
  console.log(`⏰ ${new Date().toISOString()}`);

  try {
    await runJobs();
    console.log('✅ All jobs completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error running jobs:', error);
    process.exit(1);
  }
}

main();

