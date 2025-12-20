#!/bin/bash

# Script para reset do banco com feedback visual
# Uso: ./scripts/reset-with-feedback.sh

set -e

echo "🔄 Iniciando reset do banco de dados..."
echo ""

# Verificar se Supabase está rodando
if ! supabase status > /dev/null 2>&1; then
  echo "❌ Supabase não está rodando. Execute 'supabase start' primeiro."
  exit 1
fi

echo "📊 Status atual:"
supabase status | grep -E "(API URL|DB URL|Studio URL)" || true
echo ""

echo "⏳ Parando containers..."
supabase stop > /dev/null 2>&1 || true
sleep 2

echo "🚀 Reiniciando Supabase..."
supabase start > /dev/null 2>&1

echo "⏳ Aguardando serviços iniciarem..."
sleep 5

echo "📝 Aplicando migrations..."
# Aplicar migrations manualmente para ver progresso
MIGRATION_FILES=$(ls -1 migrations/*.sql 2>/dev/null | sort)
if [ -z "$MIGRATION_FILES" ]; then
  echo "   ℹ️  Nenhuma migration encontrada"
else
  COUNT=0
  TOTAL=$(echo "$MIGRATION_FILES" | wc -l | tr -d ' ')
  for file in $MIGRATION_FILES; do
    COUNT=$((COUNT + 1))
    echo "   [$COUNT/$TOTAL] Aplicando $(basename $file)..."
    supabase db execute -f "$file" > /dev/null 2>&1 || {
      echo "   ❌ Erro ao aplicar $file"
      exit 1
    }
  done
  echo "   ✅ Todas as migrations aplicadas"
fi

echo "🌱 Executando seed..."
if [ -f "seed.sql" ]; then
  supabase db execute -f seed.sql > /dev/null 2>&1 || {
    echo "   ⚠️  Aviso: Erro ao executar seed (pode ser normal se já existir)"
  }
  echo "   ✅ Seed executado"
else
  echo "   ℹ️  Nenhum arquivo seed.sql encontrado"
fi

echo ""
echo "✅ Reset completo!"
echo ""
echo "📊 Status final:"
supabase status | grep -E "(API URL|DB URL|Studio URL)" || true

