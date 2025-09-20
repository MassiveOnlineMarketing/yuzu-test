// Prisma Client exports and configuration
// Re-export Prisma Client and setup database connection

import { PrismaClient } from '@prisma/client'

/**
 * Global Prisma client instance
 * 
 * This is a singleton instance that should be used throughout the application.
 * It handles connection pooling and ensures optimal database performance.
 * 
 * @example
 * ```typescript
 * import { prisma } from '@repo/database'
 * 
 * const users = await prisma.user.findMany()
 * ```
 */
export const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
  errorFormat: 'pretty',
})

// Re-export Prisma Client and types
export { PrismaClient } from '@prisma/client'
export type * from '@prisma/client'

// Database connection utilities
export async function connectDatabase() {
  try {
    await prisma.$connect()
    console.log('✅ Database connected successfully')
  } catch (error) {
    console.error('❌ Database connection failed:', error)
    throw error
  }
}

export async function disconnectDatabase() {
  try {
    await prisma.$disconnect()
    console.log('📴 Database disconnected successfully')
  } catch (error) {
    console.error('❌ Database disconnection failed:', error)
    throw error
  }
}

// Health check function
export async function isDatabaseHealthy(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`
    return true
  } catch {
    return false
  }
}

// Transaction helper
export async function withTransaction<T>(
  fn: (tx: Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'>) => Promise<T>
): Promise<T> {
  return await prisma.$transaction(fn)
}
