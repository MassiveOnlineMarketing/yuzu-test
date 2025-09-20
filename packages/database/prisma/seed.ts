// Load environment variables from root .env
import * as path from 'path'
import * as fs from 'fs'

try {
  const envPath = path.resolve(__dirname, '../../../.env')
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, 'utf8')
    raw.split(/\r?\n/).forEach((line) => {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) return
      const eq = trimmed.indexOf('=')
      if (eq === -1) return
      const key = trimmed.slice(0, eq).trim()
      let val = trimmed.slice(eq + 1).trim()
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1)
      }
      if (process.env[key] === undefined) {
        process.env[key] = val
      }
    })
  }
} catch (e) {
  console.error('Failed to load .env:', e)
}

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@yuzu.app' },
    update: {},
    create: {
      email: 'admin@yuzu.app',
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      status: 'ACTIVE',
      timezone: 'Europe/Amsterdam',
    },
  })

  console.log('✅ Created admin user:', adminUser.email)

  // Create sample company
  const sampleCompany = await prisma.company.create({
    data: {
      userId: adminUser.id,
      name: 'Example Company',
      domain: 'example.com',
      industry: 'Technology',
      description: 'A sample company for demonstration purposes',
      website: 'https://example.com',
    },
  })

  console.log('✅ Created sample company:', sampleCompany.name)

  // Create sample contact
  const sampleContact = await prisma.contact.create({
    data: {
      userId: adminUser.id,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+31612345678',
      companyId: sampleCompany.id,
      jobTitle: 'Marketing Manager',
    },
  })

  console.log('✅ Created sample contact:', sampleContact.email)

  // Create sample lead
  const sampleLead = await prisma.lead.create({
    data: {
      userId: adminUser.id,
      contactId: sampleContact.id,
      companyId: sampleCompany.id,
      leadSource: 'WEBSITE',
    },
  })

  console.log('✅ Created sample lead:', sampleLead.id)

  console.log('🎉 Database seeding completed successfully!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
