# 🔄 TypeScript ↔ Python Type Synchronization

**Version:** 1.0
**Status:** Implementation Ready
**Last Updated:** September 2024

> **Bidirectionele type synchronisatie tussen TypeScript Core packages en Python Lead Discovery services**

---

## 🎯 Overview

Synchroniseer automatisch types tussen TypeScript (Core business logic) en Python (Lead discovery scripts) om type safety en consistentie te garanderen across de volledige stack.

## 📁 Architecture

```
yuzu/
├── packages/
│   ├── core/                    # TypeScript business logic (source of truth)
│   └── python-types/            # Generated Python types
├── services/
│   ├── lead-discovery/          # Node.js orchestration
│   └── lead-discovery-python/   # Python scraping & AI
│       └── models/
│           ├── generated/       # Auto-generated Pydantic models
│           └── custom/          # Manual Python-specific models
└── tools/
    └── type-sync/               # Type synchronization tooling
```

---

## 🛠️ Implementation Strategy

### **1. JSON Schema Bridge Method**

```typescript
// @repo/core/src/leads/schema.ts
import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';

export const LeadSchema = z.object({
  id: z.string().uuid(),
  companyInfo: z.object({
    name: z.string().min(1).max(200),
    domain: z.string().url(),
    industry: z.nativeEnum(Industry),
    size: z.number().min(1)
  }),
  contactInfo: z.object({
    firstName: z.string().min(1).max(50),
    lastName: z.string().min(1).max(50),
    email: z.string().email().optional(),
    title: z.string().min(1).max(100)
  })
});

// Export for Python generation
export const schemas = {
  Lead: zodToJsonSchema(LeadSchema),
  CompanyInfo: zodToJsonSchema(CompanyInfoSchema),
  ContactInfo: zodToJsonSchema(ContactInfoSchema)
};
```

### **2. Type Generator Tool**

```typescript
// @repo/tools/type-sync/src/generator.ts

export class TypeSyncGenerator {
  async syncTypesToPython(): Promise<void> {
    // 1. Extract Zod schemas from core package
    const schemas = await this.extractZodSchemas('@repo/core');

    // 2. Generate Python Pydantic models
    const pythonCode = this.generatePydanticModels(schemas);

    // 3. Write to Python service
    await this.writePythonModels(pythonCode);

    // 4. Generate TypeScript types from Python (if needed)
    await this.generateTypeScriptFromPython();
  }

  private generatePydanticModels(schemas: ZodSchema[]): string {
    return schemas.map(schema => `
# 🤖 AUTO-GENERATED - DO NOT EDIT MANUALLY
from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum

class ${schema.name}(BaseModel):
${schema.fields.map(field => `    ${this.convertField(field)}`).join('\n')}

    class Config:
        allow_population_by_field_name = True
        alias_generator = to_camel
    `).join('\n\n');
  }
}
```

### **3. Generated Python Models**

```python
# services/lead-discovery-python/models/generated/lead.py
# 🤖 AUTO-GENERATED - DO NOT EDIT MANUALLY

from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum

class Industry(str, Enum):
    TECHNOLOGY = "technology"
    HEALTHCARE = "healthcare"
    FINANCE = "finance"

class CompanyInfo(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    domain: str = Field(regex=r'^https?://')
    industry: Industry
    size: int = Field(ge=1)

class ContactInfo(BaseModel):
    first_name: str = Field(min_length=1, max_length=50, alias='firstName')
    last_name: str = Field(min_length=1, max_length=50, alias='lastName')
    email: Optional[str] = Field(regex=r'^[^@]+@[^@]+\.[^@]+$')
    title: str = Field(min_length=1, max_length=100)

class Lead(BaseModel):
    id: str = Field(regex=r'^[0-9a-f-]{36}$')
    company_info: CompanyInfo = Field(alias='companyInfo')
    contact_info: ContactInfo = Field(alias='contactInfo')
    score: int = Field(ge=0, le=100, default=0)

    class Config:
        allow_population_by_field_name = True
```

---

## ⚙️ Build Integration

### **Package Scripts**

```json
// package.json (root)
{
  "scripts": {
    "sync-types": "tsx tools/type-sync/src/index.ts",
    "build": "pnpm sync-types && turbo run build",
    "dev": "pnpm sync-types && turbo run dev --parallel"
  }
}
```

### **Pre-commit Hook**

```bash
#!/bin/sh
# .git/hooks/pre-commit

# Sync types before commit
pnpm sync-types

# Add generated files to commit if they changed
git add services/lead-discovery-python/models/generated/
```

### **CI/CD Integration**

```yaml
# .github/workflows/type-sync.yml
name: Type Synchronization

on:
  push:
    paths:
      - 'packages/core/**'

jobs:
  sync-types:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: pnpm install
      - run: pnpm sync-types
      - name: Check for changes
        run: |
          if [[ `git status --porcelain` ]]; then
            git config --local user.email "action@github.com"
            git config --local user.name "GitHub Action"
            git add .
            git commit -m "🤖 Auto-sync Python types from TypeScript"
            git push
          fi
```

---

## 🧪 Usage Examples

### **Python Lead Discovery**

```python
# services/lead-discovery-python/scrapers/google_maps.py

from models.generated.lead import Lead, CompanyInfo, ContactInfo, Industry

class GoogleMapsScraper:
    def scrape_leads(self, query: str) -> List[Lead]:
        raw_data = self.fetch_google_maps_data(query)

        leads = []
        for item in raw_data:
            # Type-safe lead creation
            lead = Lead(
                id=str(uuid.uuid4()),
                company_info=CompanyInfo(
                    name=item['name'],
                    domain=item['website'],
                    industry=Industry.TECHNOLOGY,
                    size=item.get('employee_count', 1)
                ),
                contact_info=ContactInfo(
                    first_name=item['contact']['first_name'],
                    last_name=item['contact']['last_name'],
                    email=item['contact'].get('email'),
                    title=item['contact']['title']
                )
            )
            leads.append(lead)

        return leads
```

### **TypeScript Service Integration**

```typescript
// services/lead-discovery/src/python-client.ts

import { Lead } from '@repo/core';

export class PythonLeadDiscoveryClient {
  async discoverLeads(query: string): Promise<Lead[]> {
    const response = await fetch(`${this.pythonServiceUrl}/discover`, {
      method: 'POST',
      body: JSON.stringify({ query })
    });

    const pythonLeads = await response.json();

    // Types are automatically compatible!
    return pythonLeads.map(lead => LeadSchema.parse(lead));
  }
}
```

---

## 🎯 Benefits

- **🔒 Type Safety**: Compile-time errors voor type mismatches
- **🔄 Single Source of Truth**: TypeScript als master voor alle types
- **⚡ Developer Experience**: Auto-completion in beide talen
- **🐛 Fewer Bugs**: Runtime type validation in beide services
- **🚀 Faster Development**: Geen handmatige type synchronisatie

---

## 📋 Implementation Checklist

- [ ] Setup Zod schemas in core package
- [ ] Create type-sync generator tool
- [ ] Configure build scripts
- [ ] Add pre-commit hooks
- [ ] Setup CI/CD type synchronization
- [ ] Test bidirectional type compatibility
- [ ] Document Python model usage