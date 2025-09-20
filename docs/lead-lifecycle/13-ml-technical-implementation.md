# ML Technical Implementation Guide

**Deep-dive technical guide for implementing Machine Learning in Lead Lifecycle**

**Version:** 1.0
**Status:** Learning & Implementation Guide
**Last Updated:** September 2025

---

## 🎯 Overview

This document provides detailed technical instructions for implementing Machine Learning in the Lead Lifecycle system. It's designed for developers who want to learn how to build ML systems from scratch, with practical examples and code.

---

## 🛠️ Tech Stack & Tools

### **Core ML Stack**

```typescript
interface MLTechStack {
  // Python ML Libraries
  dataProcessing: ['pandas', 'numpy', 'scikit-learn'];
  machineLearning: ['scikit-learn', 'xgboost', 'lightgbm'];
  deepLearning: ['tensorflow', 'pytorch']; // For advanced features
  nlp: ['transformers', 'spacy', 'nltk']; // For conversation analysis

  // Data Storage
  database: ['postgresql', 'redis']; // Main data + caching
  dataWarehouse: ['clickhouse', 'bigquery']; // Analytics
  vectorDatabase: ['pinecone', 'weaviate']; // For embeddings

  // ML Pipeline
  orchestration: ['airflow', 'prefect']; // Pipeline scheduling
  featureStore: ['feast', 'tecton']; // Feature management
  modelServing: ['fastapi', 'seldon', 'mlflow']; // Model deployment

  // Monitoring
  monitoring: ['prometheus', 'grafana']; // System metrics
  mlMonitoring: ['evidently', 'whylogs']; // ML-specific monitoring

  // Development
  notebooks: ['jupyter', 'vscode']; // Development environment
  versionControl: ['dvc', 'mlflow']; // Model versioning
}
```

### **Development Environment Setup**

```bash
# 1. Create Python environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate   # Windows

# 2. Install core ML libraries
pip install pandas numpy scikit-learn xgboost lightgbm
pip install fastapi uvicorn sqlalchemy psycopg2-binary
pip install mlflow evidently prometheus-client

# 3. Install NLP libraries for conversation analysis
pip install transformers spacy nltk
python -m spacy download en_core_web_sm

# 4. Install development tools
pip install jupyter notebook plotly seaborn
```

---

## 📊 Data Pipeline Implementation

### **1. Database Connection & Data Extraction**

```python
# config/database.py
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import pandas as pd
from typing import Dict, List, Optional
import os

class DataPipeline:
    def __init__(self):
        self.db_url = os.getenv('DATABASE_URL')
        self.engine = create_engine(self.db_url)

    def extract_lead_data(self, days_back: int = 90) -> pd.DataFrame:
        """Extract lead data with all related information"""

        query = """
        SELECT
            -- Lead information
            l.id as lead_id,
            l.contact_id,
            l.stage,
            l.status,
            l.score,
            l.budget_score,
            l.authority_score,
            l.need_score,
            l.timeline_score,
            l.pain_points,
            l.buying_signals,
            l.objections,
            l.created_at as lead_created_at,
            l.updated_at as lead_updated_at,

            -- Contact information
            c.email,
            c.first_name,
            c.last_name,
            c.company,
            c.title,
            c.company_size,
            c.company_industry,
            c.seniority,
            c.source,

            -- Company enrichment
            ce.employee_count,
            ce.annual_revenue,
            ce.funding_info,
            ce.technologies,
            ce.intent_signals,

            -- Activity aggregations
            COUNT(a.id) as total_activities,
            AVG(CASE WHEN a.type = 'email' THEN 1 ELSE 0 END) as email_rate,
            AVG(CASE WHEN a.type = 'call' THEN 1 ELSE 0 END) as call_rate,
            MAX(a.created_at) as last_activity_date,

            -- Outcome (for supervised learning)
            CASE
                WHEN l.stage = 'closed_won' THEN 1
                WHEN l.stage = 'closed_lost' THEN 0
                ELSE NULL
            END as conversion_outcome

        FROM leads l
        LEFT JOIN contacts c ON l.contact_id = c.id
        LEFT JOIN company_enrichment ce ON c.company_domain = ce.domain
        LEFT JOIN activities a ON l.id = a.lead_id
        WHERE l.created_at >= NOW() - INTERVAL %s DAY
        GROUP BY l.id, c.id, ce.id
        """

        return pd.read_sql(query, self.engine, params=(days_back,))

    def extract_conversation_data(self, lead_ids: List[str]) -> pd.DataFrame:
        """Extract conversation/message data for specific leads"""

        if not lead_ids:
            return pd.DataFrame()

        placeholders = ','.join(['%s'] * len(lead_ids))
        query = f"""
        SELECT
            m.id as message_id,
            m.conversation_id,
            m.lead_id,
            m.message_text,
            m.sender_type, -- 'user' or 'ai'
            m.created_at as message_timestamp,
            m.sentiment_score,
            m.intent_classification,
            m.pain_points_detected,
            m.buying_signals_detected,
            m.objections_detected,

            -- Conversation context
            LAG(m.created_at) OVER (PARTITION BY m.conversation_id ORDER BY m.created_at) as prev_message_time,
            ROW_NUMBER() OVER (PARTITION BY m.conversation_id ORDER BY m.created_at) as message_order,

            -- Response time calculation
            CASE
                WHEN m.sender_type = 'user' THEN
                    EXTRACT(EPOCH FROM (m.created_at - LAG(m.created_at) OVER (PARTITION BY m.conversation_id ORDER BY m.created_at))) / 60.0
                ELSE NULL
            END as response_time_minutes

        FROM messages m
        WHERE m.lead_id IN ({placeholders})
        ORDER BY m.conversation_id, m.created_at
        """

        return pd.read_sql(query, self.engine, params=lead_ids)
```

### **2. Feature Engineering Pipeline**

```python
# features/feature_engineering.py
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Tuple
import json

class FeatureEngineer:
    def __init__(self):
        self.feature_cache = {}

    def create_lead_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Create ML features from raw lead data"""

        features_df = df.copy()

        # === DEMOGRAPHIC FEATURES ===
        features_df = self._add_demographic_features(features_df)

        # === FIRMOGRAPHIC FEATURES ===
        features_df = self._add_firmographic_features(features_df)

        # === BEHAVIORAL FEATURES ===
        features_df = self._add_behavioral_features(features_df)

        # === TEMPORAL FEATURES ===
        features_df = self._add_temporal_features(features_df)

        # === INTERACTION FEATURES ===
        features_df = self._add_interaction_features(features_df)

        return features_df

    def _add_demographic_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add demographic-based features"""

        # Title seniority encoding
        seniority_map = {
            'junior': 1, 'mid': 2, 'senior': 3, 'executive': 4, 'c-level': 5
        }
        df['seniority_score'] = df['seniority'].map(seniority_map).fillna(2)

        # Decision maker probability (based on title)
        decision_maker_keywords = ['ceo', 'cto', 'vp', 'director', 'head', 'manager', 'lead']
        df['title_lower'] = df['title'].str.lower().fillna('')
        df['is_decision_maker'] = df['title_lower'].apply(
            lambda x: any(keyword in x for keyword in decision_maker_keywords)
        ).astype(int)

        # Industry relevance (you can customize this based on your target)
        target_industries = ['technology', 'saas', 'software', 'fintech']
        df['industry_relevance'] = df['company_industry'].str.lower().apply(
            lambda x: 1 if pd.notna(x) and any(industry in x for industry in target_industries) else 0
        )

        return df

    def _add_firmographic_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add company-based features"""

        # Company size encoding
        size_map = {
            'startup': 1, 'small': 2, 'medium': 3, 'large': 4, 'enterprise': 5
        }
        df['company_size_score'] = df['company_size'].map(size_map).fillna(2)

        # Employee count buckets
        df['employee_count'] = pd.to_numeric(df['employee_count'], errors='coerce')
        df['employee_bucket'] = pd.cut(
            df['employee_count'],
            bins=[0, 10, 50, 200, 1000, float('inf')],
            labels=['micro', 'small', 'medium', 'large', 'enterprise']
        )

        # Revenue features
        df['annual_revenue'] = pd.to_numeric(df['annual_revenue'], errors='coerce')
        df['revenue_per_employee'] = df['annual_revenue'] / df['employee_count'].replace(0, np.nan)

        # Funding stage features
        df['has_funding'] = df['funding_info'].notna().astype(int)

        # Parse funding info if it's JSON
        def extract_funding_stage(funding_info):
            if pd.isna(funding_info):
                return 'unknown'
            try:
                funding_data = json.loads(funding_info) if isinstance(funding_info, str) else funding_info
                return funding_data.get('stage', 'unknown')
            except:
                return 'unknown'

        df['funding_stage'] = df['funding_info'].apply(extract_funding_stage)

        # Funding stage scoring
        funding_scores = {
            'seed': 2, 'series-a': 3, 'series-b': 4, 'series-c': 5, 'ipo': 5, 'unknown': 1
        }
        df['funding_score'] = df['funding_stage'].map(funding_scores).fillna(1)

        return df

    def _add_behavioral_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add behavior-based features"""

        # Activity engagement score
        df['activity_density'] = df['total_activities'] / (
            (datetime.now() - pd.to_datetime(df['lead_created_at'])).dt.days + 1
        )

        # Communication preferences
        df['prefers_email'] = (df['email_rate'] > df['call_rate']).astype(int)
        df['communication_balance'] = abs(df['email_rate'] - df['call_rate'])

        # Recency score
        df['days_since_last_activity'] = (
            datetime.now() - pd.to_datetime(df['last_activity_date'])
        ).dt.days
        df['recency_score'] = np.exp(-df['days_since_last_activity'] / 30.0)  # Exponential decay

        # Parse JSON fields for behavioral insights
        def count_pain_points(pain_points_json):
            if pd.isna(pain_points_json):
                return 0
            try:
                pain_points = json.loads(pain_points_json) if isinstance(pain_points_json, str) else pain_points_json
                return len(pain_points) if isinstance(pain_points, list) else 0
            except:
                return 0

        df['pain_points_count'] = df['pain_points'].apply(count_pain_points)
        df['buying_signals_count'] = df['buying_signals'].apply(count_pain_points)  # Same logic
        df['objections_count'] = df['objections'].apply(count_pain_points)

        # Engagement quality score
        df['engagement_quality'] = (
            df['pain_points_count'] * 2 +
            df['buying_signals_count'] * 3 -
            df['objections_count'] * 1
        )

        return df

    def _add_temporal_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add time-based features"""

        # Lead age
        df['lead_age_days'] = (
            datetime.now() - pd.to_datetime(df['lead_created_at'])
        ).dt.days

        # Time of day/week features
        df['created_hour'] = pd.to_datetime(df['lead_created_at']).dt.hour
        df['created_day_of_week'] = pd.to_datetime(df['lead_created_at']).dt.dayofweek
        df['created_month'] = pd.to_datetime(df['lead_created_at']).dt.month

        # Business hours indicator
        df['created_in_business_hours'] = (
            (df['created_hour'] >= 9) & (df['created_hour'] <= 17) & (df['created_day_of_week'] < 5)
        ).astype(int)

        # Seasonal features
        df['is_q4'] = (df['created_month'].isin([10, 11, 12])).astype(int)
        df['is_summer'] = (df['created_month'].isin([6, 7, 8])).astype(int)

        return df

    def _add_interaction_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add interaction between features"""

        # Size-revenue interaction
        df['size_revenue_interaction'] = df['company_size_score'] * np.log1p(df['annual_revenue'].fillna(0))

        # Seniority-company size interaction
        df['seniority_size_interaction'] = df['seniority_score'] * df['company_size_score']

        # Engagement-timing interaction
        df['engagement_recency_interaction'] = df['engagement_quality'] * df['recency_score']

        # Industry-funding interaction
        df['industry_funding_interaction'] = df['industry_relevance'] * df['funding_score']

        return df

    def create_conversation_features(self, conv_df: pd.DataFrame) -> pd.DataFrame:
        """Create features from conversation data"""

        if conv_df.empty:
            return pd.DataFrame()

        # Group by conversation for aggregation
        features = conv_df.groupby('conversation_id').agg({
            'lead_id': 'first',
            'message_id': 'count',  # Total messages
            'sentiment_score': ['mean', 'std', 'min', 'max'],
            'response_time_minutes': ['mean', 'median', 'std'],
            'pain_points_detected': lambda x: sum(1 for item in x if pd.notna(item)),
            'buying_signals_detected': lambda x: sum(1 for item in x if pd.notna(item)),
            'objections_detected': lambda x: sum(1 for item in x if pd.notna(item))
        }).reset_index()

        # Flatten column names
        features.columns = [
            'conversation_id', 'lead_id', 'total_messages',
            'avg_sentiment', 'sentiment_std', 'min_sentiment', 'max_sentiment',
            'avg_response_time', 'median_response_time', 'response_time_std',
            'pain_points_detected', 'buying_signals_detected', 'objections_detected'
        ]

        # Additional conversation features
        features['sentiment_improvement'] = features['max_sentiment'] - features['min_sentiment']
        features['response_consistency'] = 1 / (1 + features['response_time_std'].fillna(0))
        features['conversation_quality'] = (
            features['pain_points_detected'] * 2 +
            features['buying_signals_detected'] * 3 -
            features['objections_detected']
        )

        return features
```

### **3. Model Training Pipeline**

```python
# models/lead_scoring_model.py
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
import xgboost as xgb
import lightgbm as lgb
import mlflow
import mlflow.sklearn
import joblib
import pandas as pd
import numpy as np
from typing import Dict, List, Tuple, Any
import logging

class LeadScoringModel:
    def __init__(self, model_type: str = 'xgboost'):
        self.model_type = model_type
        self.model = None
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_importance_ = None
        self.feature_names_ = None

        # Setup logging
        logging.basicConfig(level=logging.INFO)
        self.logger = logging.getLogger(__name__)

    def prepare_features(self, df: pd.DataFrame, is_training: bool = True) -> Tuple[np.ndarray, np.ndarray]:
        """Prepare features for training or prediction"""

        # Select feature columns (exclude target and metadata)
        feature_columns = [
            # Demographic features
            'seniority_score', 'is_decision_maker', 'industry_relevance',

            # Firmographic features
            'company_size_score', 'employee_count', 'revenue_per_employee',
            'has_funding', 'funding_score',

            # Behavioral features
            'activity_density', 'prefers_email', 'communication_balance',
            'recency_score', 'pain_points_count', 'buying_signals_count',
            'objections_count', 'engagement_quality',

            # Temporal features
            'lead_age_days', 'created_hour', 'created_day_of_week',
            'created_in_business_hours', 'is_q4', 'is_summer',

            # Interaction features
            'size_revenue_interaction', 'seniority_size_interaction',
            'engagement_recency_interaction', 'industry_funding_interaction',

            # BANT scores
            'budget_score', 'authority_score', 'need_score', 'timeline_score'
        ]

        # Handle missing columns
        available_columns = [col for col in feature_columns if col in df.columns]
        if len(available_columns) < len(feature_columns):
            missing = set(feature_columns) - set(available_columns)
            self.logger.warning(f"Missing feature columns: {missing}")

        X = df[available_columns].copy()

        # Handle categorical variables
        categorical_columns = ['company_size', 'funding_stage']
        for col in categorical_columns:
            if col in X.columns:
                if is_training:
                    self.label_encoders[col] = LabelEncoder()
                    X[col] = self.label_encoders[col].fit_transform(X[col].fillna('unknown'))
                else:
                    if col in self.label_encoders:
                        # Handle unknown categories in test set
                        X[col] = X[col].fillna('unknown')
                        known_labels = set(self.label_encoders[col].classes_)
                        X[col] = X[col].apply(lambda x: x if x in known_labels else 'unknown')
                        X[col] = self.label_encoders[col].transform(X[col])
                    else:
                        X = X.drop(col, axis=1)

        # Fill missing values
        X = X.fillna(X.median())

        # Scale features
        if is_training:
            X_scaled = self.scaler.fit_transform(X)
        else:
            X_scaled = self.scaler.transform(X)

        self.feature_names_ = X.columns.tolist()

        # Prepare target variable
        y = None
        if 'conversion_outcome' in df.columns and is_training:
            y = df['conversion_outcome'].fillna(0).values  # Assume no conversion if unknown

        return X_scaled, y

    def train(self, df: pd.DataFrame, test_size: float = 0.2) -> Dict[str, float]:
        """Train the lead scoring model"""

        self.logger.info(f"Training {self.model_type} model with {len(df)} samples")

        # Prepare features
        X, y = self.prepare_features(df, is_training=True)

        # Filter out samples without target
        mask = pd.notna(y)
        X, y = X[mask], y[mask]

        if len(X) == 0:
            raise ValueError("No training samples with valid targets")

        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, stratify=y, random_state=42
        )

        # Initialize model based on type
        if self.model_type == 'random_forest':
            self.model = RandomForestClassifier(
                n_estimators=100, max_depth=10, min_samples_split=5, random_state=42
            )
        elif self.model_type == 'gradient_boosting':
            self.model = GradientBoostingClassifier(
                n_estimators=100, learning_rate=0.1, max_depth=6, random_state=42
            )
        elif self.model_type == 'xgboost':
            self.model = xgb.XGBClassifier(
                n_estimators=100, learning_rate=0.1, max_depth=6, random_state=42
            )
        elif self.model_type == 'lightgbm':
            self.model = lgb.LGBMClassifier(
                n_estimators=100, learning_rate=0.1, max_depth=6, random_state=42
            )
        else:  # Default to logistic regression
            self.model = LogisticRegression(random_state=42, max_iter=1000)

        # Train model
        self.model.fit(X_train, y_train)

        # Make predictions
        y_pred = self.model.predict(X_test)
        y_pred_proba = self.model.predict_proba(X_test)[:, 1]

        # Calculate metrics
        metrics = {
            'accuracy': accuracy_score(y_test, y_pred),
            'precision': precision_score(y_test, y_pred),
            'recall': recall_score(y_test, y_pred),
            'f1': f1_score(y_test, y_pred),
            'roc_auc': roc_auc_score(y_test, y_pred_proba)
        }

        # Feature importance
        if hasattr(self.model, 'feature_importances_'):
            self.feature_importance_ = pd.DataFrame({
                'feature': self.feature_names_,
                'importance': self.model.feature_importances_
            }).sort_values('importance', ascending=False)

        self.logger.info(f"Model trained. Accuracy: {metrics['accuracy']:.3f}, AUC: {metrics['roc_auc']:.3f}")

        return metrics

    def hyperparameter_tuning(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Perform hyperparameter tuning"""

        X, y = self.prepare_features(df, is_training=True)

        # Filter out samples without target
        mask = pd.notna(y)
        X, y = X[mask], y[mask]

        if self.model_type == 'xgboost':
            param_grid = {
                'n_estimators': [50, 100, 200],
                'learning_rate': [0.01, 0.1, 0.2],
                'max_depth': [3, 6, 9],
                'subsample': [0.8, 0.9, 1.0]
            }
            model = xgb.XGBClassifier(random_state=42)
        elif self.model_type == 'random_forest':
            param_grid = {
                'n_estimators': [50, 100, 200],
                'max_depth': [5, 10, 15],
                'min_samples_split': [2, 5, 10],
                'min_samples_leaf': [1, 2, 4]
            }
            model = RandomForestClassifier(random_state=42)
        else:
            self.logger.warning("Hyperparameter tuning not implemented for this model type")
            return {}

        # Grid search
        grid_search = GridSearchCV(
            model, param_grid, cv=5, scoring='roc_auc', n_jobs=-1, verbose=1
        )

        grid_search.fit(X, y)

        self.model = grid_search.best_estimator_

        return {
            'best_params': grid_search.best_params_,
            'best_score': grid_search.best_score_
        }

    def predict(self, df: pd.DataFrame) -> np.ndarray:
        """Make predictions on new data"""

        if self.model is None:
            raise ValueError("Model not trained yet")

        X, _ = self.prepare_features(df, is_training=False)
        return self.model.predict_proba(X)[:, 1]  # Return probability of positive class

    def save_model(self, filepath: str):
        """Save the trained model"""

        model_data = {
            'model': self.model,
            'scaler': self.scaler,
            'label_encoders': self.label_encoders,
            'feature_names': self.feature_names_,
            'feature_importance': self.feature_importance_,
            'model_type': self.model_type
        }

        joblib.dump(model_data, filepath)
        self.logger.info(f"Model saved to {filepath}")

    def load_model(self, filepath: str):
        """Load a trained model"""

        model_data = joblib.load(filepath)

        self.model = model_data['model']
        self.scaler = model_data['scaler']
        self.label_encoders = model_data['label_encoders']
        self.feature_names_ = model_data['feature_names']
        self.feature_importance_ = model_data.get('feature_importance')
        self.model_type = model_data['model_type']

        self.logger.info(f"Model loaded from {filepath}")
```

### **4. Real-time Scoring Service**

```python
# api/scoring_service.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Dict, List, Optional
import pandas as pd
import numpy as np
import asyncio
import redis
import json
from datetime import datetime, timedelta
import logging

app = FastAPI(title="Lead Scoring API", version="1.0.0")

# Redis for caching
redis_client = redis.Redis(host='localhost', port=6379, db=0, decode_responses=True)

class LeadScoreRequest(BaseModel):
    lead_id: str
    contact_id: str
    company_domain: str
    update_type: str = "real_time"  # "batch" or "real_time"

class LeadScoreResponse(BaseModel):
    lead_id: str
    score: float
    score_breakdown: Dict[str, float]
    confidence: float
    risk_factors: List[str]
    recommendations: List[str]
    timestamp: datetime

class RealTimeScoringService:
    def __init__(self):
        self.global_model = None
        self.company_models = {}
        self.data_pipeline = DataPipeline()
        self.feature_engineer = FeatureEngineer()
        self.load_models()

    def load_models(self):
        """Load all trained models"""
        try:
            # Load global model
            self.global_model = LeadScoringModel()
            self.global_model.load_model('models/global_lead_scoring_model.joblib')

            # Load company-specific models
            # In practice, you'd load these from a model registry
            logging.info("Models loaded successfully")
        except Exception as e:
            logging.error(f"Error loading models: {e}")

    async def get_lead_features(self, lead_id: str) -> pd.DataFrame:
        """Get features for a specific lead"""

        # Check cache first
        cache_key = f"lead_features:{lead_id}"
        cached_features = redis_client.get(cache_key)

        if cached_features:
            return pd.read_json(cached_features)

        # Extract from database
        lead_data = self.data_pipeline.extract_lead_data(days_back=1)
        lead_data = lead_data[lead_data['lead_id'] == lead_id]

        if lead_data.empty:
            raise HTTPException(status_code=404, detail="Lead not found")

        # Engineer features
        features = self.feature_engineer.create_lead_features(lead_data)

        # Cache for 5 minutes
        redis_client.setex(cache_key, 300, features.to_json())

        return features

    async def calculate_score_breakdown(self, features: pd.DataFrame, score: float) -> Dict[str, float]:
        """Calculate detailed score breakdown"""

        if self.global_model.feature_importance_ is None:
            return {"overall_score": score}

        # Get feature contributions (simplified)
        feature_contributions = {}

        for idx, feature in enumerate(self.global_model.feature_names_):
            if feature in features.columns:
                importance = self.global_model.feature_importance_.iloc[idx]['importance']
                value = features[feature].iloc[0] if not features.empty else 0
                contribution = importance * value * 100  # Convert to percentage
                feature_contributions[feature] = round(contribution, 2)

        return feature_contributions

    async def generate_recommendations(self, features: pd.DataFrame, score: float) -> List[str]:
        """Generate actionable recommendations"""

        recommendations = []

        if features.empty:
            return recommendations

        # Low engagement recommendations
        if features['engagement_quality'].iloc[0] < 5:
            recommendations.append("Increase engagement with targeted content")

        # Low BANT scores
        if features['budget_score'].iloc[0] < 50:
            recommendations.append("Qualify budget requirements")

        if features['authority_score'].iloc[0] < 50:
            recommendations.append("Identify decision makers")

        if features['need_score'].iloc[0] < 50:
            recommendations.append("Deepen pain point discovery")

        if features['timeline_score'].iloc[0] < 50:
            recommendations.append("Clarify purchase timeline")

        # High-value opportunities
        if score > 80:
            recommendations.append("High-priority lead - assign to senior sales rep")

        # Timing recommendations
        if features['recency_score'].iloc[0] < 0.5:
            recommendations.append("Re-engage soon - interest may be declining")

        return recommendations

    async def identify_risk_factors(self, features: pd.DataFrame) -> List[str]:
        """Identify potential risk factors"""

        risk_factors = []

        if features.empty:
            return risk_factors

        # Company size risks
        if features['company_size_score'].iloc[0] < 2:
            risk_factors.append("Very small company - budget constraints likely")

        # Industry risks
        if features['industry_relevance'].iloc[0] == 0:
            risk_factors.append("Outside target industry")

        # Engagement risks
        if features['objections_count'].iloc[0] > 3:
            risk_factors.append("Multiple objections raised")

        # Timing risks
        if features['days_since_last_activity'].iloc[0] > 14:
            risk_factors.append("No recent activity - lead may be cooling")

        # Authority risks
        if features['is_decision_maker'].iloc[0] == 0:
            risk_factors.append("May not be the decision maker")

        return risk_factors

@app.post("/score_lead", response_model=LeadScoreResponse)
async def score_lead(request: LeadScoreRequest):
    """Score a lead in real-time"""

    try:
        scoring_service = RealTimeScoringService()

        # Get lead features
        features = await scoring_service.get_lead_features(request.lead_id)

        # Calculate score
        score = scoring_service.global_model.predict(features)[0] * 100  # Convert to 0-100

        # Generate insights
        score_breakdown = await scoring_service.calculate_score_breakdown(features, score)
        recommendations = await scoring_service.generate_recommendations(features, score)
        risk_factors = await scoring_service.identify_risk_factors(features)

        # Calculate confidence (simplified)
        confidence = min(100, score + np.random.normal(0, 5))  # Add some uncertainty

        return LeadScoreResponse(
            lead_id=request.lead_id,
            score=round(score, 2),
            score_breakdown=score_breakdown,
            confidence=round(max(0, confidence), 2),
            risk_factors=risk_factors,
            recommendations=recommendations,
            timestamp=datetime.now()
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/model_info")
async def get_model_info():
    """Get information about the current models"""

    return {
        "global_model": {
            "type": "xgboost",
            "features_count": len(RealTimeScoringService().global_model.feature_names_) if RealTimeScoringService().global_model else 0,
            "last_trained": "2025-01-01",  # You'd track this
            "accuracy": 0.85  # From training metrics
        },
        "company_models_count": len(RealTimeScoringService().company_models),
        "api_version": "1.0.0"
    }

# Run with: uvicorn api.scoring_service:app --reload
```

### **5. Model Monitoring & Retraining**

```python
# monitoring/model_monitor.py
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import logging
from typing import Dict, List, Tuple
import matplotlib.pyplot as plt
import seaborn as sns
from evidently import ColumnMapping
from evidently.report import Report
from evidently.metric_suite import MetricSuite
from evidently.metrics import DatasetDriftMetric, DatasetMissingValuesMetric
import mlflow

class ModelMonitor:
    def __init__(self):
        self.data_pipeline = DataPipeline()
        self.logger = logging.getLogger(__name__)

    def detect_data_drift(self, reference_data: pd.DataFrame, current_data: pd.DataFrame) -> Dict:
        """Detect data drift between reference and current data"""

        # Define column mapping
        column_mapping = ColumnMapping()
        column_mapping.numerical_features = [
            'company_size_score', 'employee_count', 'activity_density',
            'budget_score', 'authority_score', 'need_score', 'timeline_score'
        ]

        # Create drift report
        report = Report(metrics=[
            DatasetDriftMetric(),
            DatasetMissingValuesMetric()
        ])

        report.run(
            reference_data=reference_data,
            current_data=current_data,
            column_mapping=column_mapping
        )

        # Extract results
        drift_results = report.as_dict()

        return {
            'drift_detected': drift_results['metrics'][0]['result']['dataset_drift'],
            'drift_score': drift_results['metrics'][0]['result']['drift_score'],
            'drifted_features': [
                feat['column_name'] for feat in drift_results['metrics'][0]['result']['drift_by_columns']
                if feat['drift_detected']
            ]
        }

    def monitor_prediction_quality(self, days_back: int = 30) -> Dict:
        """Monitor prediction quality over time"""

        # Get recent predictions and actual outcomes
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days_back)

        # In practice, you'd have a predictions table
        query = """
        SELECT
            l.id,
            p.predicted_score,
            p.prediction_timestamp,
            CASE
                WHEN l.stage = 'closed_won' THEN 1
                WHEN l.stage = 'closed_lost' THEN 0
                ELSE NULL
            END as actual_outcome,
            l.updated_at
        FROM leads l
        JOIN predictions p ON l.id = p.lead_id
        WHERE p.prediction_timestamp >= %s
        AND l.updated_at >= %s
        AND l.stage IN ('closed_won', 'closed_lost')
        """

        results = pd.read_sql(query, self.data_pipeline.engine, params=(start_date, end_date))

        if results.empty:
            return {"error": "No completed predictions found"}

        # Calculate metrics
        from sklearn.metrics import accuracy_score, roc_auc_score, mean_squared_error

        # Binary classification metrics
        y_true = results['actual_outcome']
        y_pred_binary = (results['predicted_score'] > 0.5).astype(int)
        y_pred_proba = results['predicted_score']

        metrics = {
            'accuracy': accuracy_score(y_true, y_pred_binary),
            'auc_roc': roc_auc_score(y_true, y_pred_proba),
            'mse': mean_squared_error(y_true, y_pred_proba),
            'total_predictions': len(results),
            'conversion_rate': y_true.mean()
        }

        # Detect degradation
        baseline_accuracy = 0.85  # Your baseline from training
        accuracy_degradation = baseline_accuracy - metrics['accuracy']

        metrics['needs_retraining'] = accuracy_degradation > 0.05  # 5% degradation threshold
        metrics['accuracy_degradation'] = accuracy_degradation

        return metrics

    def check_feature_importance_stability(self, current_model: LeadScoringModel, days_back: int = 30) -> Dict:
        """Check if feature importance has changed significantly"""

        # Get recent data
        recent_data = self.data_pipeline.extract_lead_data(days_back=days_back)

        # Train a temporary model on recent data
        temp_model = LeadScoringModel(model_type=current_model.model_type)
        temp_model.train(recent_data)

        if current_model.feature_importance_ is None or temp_model.feature_importance_ is None:
            return {"error": "Feature importance not available"}

        # Compare feature importance
        current_importance = current_model.feature_importance_.set_index('feature')['importance']
        recent_importance = temp_model.feature_importance_.set_index('feature')['importance']

        # Calculate correlation between importance vectors
        correlation = current_importance.corrwith(recent_importance)

        # Identify features with significant changes
        importance_diff = (recent_importance - current_importance).abs()
        changed_features = importance_diff[importance_diff > 0.1].index.tolist()

        return {
            'importance_correlation': correlation.iloc[0] if not correlation.empty else 0,
            'stability_score': correlation.iloc[0] if not correlation.empty else 0,
            'changed_features': changed_features,
            'needs_retraining': len(changed_features) > 5 or (correlation.iloc[0] if not correlation.empty else 0) < 0.8
        }

    def generate_monitoring_report(self) -> Dict:
        """Generate comprehensive monitoring report"""

        # Get reference data (from model training period)
        reference_data = self.data_pipeline.extract_lead_data(days_back=90)
        current_data = self.data_pipeline.extract_lead_data(days_back=7)

        report = {
            'timestamp': datetime.now(),
            'monitoring_period': '7 days',
            'data_volume': len(current_data)
        }

        try:
            # Data drift analysis
            drift_results = self.detect_data_drift(reference_data, current_data)
            report['data_drift'] = drift_results

            # Prediction quality
            quality_metrics = self.monitor_prediction_quality(days_back=30)
            report['prediction_quality'] = quality_metrics

            # Overall health score
            health_factors = []

            if not drift_results.get('drift_detected', False):
                health_factors.append(25)  # No drift = good

            if quality_metrics.get('accuracy', 0) > 0.8:
                health_factors.append(25)  # Good accuracy = good

            if len(drift_results.get('drifted_features', [])) < 3:
                health_factors.append(25)  # Few drifted features = good

            if not quality_metrics.get('needs_retraining', True):
                health_factors.append(25)  # No retraining needed = good

            report['health_score'] = sum(health_factors)
            report['recommendations'] = self.generate_monitoring_recommendations(report)

        except Exception as e:
            self.logger.error(f"Error in monitoring: {e}")
            report['error'] = str(e)

        return report

    def generate_monitoring_recommendations(self, report: Dict) -> List[str]:
        """Generate recommendations based on monitoring results"""

        recommendations = []

        # Data drift recommendations
        if report.get('data_drift', {}).get('drift_detected', False):
            recommendations.append("Data drift detected - consider retraining models")

            drifted_features = report['data_drift'].get('drifted_features', [])
            if drifted_features:
                recommendations.append(f"Focus on features: {', '.join(drifted_features[:3])}")

        # Accuracy recommendations
        quality = report.get('prediction_quality', {})
        if quality.get('needs_retraining', False):
            recommendations.append("Model accuracy degraded - schedule retraining")

        if quality.get('accuracy', 1) < 0.75:
            recommendations.append("Low accuracy detected - urgent model update needed")

        # Health score recommendations
        health_score = report.get('health_score', 100)
        if health_score < 50:
            recommendations.append("Overall model health is poor - comprehensive review needed")
        elif health_score < 75:
            recommendations.append("Model health is declining - monitor closely")

        if not recommendations:
            recommendations.append("Model performance is stable - continue monitoring")

        return recommendations

# Automated monitoring script
def run_daily_monitoring():
    """Run daily monitoring and alert if issues found"""

    monitor = ModelMonitor()
    report = monitor.generate_monitoring_report()

    # Log results
    logging.info(f"Model monitoring report: Health score {report.get('health_score', 0)}")

    # Send alerts if needed
    if report.get('health_score', 100) < 75:
        # In practice, you'd send alerts via email/Slack/etc
        logging.warning(f"Model health degraded: {report.get('recommendations', [])}")

    # Save report to MLflow
    with mlflow.start_run():
        mlflow.log_dict(report, "monitoring_report.json")
        mlflow.log_metric("health_score", report.get('health_score', 0))

    return report

if __name__ == "__main__":
    run_daily_monitoring()
```

---

## 🚀 Learning Path & Next Steps

### **Beginner Level (Week 1-2)**
1. **Setup Environment**: Install Python, libraries, Jupyter
2. **Learn Pandas**: Data manipulation basics
3. **Simple Model**: Train first scikit-learn model
4. **Basic Pipeline**: Data → Features → Model → Prediction

### **Intermediate Level (Week 3-6)**
1. **Feature Engineering**: Create meaningful features from raw data
2. **Model Comparison**: Try different algorithms (RF, XGBoost, etc.)
3. **Hyperparameter Tuning**: Optimize model performance
4. **Model Evaluation**: Proper validation and metrics

### **Advanced Level (Week 7-12)**
1. **Production Pipeline**: FastAPI, Redis, monitoring
2. **MLOps**: MLflow, model versioning, automated retraining
3. **Real-time Scoring**: Live API integration
4. **Company-Specific Models**: Multi-tenant architecture

### **Resources for Learning**
```python
learning_resources = {
    "books": [
        "Hands-On Machine Learning by Aurélien Géron",
        "Python Machine Learning by Sebastian Raschka",
        "Building Machine Learning Pipelines by Hannes Hapke"
    ],
    "online_courses": [
        "Andrew Ng's Machine Learning Course (Coursera)",
        "Fast.ai Practical Deep Learning",
        "Kaggle Learn (Free ML courses)"
    ],
    "practical_projects": [
        "Kaggle competitions (start with tabular data)",
        "Build end-to-end ML project",
        "Deploy model with FastAPI"
    ]
}
```

---

## 🛠️ Implementation Checklist

### **Phase 1: Foundation (Week 1-4)**
- [ ] Set up Python environment
- [ ] Connect to database and extract data
- [ ] Implement basic feature engineering
- [ ] Train first model (start simple)
- [ ] Create prediction API
- [ ] Basic testing and validation

### **Phase 2: Production Ready (Week 5-8)**
- [ ] Implement comprehensive feature engineering
- [ ] Add multiple model types
- [ ] Build real-time scoring API
- [ ] Add caching (Redis)
- [ ] Implement basic monitoring
- [ ] Error handling and logging

### **Phase 3: Advanced Features (Week 9-12)**
- [ ] Company-specific models
- [ ] Automated retraining pipeline
- [ ] Advanced monitoring (drift detection)
- [ ] MLOps integration (MLflow)
- [ ] Performance optimization
- [ ] Production deployment

---

This technical implementation guide provides everything you need to build a production-ready ML system for lead scoring. Start with the basics and gradually add complexity as you learn! 🚀