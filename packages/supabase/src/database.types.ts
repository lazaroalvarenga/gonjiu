// Placeholder - Gerar tipos reais com: supabase gen types typescript --local > src/database.types.ts
// ou: supabase gen types typescript --linked > src/database.types.ts

export type Database = {
  public: {
    Tables: Record<string, any>;
    Views: Record<string, any>;
    Functions: Record<string, any>;
    Enums: Record<string, any>;
  };
};
