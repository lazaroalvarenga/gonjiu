# 🥋 Configuração de Graduações IBJJF

## Para Companies Existentes

Se você executou a migration `20240101000006_ibjjf_graduation_system.sql` após já ter companies no banco, a migration deveria ter populado automaticamente as graduações.

### Verificar se já tem graduações

Execute no Supabase Studio (SQL Editor) ou via CLI:

```sql
SELECT 
  c.id,
  c.name,
  COUNT(gl.id) as graduation_levels_count
FROM companies c
LEFT JOIN graduation_levels gl ON gl.company_id = c.id
GROUP BY c.id, c.name;
```

Se `graduation_levels_count` for `0` para alguma company, você precisa popular manualmente.

---

## Opção 1: Popular Todas as Companies (Recomendado)

Execute o script SQL:

**Via Supabase Studio:**
1. Acesse o Supabase Studio (http://localhost:54323 para local ou dashboard do Supabase Cloud)
2. Vá em "SQL Editor"
3. Copie e cole o conteúdo de `supabase/scripts/populate-graduations.sql`
4. Execute

**Via CLI (Local):**
```bash
cd supabase
supabase db execute -f scripts/populate-graduations.sql
```

**Via CLI (Cloud):**
```bash
cd supabase
supabase db execute --linked -f scripts/populate-graduations.sql
```

---

## Opção 2: Popular Uma Company Específica

Se quiser popular apenas uma company específica:

```sql
-- Substitua 'COMPANY_UUID_AQUI' pelo ID da company
SELECT create_default_ibjjf_graduations('COMPANY_UUID_AQUI');
```

Exemplo:
```sql
-- Primeiro, encontre o ID da company
SELECT id, name FROM companies;

-- Depois, execute para a company desejada
SELECT create_default_ibjjf_graduations('123e4567-e89b-12d3-a456-426614174000');
```

---

## Opção 3: Verificar o Resultado

Depois de executar, verifique se foram criadas 41 graduações (13 infantis + 28 adultos):

```sql
SELECT 
  c.name as company_name,
  COUNT(gl.id) as total_graduations,
  COUNT(CASE WHEN gl.age_category = 'child' THEN 1 END) as child_graduations,
  COUNT(CASE WHEN gl.age_category = 'adult' THEN 1 END) as adult_graduations
FROM companies c
LEFT JOIN graduation_levels gl ON gl.company_id = c.id
WHERE c.id = 'COMPANY_UUID_AQUI'  -- Opcional: filtre por company específica
GROUP BY c.id, c.name;
```

**Resultado esperado:**
- `total_graduations`: 41
- `child_graduations`: 13
- `adult_graduations`: 28

---

## Para Novas Companies

Novas companies criadas **automaticamente** recebem as graduações IBJJF através do trigger:

```sql
CREATE TRIGGER trigger_create_default_ibjjf_graduations
  AFTER INSERT ON companies
  FOR EACH ROW
  EXECUTE FUNCTION on_company_created_create_graduations();
```

Não é necessário fazer nada manualmente para novas companies! 🎉

---

## Troubleshooting

### Erro: "function create_default_ibjjf_graduations does not exist"

Isso significa que a migration não foi executada completamente. Execute:

```bash
cd supabase
supabase migration up  # ou supabase db reset
```

### Graduações não aparecem no frontend

1. Verifique se os tipos do Supabase foram regenerados (se estiver usando tipos gerados)
2. Verifique se a company_id está correta
3. Verifique permissões RLS (Row Level Security)

---

## Estrutura Criada

Cada company recebe **41 níveis de graduação**:

### Sistema Infantil (13 níveis):
- Branca (1 nível)
- Cinza (3 níveis: linha branca, sólida, linha preta) - 4-6 anos
- Amarela (3 níveis) - 7-15 anos
- Laranja (3 níveis) - 10-15 anos
- Verde (3 níveis) - 13-15 anos

### Sistema Adulto (28 níveis):
- Branca (5 níveis: base + 4 graus)
- Azul (5 níveis) - idade mínima 16, 24 meses para próxima
- Roxa (5 níveis) - idade mínima 16, 18 meses para próxima
- Marrom (5 níveis) - idade mínima 18, 12 meses para próxima
- Preta (8 níveis) - idade mínima 19

