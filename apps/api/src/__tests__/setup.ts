// Setup global para testes
// Configurar variáveis de ambiente de teste
process.env.NODE_ENV = 'test';
process.env.SUPABASE_URL = process.env.SUPABASE_URL || 'http://localhost:54321';
process.env.SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'test-key';

// Timeout padrão para testes
jest.setTimeout(10000);
