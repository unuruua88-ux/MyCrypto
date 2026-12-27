import type { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import { prisma } from '@/lib/prisma'

export const authOptions: NextAuthOptions = {
  // Анх нэвтрэхэд User, Account хүснэгтэд хадгална
  adapter: PrismaAdapter(prisma),
  // Нэвтэрсэн төлөвийг cookie-д хадгална, хуудас бүрд database руу хандахгүй
  session: { strategy: 'jwt' },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
}
