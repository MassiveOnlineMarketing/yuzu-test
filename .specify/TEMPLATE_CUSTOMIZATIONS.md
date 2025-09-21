# Yuzu Spec-Kit Template Customizations

**Date**: September 21, 2025  
**Constitutional Version**: v1.2.0  
**Spec-Kit Compatibility**: Full compliance maintained  

## Overview

This document outlines all customizations made to the default Spec-Kit templates to align with Yuzu's constitutional architecture and organizational requirements. All changes follow Spec-Kit principles of template customization as described in their video transcripts.

---

## 📋 Template Changes Summary

| Template | Status | Primary Changes |
|----------|--------|-----------------|
| `constitution.md` | ✅ Extended | Added Repository Growth Standards |
| `plan-template.md` | ✅ Customized | Yuzu monorepo architecture focus |
| `tasks-template.md` | ✅ Customized | Yuzu paths and constitutional compliance |
| `agent-file-template.md` | ✅ Customized | Yuzu development context |
| `spec-template.md` | ✅ Ready | No changes needed (generic enough) |

---

## 🏛️ Constitutional Changes

### **File**: `.specify/memory/constitution.md`
**Change**: Added Article V, Section 5.3 - Repository Growth Standards

**Rationale**: 
- Codifies Yuzu's growth strategy from constitutional foundation (≤3 packages) to target architecture
- Provides clear migration rules for when to extract services
- Maintains constitutional compliance during scaling

**What was added**:
```markdown
### Section 5.3: Repository Growth Standards

**Growth Strategy**: Start constitutional (max 3 packages), evolve to target architecture

#### **Phase 1: Constitutional Foundation (≤3 packages)**
packages/
├── core/           # All business domains (crm/, campaigns/, ai-agents/, etc.)
├── database/       # Schemas, migrations, client
└── ui/            # UI components (if needed)

#### **Target Architecture (Future Growth)**
yuzu/
├── apps/                    # Applications (dashboard, website, api)
├── packages/               # Shared libraries (core, ui, database, types, utils)
├── services/               # Microservices (lead-discovery, email-marketing, etc.)
├── integrations/           # External APIs (salesforce, hubspot, apollo, etc.)
├── python-services/        # ML & AI services (scoring, analysis, training)
├── infrastructure/         # IaC, docker, monitoring
└── tools/                 # Dev tools, configs, scripts

#### **Migration Rules**
1. **Start**: All domains in `packages/core/src/{domain}/`
2. **Extract**: When `packages/core` >50MB or >10 domains
3. **Maintain**: Constitutional compliance during extraction
4. **Preserve**: Library-first architecture through all phases

#### **Service Extraction Criteria**
- Package size >50MB
- Independent deployment needs
- Different technology stack requirements (Python ML services)
- External integration complexity requires isolation
```

---

## 📝 Plan Template Changes

### **File**: `.specify/templates/plan-template.md`

#### **Change 1**: Added Repository Growth Standards Check
**Location**: Constitution Check section  
**Purpose**: Ensure all plans validate against Yuzu's growth strategy

```markdown
### Repository Growth Standards Check
- [ ] Constitutional foundation approach (≤3 packages) followed
- [ ] Domain placement follows packages/core/src/{domain}/ pattern per migration rules
- [ ] Target architecture alignment maintained for future growth
- [ ] Service extraction criteria documented for future scaling
```

#### **Change 2**: Yuzu-Specific Source Code Structure
**Location**: Project Structure section  
**Replaced**: Generic project options with Yuzu-specific monorepo architecture

**Before**: Multiple options (single project, web app, mobile)  
**After**: Yuzu Constitutional Monorepo as primary structure

```markdown
### Source Code (repository root)
# Yuzu Constitutional Monorepo Architecture
# Phase 1: Constitutional Foundation (≤3 packages)
apps/
├── [app-name]/              # Next.js applications (extend existing)
│   ├── src/app/api/         # API routes (thin wrappers over @yuzu/core)
│   └── tests/               # App-specific integration tests

packages/
├── core/                    # @yuzu/core - EXTEND with new domains
│   ├── src/
│   │   ├── [domain]/        # NEW: Feature domain (e.g., crm/, campaigns/, ai-agents/)
│   │   │   ├── models/      # Domain models & business logic
│   │   │   ├── services/    # Domain services
│   │   │   ├── types/       # Domain interfaces
│   │   │   └── cli/         # CLI command handlers
│   │   └── lib/             # Cross-domain utilities
│   ├── tests/[domain]/      # Domain-specific tests
│   └── bin/yuzu-[domain]    # CLI entrypoint
├── database/                # @yuzu/database - EXTEND schemas
│   ├── prisma/schema.prisma # Extended with new entities
│   └── src/client.ts        # Database client & types
└── ui/                      # @yuzu/ui (existing - extend if needed)
```

**Rationale**: 
- Eliminates confusion about which structure to use
- Provides clear guidance for Yuzu-specific development
- Maintains constitutional compliance by default

---

## 📋 Tasks Template Changes

### **File**: `.specify/templates/tasks-template.md`

#### **Change 1**: Yuzu Path Conventions
**Replaced**: Generic paths with Yuzu-specific monorepo paths

**Before**: `src/models/`, `tests/contract/`  
**After**: `packages/core/src/{domain}/models/`, `packages/core/tests/{domain}/`

#### **Change 2**: Constitutional Compliance Reference
**Location**: Path Conventions section

```markdown
## Path Conventions
- **Yuzu Monorepo**: Constitutional compliance (max 3 packages per feature implementation)
- **Domain Extension**: `packages/core/src/{domain}/` for new features  
- **App Integration**: `apps/{app-name}/src/app/api/` for Next.js API routes
- **Testing**: `packages/core/tests/{domain}/` for domain tests, `apps/{app-name}/tests/` for app tests
- **Database**: `packages/database/prisma/` for schema changes
```

#### **Change 3**: Task Templates with Yuzu Specifics
**Updated**: All task examples to use Yuzu patterns

- TypeScript extensions (.ts instead of .py)
- Next.js API route patterns
- Zod validation schemas
- Multi-tenant middleware
- Domain-specific CLI commands

**Rationale**:
- Provides concrete, actionable task examples
- Eliminates guesswork about file locations
- Enforces constitutional patterns by default

---

## 🤖 Agent File Template Changes

### **File**: `.specify/templates/agent-file-template.md`

#### **Complete Yuzu Focus**
**Replaced**: Generic project template with Yuzu-specific development context

**Key additions**:
- Yuzu platform overview (AI-driven sales funnel)
- Constitutional architecture explanation
- Domain CLI command examples
- Yuzu-specific development patterns
- Technology stack standards

```markdown
# Yuzu Development Guidelines

## Yuzu Platform Overview
AI-driven sales funnel platform with CRM, email marketing, and multi-channel conversation capabilities.

## Constitutional Architecture
# Yuzu Constitutional Monorepo (≤3 packages)
apps/                        # Next.js applications
packages/core/               # Domain business logic
packages/database/           # Schemas & client  
packages/ui/                 # Shared components

## Domain Commands (via @yuzu/core CLI)
yuzu crm contacts list
yuzu crm leads progress --status=qualified
yuzu campaigns create --template=lead-nurture
yuzu agents deploy --channel=whatsapp
```

**Rationale**:
- Provides AI assistants with Yuzu-specific context
- Reduces need for repeated explanations
- Establishes consistent development patterns

---

## 🎯 Spec-Kit Compliance Verification

### **Customization Principles Followed**

✅ **Template Customization Encouraged**  
> *"these templates are markdown files. You can customize them"* - Dan Delamarski

✅ **Organizational Standards**  
> *"if you're in an organization that has different pieces... include them here"* - Spec-Kit transcript

✅ **Constitutional Principles**  
> *"constitution embeds the non-negotiable principles for your project"* - Spec-Kit video

✅ **Context Management**  
> *"The biggest value... is context management"* - ensuring LLM has right context

### **No Breaking Changes**
- All templates maintain original structure
- Execution flows unchanged
- Template sections preserved
- Markdown format maintained

---

## 🚀 Benefits Achieved

### **1. Reduced Decision Fatigue**
- Clear path for all Yuzu features
- No confusion about structure choices
- Constitutional compliance by default

### **2. Improved AI Performance**
- Better context for code generation
- Consistent patterns across features
- Reduced need for clarification

### **3. Scalable Growth Strategy**
- Clear migration path documented
- Constitutional principles preserved
- Target architecture aligned

### **4. Team Consistency**
- Standard development patterns
- Shared understanding of architecture
- Reproducible project structure

---

## 📚 References

- **Spec-Kit Repository**: https://github.com/github/spec-kit
- **Video Transcripts**: `/external-documentation/spec-kit/`
- **Yuzu Constitution**: `.specify/memory/constitution.md`
- **Repository Structure**: `/docs/repo-structure.md`

---

## 🔄 Maintenance

### **When to Update Templates**
1. Constitutional changes (new articles/sections)
2. Major architectural shifts
3. New technology adoption
4. Spec-Kit upstream updates

### **Update Process**
1. Review constitutional compliance
2. Validate Spec-Kit compatibility  
3. Test with actual feature implementation
4. Update this documentation

---

*Last updated: September 21, 2025*  
*Next review: When implementing next major feature*
