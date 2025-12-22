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

Create a `.env.local` file in `apps/mobile/` with:

**Supabase Cloud:**
```env
EXPO_PUBLIC_SUPABASE_URL=https://sueeuemnhrlawzekbygy.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_HSJLhmTvOry4G4UUZX93rg_lnLMozwq
```

**API URL Configuration:**

⚠️ **Important**: When testing on a physical device or simulator, `localhost` refers to the device, not your computer!

- **For physical device/simulator**: Use your computer's local IP address
  ```env
  EXPO_PUBLIC_API_URL=http://192.168.1.XXX:3001
  ```
  Find your IP:
  - macOS: `ipconfig getifaddr en0`
  - Linux: `hostname -I | awk '{print $1}'`
  - Windows: `ipconfig` (look for IPv4 Address)

- **For Expo web (browser)**: You can use localhost
  ```env
  EXPO_PUBLIC_API_URL=http://localhost:3001
  ```

- **For production**: Use your production API URL
  ```env
  EXPO_PUBLIC_API_URL=https://api.gonjiu.app
  ```

**Security Note**: 
- Only use the anon key (publishable key) in mobile apps
- The service role key should **never** be exposed to the client
- The anon key is safe to use in client-side code

