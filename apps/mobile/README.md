# Gonjiu Mobile

Expo app with React Native and web support.

## Setup

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Configure your Supabase URL and anon key in `.env.local`

## Development

- **Mobile (iOS/Android)**: `pnpm dev`
- **Web**: `pnpm dev:web` or `pnpm dev` then press `w`
- **iOS**: `pnpm ios`
- **Android**: `pnpm android`

## Environment Variables

**Supabase Local:**
```env
EXPO_PUBLIC_SUPABASE_URL=http://localhost:54321
EXPO_PUBLIC_SUPABASE_ANON_KEY=<obtenha-com-supabase-status>
```

**Supabase Cloud:**
```env
EXPO_PUBLIC_SUPABASE_URL=https://sueeuemnhrlawzekbygy.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_HSJLhmTvOry4G4UUZX93rg_lnLMozwq
```

**Security Note**: 
- Only use the anon key (publishable key) in mobile apps
- The service role key should **never** be exposed to the client
- The anon key is safe to use in client-side code

