# Python + TypeScript Monorepo Architecture

**Complete architectuur voor Python ML services en TypeScript applications in één monorepo**

**Version:** 1.0
**Status:** Implementation Ready
**Last Updated:** September 2025

---

## 🎯 Overview

Dit document beschrijft hoe Python ML services en TypeScript applications seamless samenwerken in de Yuzu monorepo. We behouden de bestaande TypeScript architectuur en voegen Python services toe voor Machine Learning en Lead Discovery.

---

## 📦 Extended Monorepo Structure

```
yuzu/
├── apps/                          # TypeScript Applications
│   ├── web-app/                   # Next.js web application
│   ├── mobile-app/                # React Native mobile app
│   ├── admin-dashboard/           # Admin interface
│   └── landing-page/              # Marketing website
│
├── packages/                      # TypeScript Shared Packages
│   ├── core/                      # Core business logic
│   ├── ui/                        # UI components library
│   ├── database/                  # Database schemas & migrations
│   ├── api-client/                # API client library
│   ├── types/                     # Shared TypeScript types
│   ├── utils/                     # Utility functions
│   ├── config/                    # Configuration packages
│   └── testing/                   # Testing utilities
│
├── services/                      # TypeScript Microservices
│   ├── lead-discovery/            # TypeScript orchestrator service
│   ├── lead-enrichment/           # Lead enrichment service
│   ├── email-marketing/           # Email marketing service
│   ├── conversation-ai/           # AI conversation service
│   ├── analytics/                 # Analytics service
│   ├── crm-integration/           # CRM integration service
│   ├── appointment/               # Appointment scheduling
│   ├── monitoring/                # System monitoring
│   ├── queues/                    # Queue management
│   └── api-gateway/               # Main API gateway
│
├── python-services/               # 🐍 NEW: Python ML Services
│   ├── ml-lead-scoring/           # Lead scoring ML service
│   ├── ml-conversation-analysis/  # Conversation analysis service
│   ├── ml-model-training/         # Model training pipeline
│   ├── lead-discovery-scrapers/   # Python web scrapers
│   ├── data-enrichment/           # Data enrichment services
│   ├── nlp-processing/            # NLP text processing
│   ├── analytics-engine/          # Advanced analytics
│   └── shared/                    # Shared Python utilities
│
├── integrations/                  # External integrations
│   ├── apollo/                    # Apollo.io integration
│   ├── clearbit/                  # Clearbit integration
│   ├── salesforce/                # Salesforce CRM
│   ├── hubspot/                   # HubSpot CRM
│   ├── gmail/                     # Gmail integration
│   └── calendar/                  # Calendar integrations
│
├── infrastructure/                # Infrastructure as code
│   ├── terraform/                 # Terraform configurations
│   ├── kubernetes/                # K8s manifests
│   ├── docker/                    # Docker configurations
│   └── monitoring/                # Monitoring configs
│
├── tools/                         # Development tools
│   ├── eslint-config/             # ESLint configuration
│   ├── tsconfig/                  # TypeScript configs
│   ├── build-tools/               # Custom build tools
│   ├── python-tools/              # 🐍 NEW: Python tooling
│   └── scripts/                   # Utility scripts
│
├── docs/                          # Documentation
├── .github/                       # GitHub workflows
├── package.json                   # Root package.json
├── pnpm-workspace.yaml           # PNPM workspace config
├── pyproject.toml                 # 🐍 NEW: Python workspace config
├── turbo.json                     # Turborepo configuration
├── tsconfig.json                  # Root TypeScript config
└── README.md                      # Project README
```

---

## 🐍 Python Services Architecture

### **Python Workspace Configuration**

```toml
# pyproject.toml (root)
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "yuzu-python-services"
version = "1.0.0"
description = "Python ML and data services for Yuzu platform"
dependencies = [
    "fastapi>=0.104.0",
    "uvicorn>=0.24.0",
    "pydantic>=2.5.0",
    "sqlalchemy>=2.0.0",
    "pandas>=2.1.0",
    "numpy>=1.24.0",
    "scikit-learn>=1.3.0",
    "xgboost>=2.0.0",
    "redis>=5.0.0",
    "httpx>=0.25.0",
    "pydantic-settings>=2.0.0",
    "structlog>=23.2.0"
]

[project.optional-dependencies]
dev = [
    "pytest>=7.4.0",
    "pytest-asyncio>=0.21.0",
    "black>=23.9.0",
    "isort>=5.12.0",
    "mypy>=1.6.0",
    "ruff>=0.1.0"
]
ml = [
    "torch>=2.1.0",
    "transformers>=4.35.0",
    "lightgbm>=4.1.0",
    "mlflow>=2.8.0",
    "evidently>=0.4.0"
]
scraping = [
    "scrapy>=2.11.0",
    "selenium>=4.15.0",
    "beautifulsoup4>=4.12.0",
    "playwright>=1.40.0"
]

[tool.hatch.build.targets.wheel]
packages = ["python-services"]

# Individual service configurations
[tool.hatch.envs.ml-lead-scoring]
dependencies = ["fastapi", "scikit-learn", "xgboost", "pandas", "redis"]
path = "python-services/ml-lead-scoring"

[tool.hatch.envs.lead-discovery-scrapers]
dependencies = ["scrapy", "selenium", "beautifulsoup4", "httpx"]
path = "python-services/lead-discovery-scrapers"

[tool.black]
line-length = 88
target-version = ['py311']
include = '\.pyi?$'
extend-exclude = '''
/(
  # directories
  \.eggs
  | \.git
  | \.hg
  | \.mypy_cache
  | \.tox
  | \.venv
  | build
  | dist
)/
'''

[tool.isort]
profile = "black"
multi_line_output = 3
line_length = 88

[tool.mypy]
python_version = "3.11"
warn_return_any = true
warn_unused_configs = true
disallow_untyped_defs = true
```

### **Individual Python Service Structure**

```
python-services/ml-lead-scoring/
├── pyproject.toml              # Service-specific config
├── Dockerfile                  # Container definition
├── src/
│   ├── __init__.py
│   ├── main.py                # FastAPI app entry point
│   ├── api/
│   │   ├── __init__.py
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── scoring.py     # Scoring endpoints
│   │   │   └── health.py      # Health check
│   │   └── dependencies.py    # FastAPI dependencies
│   ├── core/
│   │   ├── __init__.py
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── lead_scorer.py # ML model classes
│   │   │   └── feature_engine.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── scoring_service.py
│   │   │   └── model_service.py
│   │   └── schemas/
│   │       ├── __init__.py
│   │       ├── lead.py        # Pydantic models
│   │       └── scoring.py
│   ├── database/
│   │   ├── __init__.py
│   │   ├── connection.py      # DB connection
│   │   └── repositories/
│   │       ├── __init__.py
│   │       └── lead_repository.py
│   ├── shared/                # Shared with other Python services
│   │   ├── __init__.py
│   │   ├── config.py         # Configuration
│   │   ├── logging.py        # Logging setup
│   │   ├── metrics.py        # Prometheus metrics
│   │   └── types.py          # Shared types
│   └── utils/
│       ├── __init__.py
│       ├── feature_engineering.py
│       └── model_utils.py
├── tests/
│   ├── __init__.py
│   ├── conftest.py           # Pytest configuration
│   ├── test_api/
│   ├── test_core/
│   └── test_utils/
├── models/                   # Trained ML models
│   ├── global_lead_scorer.joblib
│   ├── feature_encoder.joblib
│   └── model_metadata.json
├── data/                     # Training data & features
│   ├── features/
│   ├── training/
│   └── validation/
└── scripts/
    ├── train_model.py        # Model training script
    ├── evaluate_model.py     # Model evaluation
    └── deploy_model.py       # Model deployment
```

---

## 🔗 TypeScript ↔ Python Communication

### **API Gateway Integration**

```typescript
// services/api-gateway/src/routes/ml.ts

import { Router } from 'express';
import { MLServiceClient } from '../clients/ml-service-client';
import { validateLeadScoringRequest } from '../validation/ml-validation';

const router = Router();
const mlClient = new MLServiceClient();

router.post('/leads/:id/score', validateLeadScoringRequest, async (req, res) => {
  try {
    const { id } = req.params;
    const scoringRequest = req.body;

    // Call Python ML service
    const scoringResult = await mlClient.scoreLeadRealTime({
      leadId: id,
      features: scoringRequest.features,
      modelVersion: scoringRequest.modelVersion || 'latest'
    });

    // Transform response for frontend
    const response = {
      leadId: id,
      score: scoringResult.score,
      confidence: scoringResult.confidence,
      breakdown: scoringResult.feature_contributions,
      recommendations: scoringResult.recommendations,
      riskFactors: scoringResult.risk_factors,
      timestamp: new Date().toISOString()
    };

    res.json(response);
  } catch (error) {
    console.error('ML scoring error:', error);
    res.status(500).json({
      error: 'Failed to score lead',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

router.get('/models/status', async (req, res) => {
  try {
    const modelStatus = await mlClient.getModelStatus();
    res.json(modelStatus);
  } catch (error) {
    res.status(503).json({ error: 'ML service unavailable' });
  }
});

export default router;
```

### **Python Service Client**

```typescript
// packages/api-client/src/ml-service-client.ts

import { z } from 'zod';
import { BaseAPIClient } from './base-client';

const LeadScoringRequestSchema = z.object({
  leadId: z.string(),
  features: z.record(z.union([z.string(), z.number(), z.boolean()])),
  modelVersion: z.string().optional()
});

const LeadScoringResponseSchema = z.object({
  lead_id: z.string(),
  score: z.number().min(0).max(100),
  confidence: z.number().min(0).max(100),
  feature_contributions: z.record(z.number()),
  recommendations: z.array(z.string()),
  risk_factors: z.array(z.string()),
  model_version: z.string(),
  processing_time_ms: z.number()
});

export class MLServiceClient extends BaseAPIClient {
  constructor() {
    super({
      baseURL: process.env.ML_SERVICE_URL || 'http://localhost:8001',
      timeout: 30000, // 30s timeout for ML operations
      retries: 2
    });
  }

  async scoreLeadRealTime(request: z.infer<typeof LeadScoringRequestSchema>) {
    const validatedRequest = LeadScoringRequestSchema.parse(request);

    const response = await this.post('/api/v1/scoring/score-lead', {
      lead_id: validatedRequest.leadId,
      features: validatedRequest.features,
      model_version: validatedRequest.modelVersion
    });

    return LeadScoringResponseSchema.parse(response.data);
  }

  async scoreLeadsBatch(requests: z.infer<typeof LeadScoringRequestSchema>[]) {
    const validatedRequests = z.array(LeadScoringRequestSchema).parse(requests);

    const response = await this.post('/api/v1/scoring/score-leads-batch', {
      requests: validatedRequests.map(req => ({
        lead_id: req.leadId,
        features: req.features,
        model_version: req.modelVersion
      }))
    });

    return z.array(LeadScoringResponseSchema).parse(response.data);
  }

  async getModelStatus() {
    const response = await this.get('/api/v1/models/status');
    return response.data;
  }

  async retrainModel(datasetId: string) {
    const response = await this.post('/api/v1/models/retrain', {
      dataset_id: datasetId
    });
    return response.data;
  }

  async deployModel(modelId: string, version: string) {
    const response = await this.post('/api/v1/models/deploy', {
      model_id: modelId,
      version: version
    });
    return response.data;
  }
}
```

### **Shared Type Definitions**

```typescript
// packages/types/src/ml.ts

export interface LeadScoringFeatures {
  // Demographic features
  seniority_score: number;
  is_decision_maker: boolean;
  industry_relevance: number;

  // Firmographic features
  company_size_score: number;
  employee_count: number;
  revenue_per_employee?: number;
  has_funding: boolean;
  funding_score: number;

  // Behavioral features
  activity_density: number;
  recency_score: number;
  pain_points_count: number;
  buying_signals_count: number;
  engagement_quality: number;

  // BANT scores
  budget_score?: number;
  authority_score?: number;
  need_score?: number;
  timeline_score?: number;
}

export interface LeadScoringResult {
  leadId: string;
  score: number;
  confidence: number;
  breakdown: Record<string, number>;
  recommendations: string[];
  riskFactors: string[];
  modelVersion: string;
  processingTimeMs: number;
  timestamp: string;
}

export interface MLModelStatus {
  modelId: string;
  version: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  accuracy: number;
  lastTrained: string;
  lastDeployed: string;
  requestCount: number;
  averageLatency: number;
}

export interface ConversationAnalysisResult {
  conversationId: string;
  sentiment: number; // -1 to 1
  intent: string[];
  painPoints: Array<{
    category: string;
    confidence: number;
    text: string;
  }>;
  buyingSignals: Array<{
    type: string;
    strength: number;
    evidence: string;
  }>;
  objections: Array<{
    type: string;
    severity: number;
    suggestion: string;
  }>;
  nextBestAction: string;
  confidence: number;
}
```

---

## 🛠️ Development Workflow Integration

### **Updated Package.json Scripts**

```json
{
  "scripts": {
    "dev": "turbo run dev --parallel",
    "dev:python": "hatch run dev",
    "dev:all": "concurrently \"pnpm dev\" \"pnpm dev:python\"",

    "build": "turbo run build",
    "build:python": "hatch run build-all",
    "build:all": "pnpm build && pnpm build:python",

    "test": "turbo run test",
    "test:python": "hatch run test:all",
    "test:all": "pnpm test && pnpm test:python",

    "lint": "turbo run lint",
    "lint:python": "hatch run lint:all",
    "lint:all": "pnpm lint && pnpm lint:python",

    "type-check": "turbo run type-check",
    "type-check:python": "hatch run type-check:all",
    "type-check:all": "pnpm type-check && pnpm type-check:python"
  }
}
```

### **Updated Turbo Configuration**

```json
// turbo.json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": ["**/.env.*local", "pyproject.toml"],
  "pipeline": {
    "build": {
      "dependsOn": ["^build", "build:python"],
      "outputs": ["dist/**", ".next/**", "!.next/cache/**"]
    },
    "build:python": {
      "cache": false,
      "inputs": ["python-services/**/*.py", "pyproject.toml"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "dev:python": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["build"],
      "outputs": ["coverage/**"]
    },
    "test:python": {
      "cache": false,
      "inputs": ["python-services/**/*.py", "python-services/**/tests/**"]
    },
    "lint": {
      "dependsOn": ["^build"],
      "outputs": []
    },
    "lint:python": {
      "cache": false,
      "inputs": ["python-services/**/*.py"]
    }
  }
}
```

### **Docker Compose for Development**

```yaml
# docker-compose.dev.yml
version: '3.8'

services:
  # TypeScript services
  api-gateway:
    build:
      context: .
      dockerfile: services/api-gateway/Dockerfile.dev
    ports:
      - "3000:3000"
    environment:
      - ML_SERVICE_URL=http://ml-lead-scoring:8001
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/yuzu_dev
    volumes:
      - ./services/api-gateway:/app
      - /app/node_modules
    depends_on:
      - postgres
      - redis
      - ml-lead-scoring

  # Python ML services
  ml-lead-scoring:
    build:
      context: .
      dockerfile: python-services/ml-lead-scoring/Dockerfile.dev
    ports:
      - "8001:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/yuzu_dev
      - REDIS_URL=redis://redis:6379
      - LOG_LEVEL=DEBUG
    volumes:
      - ./python-services/ml-lead-scoring:/app
      - ml-models:/app/models  # Shared models volume
    depends_on:
      - postgres
      - redis

  ml-conversation-analysis:
    build:
      context: .
      dockerfile: python-services/ml-conversation-analysis/Dockerfile.dev
    ports:
      - "8002:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/yuzu_dev
      - REDIS_URL=redis://redis:6379
    volumes:
      - ./python-services/ml-conversation-analysis:/app
    depends_on:
      - postgres
      - redis

  lead-discovery-scrapers:
    build:
      context: .
      dockerfile: python-services/lead-discovery-scrapers/Dockerfile.dev
    environment:
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/yuzu_dev
      - REDIS_URL=redis://redis:6379
      - SCRAPY_SETTINGS_MODULE=lead_scrapers.settings
    volumes:
      - ./python-services/lead-discovery-scrapers:/app
    depends_on:
      - postgres
      - redis

  # Infrastructure services
  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=yuzu_dev
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
  ml-models:
```

---

## 🚀 Deployment Strategy

### **Kubernetes Deployment**

```yaml
# infrastructure/kubernetes/python-services/ml-lead-scoring.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ml-lead-scoring
  namespace: yuzu-production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ml-lead-scoring
  template:
    metadata:
      labels:
        app: ml-lead-scoring
    spec:
      containers:
      - name: ml-lead-scoring
        image: yuzu/ml-lead-scoring:latest
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: database-secret
              key: url
        - name: REDIS_URL
          valueFrom:
            configMapKeyRef:
              name: redis-config
              key: url
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "2Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 5

---
apiVersion: v1
kind: Service
metadata:
  name: ml-lead-scoring-service
  namespace: yuzu-production
spec:
  selector:
    app: ml-lead-scoring
  ports:
  - port: 80
    targetPort: 8000
  type: ClusterIP
```

### **CI/CD Pipeline Integration**

```yaml
# .github/workflows/deploy.yml
name: Build and Deploy

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test-typescript:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: 8
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'pnpm'

      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - run: pnpm test
      - run: pnpm lint
      - run: pnpm type-check

  test-python:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v4
        with:
          python-version: '3.11'

      - name: Install Hatch
        run: pip install hatch

      - name: Run Python tests
        run: hatch run test:all

      - name: Run Python linting
        run: hatch run lint:all

      - name: Run Python type checking
        run: hatch run type-check:all

  build-and-deploy:
    needs: [test-typescript, test-python]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      # Build TypeScript services
      - uses: pnpm/action-setup@v2
        with:
          version: 8
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm build

      # Build Python services
      - uses: actions/setup-python@v4
        with:
          python-version: '3.11'
      - run: pip install hatch
      - run: hatch run build-all

      # Build and push Docker images
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Login to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ secrets.REGISTRY_URL }}
          username: ${{ secrets.REGISTRY_USERNAME }}
          password: ${{ secrets.REGISTRY_PASSWORD }}

      - name: Build and push TypeScript services
        run: |
          docker build -f services/api-gateway/Dockerfile -t ${{ secrets.REGISTRY_URL }}/yuzu/api-gateway:${{ github.sha }} .
          docker push ${{ secrets.REGISTRY_URL }}/yuzu/api-gateway:${{ github.sha }}

      - name: Build and push Python services
        run: |
          docker build -f python-services/ml-lead-scoring/Dockerfile -t ${{ secrets.REGISTRY_URL }}/yuzu/ml-lead-scoring:${{ github.sha }} .
          docker push ${{ secrets.REGISTRY_URL }}/yuzu/ml-lead-scoring:${{ github.sha }}

          docker build -f python-services/ml-conversation-analysis/Dockerfile -t ${{ secrets.REGISTRY_URL }}/yuzu/ml-conversation-analysis:${{ github.sha }} .
          docker push ${{ secrets.REGISTRY_URL }}/yuzu/ml-conversation-analysis:${{ github.sha }}

      # Deploy to Kubernetes
      - name: Deploy to Production
        run: |
          kubectl set image deployment/api-gateway api-gateway=${{ secrets.REGISTRY_URL }}/yuzu/api-gateway:${{ github.sha }}
          kubectl set image deployment/ml-lead-scoring ml-lead-scoring=${{ secrets.REGISTRY_URL }}/yuzu/ml-lead-scoring:${{ github.sha }}
          kubectl rollout status deployment/api-gateway
          kubectl rollout status deployment/ml-lead-scoring
```

---

## 🔧 Local Development Setup

### **Quick Start Script**

```bash
#!/bin/bash
# scripts/setup-dev.sh

echo "🚀 Setting up Yuzu development environment..."

# Check prerequisites
echo "📋 Checking prerequisites..."
command -v node >/dev/null 2>&1 || { echo "❌ Node.js is required"; exit 1; }
command -v python3 >/dev/null 2>&1 || { echo "❌ Python 3.11+ is required"; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "❌ Docker is required"; exit 1; }

# Setup TypeScript environment
echo "🔧 Setting up TypeScript environment..."
npm install -g pnpm@8
pnpm install

# Setup Python environment
echo "🐍 Setting up Python environment..."
pip install hatch
hatch env create

# Setup infrastructure
echo "🐳 Starting infrastructure services..."
docker-compose -f docker-compose.dev.yml up -d postgres redis

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Setup database
echo "🗄️ Setting up database..."
pnpm db:migrate
hatch run python-services/ml-lead-scoring/scripts/setup_db.py

# Start development services
echo "🎉 Starting development servers..."
echo "TypeScript services will be available at:"
echo "  - API Gateway: http://localhost:3000"
echo "  - Web App: http://localhost:3001"
echo ""
echo "Python services will be available at:"
echo "  - ML Lead Scoring: http://localhost:8001"
echo "  - ML Conversation Analysis: http://localhost:8002"
echo ""
echo "Run 'pnpm dev:all' to start all services"
```

### **VS Code Workspace Configuration**

```json
// .vscode/workspace.json
{
  "folders": [
    {
      "name": "Root",
      "path": "./"
    },
    {
      "name": "TypeScript Apps",
      "path": "./apps"
    },
    {
      "name": "TypeScript Packages",
      "path": "./packages"
    },
    {
      "name": "TypeScript Services",
      "path": "./services"
    },
    {
      "name": "Python Services",
      "path": "./python-services"
    }
  ],
  "settings": {
    "python.defaultInterpreterPath": "./python-services/.venv/bin/python",
    "python.linting.enabled": true,
    "python.linting.pylintEnabled": false,
    "python.linting.flake8Enabled": true,
    "python.formatting.provider": "black",
    "typescript.preferences.includePackageJsonAutoImports": "on",
    "eslint.workingDirectories": ["apps", "packages", "services", "tools"],
    "files.exclude": {
      "**/node_modules": true,
      "**/__pycache__": true,
      "**/.venv": true,
      "**/dist": true,
      "**/.next": true
    }
  },
  "extensions": {
    "recommendations": [
      "ms-python.python",
      "ms-python.black-formatter",
      "ms-python.isort",
      "bradlc.vscode-tailwindcss",
      "esbenp.prettier-vscode",
      "dbaeumer.vscode-eslint",
      "ms-vscode.vscode-typescript-next"
    ]
  }
}
```

---

## 📊 Benefits of This Architecture

### **✅ Advantages**

1. **Best of Both Worlds**: TypeScript voor business logic, Python voor ML
2. **Shared Infrastructure**: Een database, monitoring, deployment
3. **Type Safety**: TypeScript types shared tussen frontend en API gateway
4. **Scalable**: Microservices kunnen independent schalen
5. **Developer Experience**: Unified development workflow
6. **Performance**: Python ML services + TypeScript API layer

### **🔄 Communication Patterns**

```mermaid
graph TD
    WEB[Web App<br/>TypeScript] --> GATEWAY[API Gateway<br/>TypeScript]
    MOBILE[Mobile App<br/>TypeScript] --> GATEWAY

    GATEWAY --> TS_SERVICES[TypeScript Services<br/>Business Logic]
    GATEWAY --> PY_SERVICES[Python Services<br/>ML & Data Processing]

    TS_SERVICES --> DB[(PostgreSQL<br/>Database)]
    PY_SERVICES --> DB

    TS_SERVICES --> REDIS[(Redis<br/>Cache)]
    PY_SERVICES --> REDIS

    PY_SERVICES --> ML_MODELS[ML Models<br/>Trained Models]
```

### **🎯 Service Responsibilities**

| **TypeScript Services** | **Python Services** |
|-------------------------|---------------------|
| Business logic | Machine learning |
| API orchestration | Data processing |
| User interfaces | Web scraping |
| CRM integrations | NLP analysis |
| Email campaigns | Advanced analytics |
| Real-time features | Model training |

Dit geeft je een **powerful hybrid architecture** waarbij elke taal gebruikt wordt voor wat het beste kan! 🚀

---

## 🚀 Next Steps

1. **Start Simple**: Begin met één Python ML service
2. **Build Communication**: Implement TypeScript ↔ Python API calls
3. **Add Complexity**: Gradually add more Python services
4. **Optimize**: Monitor performance en optimize waar nodig

**Ready to implement?** Start met de ML Lead Scoring service - dat heeft de grootste business impact! 🎯