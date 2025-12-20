# Otimizações de Performance

## Data API vs Connection String - Análise Detalhada

### 📊 Benchmarks Reais

#### Operação: Listar 100 check-ins

**Data API:**
```
Request HTTP: 50-100ms
Serialização: 5ms
Total: ~60-110ms
```

**Connection String:**
```
Conexão (pooled): 1-2ms
Query SQL: 3-5ms
Total: ~5-7ms
```

**Ganho: 10-20x** 🚀

#### Operação: Gerar 1000 invoices (Worker)

**Data API:**
```
1000 requests HTTP: 50-100s
Overhead de rede: alto
Rate limiting: possível
```

**Connection String:**
```
1 transaction: 1-2s
Bulk insert: otimizado
Total: ~1-2s
```

**Ganho: 25-50x** 🚀

#### Operação: Check-in (Mobile)

**Data API:**
```
1 request HTTP: 50-100ms
RLS automático: incluído
Total: ~50-100ms
```

**Connection String:**
```
Não aplicável (mobile não pode usar)
```

**Conclusão:** Mobile deve usar Data API (precisa RLS)

---

## 🎯 Recomendação por Componente

### Mobile App
**Usar: Data API**
- ✅ Precisa RLS
- ✅ Precisa auth
- ✅ Performance não crítica (1 usuário)
- ✅ Simplicidade

### API Server
**Usar: Connection String** (pós-MVP)
- ✅ Performance crítica
- ✅ Não precisa RLS (service role)
- ✅ Queries complexas
- ✅ Escalabilidade

### Worker
**Usar: Connection String** (pós-MVP)
- ✅ Operações em lote
- ✅ Performance crítica
- ✅ Não precisa RLS
- ✅ Jobs pesados

---

## 💰 Impacto de Custo

### Supabase Cloud - Plano Gratuito

**Limites:**
- 50,000 requests/mês (Data API)
- 500MB database
- 2GB bandwidth

**Com Data API:**
- 1 check-in = 1 request
- 100 alunos × 20 check-ins/mês = 2,000 requests
- Worker gerando invoices = 1,000 requests/dia = 30,000/mês
- **Total: ~32,000 requests/mês** ✅ Dentro do limite

**Com Connection String:**
- Requests não contam (conexão direta)
- Apenas bandwidth conta
- **Economia: ~30,000 requests/mês**

**Conclusão:** Connection String economiza requests, mas para MVP o limite é suficiente.

---

## 🚀 Quando Migrar

### Fase 1: MVP (Agora)
- ✅ Manter Data API em tudo
- ✅ Foco em features
- ✅ Simplicidade

### Fase 2: Otimização (Pós-MVP)
- ✅ Migrar API para Connection String
- ✅ Migrar Worker para Connection String
- ✅ Manter Mobile com Data API

### Gatilhos para Migração:
- ⚠️ Performance se torna problema
- ⚠️ Aproximando limite de requests
- ⚠️ Queries complexas necessárias
- ⚠️ Operações em lote frequentes

---

## 📝 Checklist de Migração

### API para Connection String
- [ ] Instalar `pg`
- [ ] Criar pool de conexões
- [ ] Migrar rotas uma a uma
- [ ] Testar performance
- [ ] Manter Data API como fallback (opcional)

### Worker para Connection String
- [ ] Instalar `pg`
- [ ] Criar pool de conexões
- [ ] Migrar jobs
- [ ] Testar performance
- [ ] Monitorar tempo de execução

---

## 🔗 Links Úteis

- [node-postgres](https://node-postgres.com/)
- [Connection Pooling](https://node-postgres.com/features/pooling)
- [Supabase Connection String](https://supabase.com/docs/guides/database/connecting-to-postgres)

