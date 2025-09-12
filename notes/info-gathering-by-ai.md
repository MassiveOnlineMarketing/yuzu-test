## 🔄 Handoff Data Structure

### Qualifying → Sales Handoff
```json
{
  "handoff_type": "qualification_to_sales",
  "timestamp": "2025-09-09T14:30:00Z",
  "conversation_id": "conv_12345",
  
  "bant_assessment": {
    "budget": {
      "score": "qualified",
      "range": "€2000-5000",
      "decision_process": "Manager approval needed",
      "confidence": "high"
    },
    "authority": {
      "score": "qualified", 
      "decision_maker": "Marketing Director",
      "influencers": ["CEO", "Finance Manager"],
      "decision_timeline": "2-3 weeks"
    },
    "need": {
      "score": "qualified",
      "primary_pain": "lead generation inefficiency",
      "secondary_pains": ["manual follow-up", "missed opportunities"],
      "impact_level": "high",
      "current_solution": "manual process"
    },
    "timing": {
      "score": "qualified",
      "urgency": "Q4 2025",
      "driver": "budget year-end",
      "consequences": "miss targets"
    }
  },
  
  "prospect_profile": {
    "company": "TechStart BV",
    "industry": "SaaS",
    "size": "50 employees",
    "location": "Amsterdam",
    "contact_preference": "WhatsApp"
  },
  
  "conversation_context": {
    "key_phrases_used": ["efficiency", "scaling challenges", "manual process"],
    "concerns_mentioned": ["implementation time", "team training"],
    "enthusiasm_level": "high",
    "technical_level": "medium"
  },
  
  "recommended_approach": {
    "solution_focus": "automation and efficiency gains",
    "demo_type": "ROI-focused",
    "case_studies": ["similar SaaS company", "Amsterdam client"],
    "urgency_triggers": ["Q4 budget", "current pain level"]
  }
}
```

### Sales → Booking Handoff
```json
{
  "handoff_type": "sales_to_booking",
  "timestamp": "2025-09-09T15:45:00Z",
  "conversation_id": "conv_12345",
  
  "sales_outcome": {
    "interest_level": "high",
    "solution_presented": "Professional Package",
    "objections_handled": ["price concern", "implementation time"],
    "value_proposition_accepted": true,
    "decision_readiness": "ready_for_demo"
  },
  
  "appointment_requirements": {
    "type": "product_demo",
    "duration": "45 minutes",
    "urgency": "within_1_week",
    "attendees_needed": ["decision_maker", "technical_lead"],
    "focus_areas": ["ROI calculation", "implementation timeline"]
  },
  
  "prospect_preferences": {
    "preferred_times": ["Tuesday-Thursday", "10:00-16:00"],
    "timezone": "CET",
    "meeting_platform": "Zoom",
    "preparation_needed": "current process overview"
  },
  
  "context_for_demo": {
    "key_pain_points": ["lead response time", "manual follow-up"],
    "success_metrics": ["50% efficiency gain", "2x lead conversion"],
    "budget_confirmed": "€3500 range",
    "decision_timeline": "before Q4 budget freeze"
  }
}
```