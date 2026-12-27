# AWS-8: Cognito + Google OAuth - Social Login

Энэ хичээлд **AWS Cognito**-д Google Sign-In нэмж, социал нэвтрэлт тохируулна.

**Live:** https://mycrypto-unur.vercel.app

**GitHub Repo:** https://github.com/baljir0901/17-3-google-auth

---

## Агуулга

1. [Google OAuth гэж юу вэ?](#google-oauth-гэж-юу-вэ)
2. [Architecture](#architecture)
3. [Google Cloud тохируулах](#1-google-cloud-тохируулах)
4. [Cognito User Pool тохируулах](#2-cognito-user-pool-тохируулах)
5. [NextAuth.js тохируулах](#3-nextauthjs-тохируулах)
6. [Frontend тохируулах](#4-frontend-тохируулах)
7. [Тест хийх](#5-тест-хийх)

---

# Google OAuth гэж юу вэ?

**OAuth** = Хэрэглэгчийн нууц үгийг шууд авахгүйгээр, гуравдагч талаар (Google) баталгаажуулах систем.

```
┌─────────────────────────────────────────────────────────────────┐
│                     GOOGLE OAUTH FLOW                            │
│                                                                 │
│   1. User clicks "Sign in with Google"                          │
│                    │                                            │
│                    ▼                                            │
│   2. Redirect to Google login page                              │
│                    │                                            │
│                    ▼                                            │
│   3. User enters Google credentials                             │
│                    │                                            │
│                    ▼                                            │
│   4. Google returns authorization code                          │
│                    │                                            │
│                    ▼                                            │
│   5. NextAuth exchanges code for tokens                         │
│                    │                                            │
│                    ▼                                            │
│   6. User is authenticated!                                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Давуу тал:**
- Хэрэглэгч нууц үг санах шаардлагагүй
- Бүртгэл хялбар
- Аюулгүй (Google-ийн баталгаажуулалт)

---

# Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   ┌──────────┐    ┌──────────┐    ┌──────────┐                │
│   │  User    │───►│  Google  │───►│ Cognito  │                │
│   │          │    │  OAuth   │    │          │                │
│   └──────────┘    └──────────┘    └────┬─────┘                │
│                                        │                       │
│                                        ▼                       │
│                                   ┌──────────┐                │
│                                   │ NextAuth │                │
│                                   │   JWT    │                │
│                                   └────┬─────┘                │
│                                        │                       │
│                                        ▼                       │
│                                   ┌──────────┐                │
│                                   │   App    │                │
│                                   │ Session  │                │
│                                   └──────────┘                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

# 1. Google Cloud тохируулах

## Алхам 1.1: Google Cloud Console

```
https://console.cloud.google.com руу орох
```

## Алхам 1.2: Project үүсгэх

```
┌─────────────────────────────────────────────────────────────────┐
│  Select a project → New Project                                  │
│                                                                 │
│  Project name:                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  crypto-trading-platform                                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  [Create]                                                        │
└─────────────────────────────────────────────────────────────────┘
```

## Алхам 1.3: OAuth consent screen

```
APIs & Services → OAuth consent screen

User Type: External
App name: CryptoTrader Pro
User support email: your@email.com
Developer contact: your@email.com

[Save and Continue]
```

## Алхам 1.4: Credentials үүсгэх

```
APIs & Services → Credentials → Create Credentials → OAuth client ID
```

```
┌─────────────────────────────────────────────────────────────────┐
│  Create OAuth client ID                                          │
│                                                                 │
│  Application type:                                               │
│  ● Web application                                               │
│                                                                 │
│  Name:                                                           │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  CryptoTrader Web Client                                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Authorized JavaScript origins:                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  http://localhost:3000                                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Authorized redirect URIs:                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  http://localhost:3000/api/auth/callback/google          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  [Create]                                                        │
└─────────────────────────────────────────────────────────────────┘
```

## Алхам 1.5: Client ID, Secret хуулах

Үүссэний дараа гарч ирэх:
```
Client ID: xxxxx.apps.googleusercontent.com
Client Secret: GOCSPX-xxxxx
```

---

# 2. Cognito User Pool тохируулах

## Алхам 2.1: User Pool руу орох

```
AWS Console → Cognito → User pools → User pool - 662pyf
```

## Алхам 2.2: Google Identity Provider нэмэх

```
Authentication → Social and external providers → Add identity provider
```

```
┌─────────────────────────────────────────────────────────────────┐
│  Add identity provider                                           │
│                                                                 │
│  Provider type:                                                  │
│  ● Google                       <-- СОНГОХ                      │
│                                                                 │
│  Google Client ID:                                               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  xxxxx.apps...   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Client secret:                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  GOCSPX-xxxxx                     │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Authorized scopes:                                              │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  profile email openid                                    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Map attributes:                                                 │
│  name   →  name                                                  │
│  email  →  email                                                 │
│                                                                 │
│  [Add identity provider]                                         │
└─────────────────────────────────────────────────────────────────┘
```

## Алхам 2.3: App Client үүсгэх

```
Applications → App clients → Create app client
```

```
┌─────────────────────────────────────────────────────────────────┐
│  Application type:                                               │
│  ● Traditional web application                                   │
│                                                                 │
│  App client name:                                                │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  crypto-trading-web                                      │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Return URL:                                                     │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  http://localhost:3000                                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  [Create]                                                        │
└─────────────────────────────────────────────────────────────────┘
```

## Алхам 2.4: Login pages тохируулах

```
App clients → crypto-trading-web → Login pages → Edit
```

```
┌─────────────────────────────────────────────────────────────────┐
│  Edit managed login pages                                        │
│                                                                 │
│  Allowed callback URLs:                                          │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  http://localhost:3000                                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Allowed sign-out URLs:                                          │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  http://localhost:3000                                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Identity providers:                                             │
│  ☑ Cognito user pool                                            │
│  ☑ Google                       <-- ЧАГТЛАХ                     │
│                                                                 │
│  OAuth 2.0 grant types:                                          │
│  ☑ Authorization code grant                                      │
│                                                                 │
│  OpenID Connect scopes:                                          │
│  ☑ OpenID                                                        │
│  ☑ Email                                                         │
│                                                                 │
│  [Save changes]                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

# 3. NextAuth.js тохируулах

## Алхам 3.1: Environment variables (.env)

```env
# Database (AWS RDS PostgreSQL)
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@your-db-instance.xxxxx.us-east-1.rds.amazonaws.com:5432/postgres"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-super-secret-key-here"

# Google OAuth
GOOGLE_CLIENT_ID="xxxxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-xxxxx"
```

## Алхам 3.2: API route үүсгэх

`src/app/api/auth/[...nextauth]/route.ts`:

```typescript
import NextAuth from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/signin',
  },
})

export { handler as GET, handler as POST }
```

---

# 4. Frontend тохируулах

## Алхам 4.1: SessionProvider нэмэх

`src/components/providers/Providers.tsx`:

```typescript
'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SessionProvider } from 'next-auth/react'
import { useState } from 'react'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchInterval: 30 * 1000,
          },
        },
      })
  )

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </SessionProvider>
  )
}
```

## Алхам 4.2: AuthButton component үүсгэх

`src/components/auth/AuthButton.tsx`:

```typescript
'use client'

import { signIn, signOut, useSession } from 'next-auth/react'
import { User, LogOut } from 'lucide-react'

export default function AuthButton() {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return (
      <div className="flex items-center gap-2 p-2">
        <div className="w-8 h-8 bg-dark-700 rounded-full animate-pulse"></div>
      </div>
    )
  }

  if (session) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          {session.user?.image ? (
            <img
              src={session.user.image}
              alt="Profile"
              className="w-8 h-8 rounded-full"
            />
          ) : (
            <div className="w-8 h-8 bg-gradient-to-br from-accent-purple to-accent-blue rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
          )}
          <span className="text-sm text-dark-200 hidden md:block">
            {session.user?.name || session.user?.email}
          </span>
        </div>
        <button
          onClick={() => signOut()}
          className="flex items-center gap-1 px-3 py-1.5 bg-dark-700 hover:bg-dark-600 rounded-lg transition-colors text-sm text-dark-300"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden md:block">Sign Out</span>
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={() => signIn('google')}
      className="flex items-center gap-2 px-4 py-2 bg-white text-gray-800 rounded-lg hover:bg-gray-100 transition-colors font-medium"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
      Sign in with Google
    </button>
  )
}
```

## Алхам 4.3: Navbar-д AuthButton нэмэх

`src/components/layout/Navbar.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { Search, Bell } from 'lucide-react'
import WalletButton from '@/components/wallet/WalletButton'
import AuthButton from '@/components/auth/AuthButton'

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <header className="h-16 bg-dark-800 border-b border-dark-600 flex items-center justify-between px-6">
      {/* Search */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
          <input
            type="text"
            placeholder="Search coins, pairs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-dark w-full pl-10"
          />
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        {/* Market Status */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-dark-700 rounded-lg">
          <span className="w-2 h-2 bg-accent-green rounded-full animate-pulse"></span>
          <span className="text-sm text-dark-400">Market Open</span>
        </div>

        {/* Notifications */}
        <button className="relative p-2 hover:bg-dark-700 rounded-lg transition-colors">
          <Bell className="w-5 h-5 text-dark-400" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-accent-red rounded-full"></span>
        </button>

        {/* Wallet Connect */}
        <WalletButton />

        {/* Auth Button */}
        <AuthButton />
      </div>
    </header>
  )
}
```

---

# 5. Тест хийх

## Алхам 5.1: App ажиллуулах

```bash
cd crypto-trading-platform
npm install
npm run dev
```

## Алхам 5.2: Browser дээр нээх

```
http://localhost:3000
```

## Алхам 5.3: Sign in with Google дарах

1. Баруун дээд буланд "Sign in with Google" товч дарах
2. Google account сонгох
3. Амжилттай нэвтэрсний дараа profile зураг, нэр харагдана

---

# Түгээмэл алдаанууд

## Алдаа 1: redirect_uri_mismatch

**Шалтгаан:** Google Console дээр URI буруу бүртгэсэн

**Шийдэл:**
```
Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client

Authorized redirect URIs:
http://localhost:3000/api/auth/callback/google
```

## Алдаа 2: NEXTAUTH_SECRET missing

**Шалтгаан:** Environment variable байхгүй

**Шийдэл:**
```bash
openssl rand -base64 32
```
Үр дүнг NEXTAUTH_SECRET-д оноох

## Алдаа 3: Attribute mapping алдаа

**Шалтгаан:** Cognito дээр `names` гэж оруулсан (`name` биш)

**Шийдэл:**
```
name  →  name   (s үсэггүй!)
email →  email
```

---

# Таны AWS Resources

| Service | Value |
|---------|-------|
| **Google Client ID** | `xxxxx.apps.googleusercontent.com` |
| **Google Client Secret** | `GOCSPX-xxxxx` |
| **Cognito User Pool ID** | `us-east-1_4beVGHlvw` |
| **Cognito App Client ID** | `b4itgl3qjf92j6hh8fv8mj7po` |

---

# Хураангуй Checklist

```
AWS-8 дээр хийх зүйлс:

[x] Google Cloud Console → Project үүсгэх
[x] OAuth consent screen тохируулах
[x] OAuth credentials үүсгэх (Client ID, Secret)
[x] Cognito → Social and external providers → Google нэмэх
[x] Scopes: profile email openid
[x] Attribute mapping: name → name, email → email
[x] App client үүсгэх
[x] Login pages → Google identity provider чагтлах
[x] .env файл шинэчлэх
[x] NextAuth API route үүсгэх
[x] SessionProvider нэмэх
[x] AuthButton component үүсгэх
[x] npm run dev → Sign in with Google тест
```

---

# Дараагийн хичээл

**AWS-9: Lambda + API Gateway** - Serverless backend үүсгэнэ.

---

**Амжилт хүсье!**
