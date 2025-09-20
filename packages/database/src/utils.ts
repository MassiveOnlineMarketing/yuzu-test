// Database query utilities and helpers
import { PrismaClient } from '@prisma/client'

export function withPagination<T>(
  page: number = 1,
  limit: number = 20
) {
  const skip = (page - 1) * limit
  return {
    skip,
    take: limit,
  }
}

export function createWhereClause(filters: Record<string, any>) {
  const where: Record<string, any> = {}
  
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (typeof value === 'string' && value.includes('%')) {
        where[key] = {
          contains: value.replace(/%/g, ''),
          mode: 'insensitive'
        }
      } else {
        where[key] = value
      }
    }
  })
  
  return where
}

export function createSortClause(sortBy?: string, sortOrder: 'asc' | 'desc' = 'desc') {
  if (!sortBy) return { createdAt: sortOrder }
  
  return {
    [sortBy]: sortOrder
  }
}

export async function upsertEntity<T>(
  prisma: PrismaClient,
  model: any,
  where: Record<string, any>,
  create: Record<string, any>,
  update: Record<string, any>
): Promise<T> {
  return await model.upsert({
    where,
    create,
    update,
  })
}

export function createSearchClause(searchTerm?: string, searchFields: string[] = []) {
  if (!searchTerm || searchFields.length === 0) return {}
  
  return {
    OR: searchFields.map(field => ({
      [field]: {
        contains: searchTerm,
        mode: 'insensitive'
      }
    }))
  }
}

export async function validateUniqueFields(
  prisma: PrismaClient,
  model: any,
  fields: Record<string, any>,
  excludeId?: string
) {
  const where = {
    AND: Object.entries(fields).map(([key, value]) => ({ [key]: value })),
    ...(excludeId && { NOT: { id: excludeId } })
  }
  
  const existing = await model.findFirst({ where })
  return existing === null
}

export const DatabaseUtils = {
  withPagination,
  createWhereClause,
  createSortClause,
  upsertEntity,
  createSearchClause,
  validateUniqueFields,
}
