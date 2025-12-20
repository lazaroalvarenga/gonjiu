# Decisões de Arquitetura

## Data API vs Connection String

### 🎯 Resumo da Decisão

**Abordagem Híbrida Recomendada:**
- **Mobile**: Data API (Supabase Client) ✅
- **API/Worker**: Connection String (PostgreSQL direto) ✅

---

## 📊 Comparação

### Data API (Supabase Client)

**Vantagens:**
- ✅ RLS automático (Row Level Security)
- ✅ Autenticação integrada
- ✅ APIs REST prontas
- ✅ Realtime subscriptions
- ✅ Storage integrado
- ✅ TypeScript types gerados

**Desvantagens:**
- ⚠️ Overhead de HTTP requests
- ⚠️ Menos controle sobre queries
- ⚠️ Dependência do Supabase
- ⚠️ Mais lento para operações em lote

**Quando usar:**
- Mobile/Web apps (precisa RLS)
- Quando precisa de realtime
- Quando quer simplicidade

### Connection String (PostgreSQL direto)

**Vantagens:**
- ✅ Performance superior (conexão direta)
- ✅ Controle total sobre queries
- ✅ Sem overhead de HTTP
- ✅ Padrão da indústria
- ✅ Mais flexível (joins complexos, transactions)
- ✅ Melhor para operações em lote

**Desvantagens:**
- ⚠️ Precisa gerenciar RLS manualmente
- ⚠️ Precisa gerenciar autenticação manualmente
- ⚠️ Mais código para escrever
- ⚠️ Sem realtime nativo

**Quando usar:**
- Backend/API (não precisa RLS, usa service role)
- Worker/Jobs (operações em lote)
- Quando performance é crítica

---

## 🏗️ Arquitetura Recomendada

### Mobile App
```
Mobile App
  └─> Supabase Client (Data API)
      └─> RLS automático
      └─> Auth integrado
      └─> Queries simples
```

**Por quê:**
- Precisa de RLS para segurança
- Precisa de auth integrado
- Queries são simples (listar, criar, atualizar)
- Performance não é crítica (1 usuário)

### API Server
```
API Server
  └─> PostgreSQL Connection String
      └─> Service Role (bypass RLS)
      └─> Queries complexas
      └─> Validação manual
```

**Por quê:**
- Não precisa RLS (usa service role)
- Pode fazer queries complexas
- Performance é importante
- Validação já é feita na API

### Worker
```
Worker
  └─> PostgreSQL Connection String
      └─> Service Role
      └─> Operações em lote
      └─> Jobs pesados
```

**Por quê:**
- Operações em lote (muitas invoices)
- Performance crítica
- Não precisa RLS

---

## 💡 Implementação Híbrida

### 1. Mobile: Continuar com Data API

```typescript
// apps/mobile - Usa Supabase Client
import { createBrowserClient } from '@gonjiu/supabase';

const supabase = createBrowserClient(url, anonKey);
// RLS automático, auth integrado
```

### 2. API/Worker: Usar Connection String

```typescript
// apps/api - Usa PostgreSQL direto
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Queries diretas, mais rápido
```

---

## 📈 Impacto de Performance

### Cenário: Listar 100 check-ins

**Data API:**
- HTTP request: ~50-100ms
- Processamento: ~10ms
- **Total: ~60-110ms**

**Connection String:**
- Conexão: ~5ms (pooled)
- Query: ~5ms
- **Total: ~10ms**

**Ganho: 6-10x mais rápido** 🚀

### Cenário: Gerar 1000 invoices (Worker)

**Data API:**
- 1000 requests HTTP: ~50-100s
- Overhead de rede: alto

**Connection String:**
- 1 transaction com 1000 inserts: ~1-2s
- **Ganho: 25-50x mais rápido** 🚀

---

## 🔧 Migração Sugerida

### Fase 1: Manter como está (MVP)
- Mobile: Data API ✅
- API: Data API (funciona, mas não ideal)
- Worker: Data API (funciona, mas lento)

### Fase 2: Otimizar Backend (Pós-MVP)
- Mobile: Data API ✅ (manter)
- API: Connection String ✅
- Worker: Connection String ✅

---

## 📝 Recomendação Final

### Para MVP: Manter Data API em tudo
**Razões:**
- ✅ Mais simples
- ✅ Funciona bem
- ✅ Menos código
- ✅ Foco em features, não otimização

### Para Produção: Migrar Backend para Connection String
**Razões:**
- ✅ Performance crítica
- ✅ Escalabilidade
- ✅ Custo (menos requests)
- ✅ Flexibilidade

---

## 🛠️ Como Implementar Connection String

### 1. Instalar pg

```bash
cd apps/api
pnpm add pg
pnpm add -D @types/pg
```

### 2. Criar pool de conexões

```typescript
// apps/api/src/db/pool.ts
import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

### 3. Usar em rotas

```typescript
// apps/api/src/routes/check-ins.ts
import { pool } from '../db/pool';

router.get('/', async (req, res) => {
  const result = await pool.query(
    'SELECT * FROM check_ins WHERE profile_id = $1',
    [req.user.id]
  );
  res.json(result.rows);
});
```

### 4. Variável de ambiente

```env
# apps/api/.env.local
# Para Supabase Local:
DATABASE_URL=postgresql://postgres:DxnDt3p76r9hNzGi@localhost:54322/postgres

# Para Supabase Cloud:
# DATABASE_URL=postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
```

⚠️ **Nota**: A senha acima é para desenvolvimento local. Veja [docs/DATABASE_CONNECTION.md](./DATABASE_CONNECTION.md) para detalhes.

---

## ⚖️ Trade-offs

| Aspecto | Data API | Connection String |
|---------|----------|-------------------|
| **Simplicidade** | ✅ Muito simples | ⚠️ Mais código |
| **Performance** | ⚠️ Mais lento | ✅ Muito rápido |
| **RLS** | ✅ Automático | ⚠️ Manual |
| **Auth** | ✅ Integrado | ⚠️ Manual |
| **Flexibilidade** | ⚠️ Limitado | ✅ Total |
| **Custo** | ⚠️ Requests | ✅ Conexão |
| **Escalabilidade** | ⚠️ Limitada | ✅ Excelente |

---

## 🎯 Conclusão

**Para MVP: Use Data API em tudo**
- Foco em features
- Simplicidade
- Funciona bem

**Para Produção: Migre Backend para Connection String**
- Performance
- Escalabilidade
- Custo

**Mobile sempre usa Data API** (precisa RLS e auth)

---

## 📚 Referências

- [Supabase Data API](https://supabase.com/docs/guides/api)
- [PostgreSQL Connection Pooling](https://www.postgresql.org/docs/current/runtime-config-connection.html)
- [node-postgres](https://node-postgres.com/)

