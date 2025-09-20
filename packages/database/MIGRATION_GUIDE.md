# Database Migration Guide

This guide explains how to handle database changes and migrations for the Yuzu CRM platform.

## 🚀 Development Workflow

### Making Schema Changes

1. **Edit the schema**: Modify `prisma/schema.prisma`
2. **Create migration**: Run `pnpm db:migrate`
3. **Name the migration**: Use descriptive names like "add_email_tracking_fields"
4. **Update validation**: Update Zod schemas in `src/schemas.ts` if needed
5. **Test changes**: Run tests to ensure everything works

```bash
# Example workflow
pnpm db:migrate
# Enter migration name: "add_email_tracking_fields"
pnpm build
pnpm test
```

### Common Migration Patterns

#### Adding a New Table
```prisma
model NewEntity {
  id        String   @id @default(cuid())
  name      String
  createdAt DateTime @default(now())
  
  @@map("new_entities")
}
```

#### Adding a New Column
```prisma
model ExistingEntity {
  // existing fields...
  newField  String?  @map("new_field")
}
```

#### Adding Relationships
```prisma
model Parent {
  id       String   @id @default(cuid())
  children Child[]
}

model Child {
  id       String @id @default(cuid())
  parentId String @map("parent_id")
  parent   Parent @relation(fields: [parentId], references: [id])
}
```

## 🔄 Migration Commands

| Command | Description | Use Case |
|---------|-------------|----------|
| `pnpm db:migrate` | Create and apply migration | Schema changes |
| `pnpm db:push` | Push schema without migration | Development only |
| `pnpm db:reset` | Reset database completely | Development only |
| `pnpm db:generate` | Generate Prisma client | After schema changes |

## 📋 Production Migration Checklist

### Before Migration
- [ ] **Backup database** - Always create backup first
- [ ] **Test in staging** - Run migration in staging environment
- [ ] **Review generated SQL** - Check the actual SQL that will run
- [ ] **Plan downtime** - Estimate migration time
- [ ] **Prepare rollback** - Have rollback plan ready

### During Migration
- [ ] **Monitor logs** - Watch for errors during migration
- [ ] **Check performance** - Monitor database performance
- [ ] **Verify data integrity** - Ensure no data loss

### After Migration
- [ ] **Run tests** - Execute integration tests
- [ ] **Check application** - Verify application functionality
- [ ] **Monitor metrics** - Watch for any issues

## 🚨 Rollback Procedures

### Development
```bash
# Reset to clean state (development only)
pnpm db:reset
```

### Production
For production rollbacks, create a new migration that undoes the changes:

```bash
# Create rollback migration
pnpm db:migrate
# Name: "rollback_problematic_feature"
```

## 🔍 Troubleshooting

### Common Issues

#### Migration Fails
```bash
# Check migration status
npx prisma migrate status

# Fix failed migration
npx prisma migrate resolve --applied "20240101000000_failed_migration"
```

#### Schema Drift Detected
```bash
# Reset development database
pnpm db:reset

# Or create baseline migration
npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script
```

#### Connection Issues
```bash
# Check database connection
npx prisma db pull

# Verify environment variables
echo $DATABASE_URL
```

## 📊 Data Migrations

Sometimes you need to migrate existing data. Create a separate script:

```typescript
// scripts/data-migration.ts
import { prisma } from '../src/client'

async function migrateUserRoles() {
  await prisma.user.updateMany({
    where: { role: null },
    data: { role: 'AGENT' }
  })
}

migrateUserRoles()
  .then(() => console.log('Data migration completed'))
  .catch(console.error)
```

## 🎯 Best Practices

### Schema Design
- **Use descriptive names** for tables and columns
- **Add indexes** for frequently queried fields
- **Use enums** for constrained values
- **Plan for soft deletes** when needed
- **Add metadata fields** for extensibility

### Migration Safety
- **Small, incremental changes** are safer
- **Backwards compatible** changes when possible
- **Test migrations thoroughly** before production
- **Document breaking changes** clearly
- **Use transactions** for complex migrations

### Performance Considerations
- **Add indexes concurrently** for large tables
- **Batch large updates** to avoid locks
- **Monitor query performance** after changes
- **Consider read replicas** for analytics queries

## 📈 Monitoring

### Key Metrics to Watch
- Migration execution time
- Database connection pool usage
- Query performance metrics
- Error rates during/after migration

### Logging
All migrations are logged with:
- Timestamp
- Migration name
- Execution time
- Success/failure status

## 🔗 Resources

- [Prisma Migration Guide](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [PostgreSQL Best Practices](https://wiki.postgresql.org/wiki/Don%27t_Do_This)
- [Database Migration Patterns](https://martinfowler.com/articles/evodb.html)
