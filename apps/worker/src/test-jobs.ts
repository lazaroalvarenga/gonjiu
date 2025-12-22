#!/usr/bin/env node

/**
 * Script para testar jobs individualmente
 *
 * Uso:
 *   pnpm test:job generate-invoices
 *   pnpm test:job create-class-occurrences
 *   pnpm test:job all
 */

import dotenv from 'dotenv';
import { runJobs } from './jobs';
import {
  generateInvoicesJob,
  markOverdueInvoicesJob,
  createClassOccurrencesJob,
  cleanupOldDataJob,
  pingJob,
} from './jobs';

dotenv.config();

// Mapeamento de nomes de jobs para funções
const jobMap: Record<string, () => Promise<void>> = {
  'generate-invoices': generateInvoicesJob,
  'mark-overdue-invoices': markOverdueInvoicesJob,
  'create-class-occurrences': createClassOccurrencesJob,
  'cleanup-old-data': cleanupOldDataJob,
  ping: pingJob,
};

async function main() {
  const args = process.argv.slice(2);
  const jobName = args[0] || 'all';

  console.log('🧪 Testando Jobs do Worker\n');
  console.log(`⏰ ${new Date().toISOString()}\n`);

  // Validar variáveis de ambiente
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Erro: Variáveis de ambiente não configuradas!');
    console.error('\nConfigure no arquivo .env.local:');
    console.error('  SUPABASE_URL=...');
    console.error('  SUPABASE_SERVICE_ROLE_KEY=...\n');
    process.exit(1);
  }

  console.log('✅ Variáveis de ambiente configuradas');
  console.log(`   SUPABASE_URL: ${supabaseUrl.substring(0, 30)}...`);
  console.log(
    `   SUPABASE_SERVICE_ROLE_KEY: ${supabaseKey.substring(0, 20)}...\n`
  );

  try {
    if (jobName === 'all') {
      // Executar todos os jobs
      console.log('📦 Executando todos os jobs...\n');
      await runJobs();
    } else if (jobName === 'list') {
      // Listar jobs disponíveis
      console.log('📋 Jobs disponíveis:\n');
      Object.keys(jobMap).forEach((name) => {
        console.log(`  - ${name}`);
      });
      console.log('  - all (executa todos)');
      console.log('  - list (lista jobs disponíveis)\n');
      process.exit(0);
    } else {
      // Executar job específico
      const job = jobMap[jobName];
      if (!job) {
        console.error(`❌ Job "${jobName}" não encontrado!\n`);
        console.error('Jobs disponíveis:');
        Object.keys(jobMap).forEach((name) => {
          console.error(`  - ${name}`);
        });
        console.error('  - all (executa todos)');
        console.error('  - list (lista jobs disponíveis)\n');
        process.exit(1);
      }

      console.log(`📦 Executando job: ${jobName}\n`);
      await job();
      console.log(`\n✅ Job "${jobName}" concluído com sucesso!`);
    }

    console.log('\n✅ Todos os testes concluídos!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Erro ao executar jobs:', error);
    if (error instanceof Error) {
      console.error('   Mensagem:', error.message);
      if (error.stack) {
        console.error('\n   Stack trace:');
        console.error(error.stack);
      }
    }
    process.exit(1);
  }
}

main();
