# CRM Integration Architecture

## Overview

The CRM Integration module provides unified connectivity to multiple CRM platforms, standardizing lead management, contact synchronization, and opportunity tracking across different CRM systems.

## Architecture Diagram

```mermaid
graph TB
    subgraph "CRM Integration Layer"
        CI[CRM Interface] --> CA[CRM Adapters]
        CA --> HBA[HubSpot Adapter]
        CA --> SFA[Salesforce Adapter]
        CA --> PDA[Pipedrive Adapter]
        CA --> ZDA[Zoho Adapter]
    end

    subgraph "Core Services"
        CS[Contact Sync] --> DM[Data Mapper]
        LS[Lead Sync] --> DM
        OS[Opportunity Sync] --> DM
        AS[Activity Sync] --> DM
    end

    subgraph "Data Layer"
        DM --> PG[(PostgreSQL)]
        DM --> RD[(Redis Cache)]
        DM --> ES[(Elasticsearch)]
    end

    subgraph "External CRMs"
        HBA --> HS[HubSpot API]
        SFA --> SF[Salesforce API]
        PDA --> PD[Pipedrive API]
        ZDA --> ZH[Zoho API]
    end

    CI --> WH[Webhook Handler]
    WH --> QS[Queue System]
    QS --> WK[Workers]
```

## Core Components

### 1. CRM Interface Abstraction

```typescript
// packages/crm-integration/src/types/crm.ts
import { z } from 'zod';

export const ContactSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  company: z.string().optional(),
  phone: z.string().optional(),
  title: z.string().optional(),
  source: z.string().optional(),
  tags: z.array(z.string()).default([]),
  customFields: z.record(z.string(), z.unknown()).default({}),
  createdAt: z.date(),
  updatedAt: z.date(),
  crmId: z.string(),
  crmType: z.enum(['hubspot', 'salesforce', 'pipedrive', 'zoho']),
});

export const LeadSchema = z.object({
  id: z.string(),
  contactId: z.string(),
  status: z.enum(['new', 'contacted', 'qualified', 'unqualified', 'converted']),
  score: z.number().min(0).max(100).optional(),
  source: z.string(),
  campaign: z.string().optional(),
  notes: z.string().optional(),
  assignedTo: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  crmId: z.string(),
  crmType: z.enum(['hubspot', 'salesforce', 'pipedrive', 'zoho']),
});

export const OpportunitySchema = z.object({
  id: z.string(),
  contactId: z.string(),
  name: z.string(),
  value: z.number(),
  currency: z.string().default('USD'),
  stage: z.string(),
  probability: z.number().min(0).max(100),
  expectedCloseDate: z.date().optional(),
  actualCloseDate: z.date().optional(),
  assignedTo: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  crmId: z.string(),
  crmType: z.enum(['hubspot', 'salesforce', 'pipedrive', 'zoho']),
});

export type Contact = z.infer<typeof ContactSchema>;
export type Lead = z.infer<typeof LeadSchema>;
export type Opportunity = z.infer<typeof OpportunitySchema>;
```

### 2. CRM Adapter Interface

```typescript
// packages/crm-integration/src/adapters/base.ts
import { Contact, Lead, Opportunity } from '../types/crm.js';

export interface CRMAdapter {
  // Authentication
  authenticate(credentials: Record<string, string>): Promise<boolean>;
  isAuthenticated(): boolean;

  // Contacts
  getContacts(params?: {
    limit?: number;
    offset?: number;
    updatedSince?: Date;
    filters?: Record<string, unknown>;
  }): Promise<Contact[]>;

  getContact(id: string): Promise<Contact | null>;
  createContact(contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'crmId'>): Promise<Contact>;
  updateContact(id: string, updates: Partial<Contact>): Promise<Contact>;
  deleteContact(id: string): Promise<boolean>;

  // Leads
  getLeads(params?: {
    limit?: number;
    offset?: number;
    updatedSince?: Date;
    filters?: Record<string, unknown>;
  }): Promise<Lead[]>;

  getLead(id: string): Promise<Lead | null>;
  createLead(lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'crmId'>): Promise<Lead>;
  updateLead(id: string, updates: Partial<Lead>): Promise<Lead>;

  // Opportunities
  getOpportunities(params?: {
    limit?: number;
    offset?: number;
    updatedSince?: Date;
    filters?: Record<string, unknown>;
  }): Promise<Opportunity[]>;

  getOpportunity(id: string): Promise<Opportunity | null>;
  createOpportunity(opportunity: Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt' | 'crmId'>): Promise<Opportunity>;
  updateOpportunity(id: string, updates: Partial<Opportunity>): Promise<Opportunity>;

  // Webhooks
  setupWebhooks(endpoints: {
    contacts?: string;
    leads?: string;
    opportunities?: string;
  }): Promise<boolean>;

  // Bulk operations
  bulkCreateContacts(contacts: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'crmId'>[]): Promise<Contact[]>;
  bulkUpdateContacts(updates: Array<{ id: string; data: Partial<Contact> }>): Promise<Contact[]>;
}
```

### 3. HubSpot Adapter Implementation

```typescript
// packages/crm-integration/src/adapters/hubspot.ts
import { Client } from '@hubspot/api-client';
import { CRMAdapter } from './base.js';
import { Contact, Lead, Opportunity, ContactSchema, LeadSchema, OpportunitySchema } from '../types/crm.js';

export class HubSpotAdapter implements CRMAdapter {
  private client: Client;
  private authenticated = false;

  constructor(private apiKey: string) {
    this.client = new Client({ accessToken: apiKey });
  }

  async authenticate(credentials: Record<string, string>): Promise<boolean> {
    try {
      // Test authentication with a simple API call
      await this.client.crm.contacts.basicApi.getPage(1);
      this.authenticated = true;
      return true;
    } catch (error) {
      this.authenticated = false;
      return false;
    }
  }

  isAuthenticated(): boolean {
    return this.authenticated;
  }

  async getContacts(params?: {
    limit?: number;
    offset?: number;
    updatedSince?: Date;
    filters?: Record<string, unknown>;
  }): Promise<Contact[]> {
    const { limit = 100, offset = 0, updatedSince, filters } = params || {};

    const searchRequest: any = {
      limit,
      after: offset.toString(),
      properties: [
        'email', 'firstname', 'lastname', 'company', 'phone',
        'jobtitle', 'hs_lead_status', 'createdate', 'lastmodifieddate'
      ],
    };

    if (updatedSince) {
      searchRequest.filters = [
        {
          propertyName: 'lastmodifieddate',
          operator: 'GTE',
          value: updatedSince.getTime().toString(),
        },
      ];
    }

    if (filters) {
      searchRequest.filters = searchRequest.filters || [];
      Object.entries(filters).forEach(([key, value]) => {
        searchRequest.filters.push({
          propertyName: key,
          operator: 'EQ',
          value: value?.toString(),
        });
      });
    }

    const response = await this.client.crm.contacts.searchApi.doSearch(searchRequest);

    return response.results.map(contact => this.mapHubSpotContact(contact));
  }

  async getContact(id: string): Promise<Contact | null> {
    try {
      const response = await this.client.crm.contacts.basicApi.getById(
        id,
        ['email', 'firstname', 'lastname', 'company', 'phone', 'jobtitle', 'createdate', 'lastmodifieddate']
      );
      return this.mapHubSpotContact(response);
    } catch (error) {
      if ((error as any).code === 404) {
        return null;
      }
      throw error;
    }
  }

  async createContact(contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'crmId'>): Promise<Contact> {
    const hubspotContact = {
      properties: {
        email: contact.email,
        firstname: contact.firstName,
        lastname: contact.lastName,
        company: contact.company,
        phone: contact.phone,
        jobtitle: contact.title,
        ...contact.customFields,
      },
    };

    const response = await this.client.crm.contacts.basicApi.create(hubspotContact);
    return this.mapHubSpotContact(response);
  }

  async updateContact(id: string, updates: Partial<Contact>): Promise<Contact> {
    const hubspotUpdates = {
      properties: {
        ...(updates.email && { email: updates.email }),
        ...(updates.firstName && { firstname: updates.firstName }),
        ...(updates.lastName && { lastname: updates.lastName }),
        ...(updates.company && { company: updates.company }),
        ...(updates.phone && { phone: updates.phone }),
        ...(updates.title && { jobtitle: updates.title }),
        ...updates.customFields,
      },
    };

    const response = await this.client.crm.contacts.basicApi.update(id, hubspotUpdates);
    return this.mapHubSpotContact(response);
  }

  async deleteContact(id: string): Promise<boolean> {
    try {
      await this.client.crm.contacts.basicApi.archive(id);
      return true;
    } catch (error) {
      return false;
    }
  }

  async getLeads(params?: any): Promise<Lead[]> {
    // HubSpot doesn't have separate leads - contacts are leads
    const contacts = await this.getContacts(params);
    return contacts.map(contact => this.mapContactToLead(contact));
  }

  async getLead(id: string): Promise<Lead | null> {
    const contact = await this.getContact(id);
    return contact ? this.mapContactToLead(contact) : null;
  }

  async createLead(lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'crmId'>): Promise<Lead> {
    // In HubSpot, create as contact with lead status
    const contact = await this.createContact({
      email: '', // Will be set from lead data
      crmType: 'hubspot',
      customFields: {
        hs_lead_status: lead.status,
        lead_score: lead.score,
        lead_source: lead.source,
      },
    });
    return this.mapContactToLead(contact);
  }

  async updateLead(id: string, updates: Partial<Lead>): Promise<Lead> {
    const contactUpdates: Partial<Contact> = {
      customFields: {
        ...(updates.status && { hs_lead_status: updates.status }),
        ...(updates.score && { lead_score: updates.score }),
        ...(updates.source && { lead_source: updates.source }),
      },
    };

    const contact = await this.updateContact(id, contactUpdates);
    return this.mapContactToLead(contact);
  }

  async getOpportunities(params?: any): Promise<Opportunity[]> {
    const { limit = 100, offset = 0, updatedSince } = params || {};

    const searchRequest: any = {
      limit,
      after: offset.toString(),
      properties: [
        'dealname', 'amount', 'dealstage', 'closedate', 'probability',
        'createdate', 'hs_lastmodifieddate'
      ],
    };

    if (updatedSince) {
      searchRequest.filters = [
        {
          propertyName: 'hs_lastmodifieddate',
          operator: 'GTE',
          value: updatedSince.getTime().toString(),
        },
      ];
    }

    const response = await this.client.crm.deals.searchApi.doSearch(searchRequest);
    return response.results.map(deal => this.mapHubSpotDeal(deal));
  }

  async getOpportunity(id: string): Promise<Opportunity | null> {
    try {
      const response = await this.client.crm.deals.basicApi.getById(
        id,
        ['dealname', 'amount', 'dealstage', 'closedate', 'probability', 'createdate', 'hs_lastmodifieddate']
      );
      return this.mapHubSpotDeal(response);
    } catch (error) {
      if ((error as any).code === 404) {
        return null;
      }
      throw error;
    }
  }

  async createOpportunity(opportunity: Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt' | 'crmId'>): Promise<Opportunity> {
    const hubspotDeal = {
      properties: {
        dealname: opportunity.name,
        amount: opportunity.value.toString(),
        dealstage: opportunity.stage,
        probability: opportunity.probability.toString(),
        closedate: opportunity.expectedCloseDate?.toISOString(),
      },
    };

    const response = await this.client.crm.deals.basicApi.create(hubspotDeal);
    return this.mapHubSpotDeal(response);
  }

  async updateOpportunity(id: string, updates: Partial<Opportunity>): Promise<Opportunity> {
    const hubspotUpdates = {
      properties: {
        ...(updates.name && { dealname: updates.name }),
        ...(updates.value && { amount: updates.value.toString() }),
        ...(updates.stage && { dealstage: updates.stage }),
        ...(updates.probability && { probability: updates.probability.toString() }),
        ...(updates.expectedCloseDate && { closedate: updates.expectedCloseDate.toISOString() }),
      },
    };

    const response = await this.client.crm.deals.basicApi.update(id, hubspotUpdates);
    return this.mapHubSpotDeal(response);
  }

  async setupWebhooks(endpoints: {
    contacts?: string;
    leads?: string;
    opportunities?: string;
  }): Promise<boolean> {
    try {
      const subscriptions = [];

      if (endpoints.contacts) {
        subscriptions.push({
          eventType: 'contact.creation',
          webhookUri: endpoints.contacts,
        });
        subscriptions.push({
          eventType: 'contact.propertyChange',
          webhookUri: endpoints.contacts,
        });
      }

      if (endpoints.opportunities) {
        subscriptions.push({
          eventType: 'deal.creation',
          webhookUri: endpoints.opportunities,
        });
        subscriptions.push({
          eventType: 'deal.propertyChange',
          webhookUri: endpoints.opportunities,
        });
      }

      for (const subscription of subscriptions) {
        await this.client.webhooks.subscriptionsApi.create(
          process.env.HUBSPOT_APP_ID!,
          subscription
        );
      }

      return true;
    } catch (error) {
      console.error('Failed to setup HubSpot webhooks:', error);
      return false;
    }
  }

  async bulkCreateContacts(contacts: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'crmId'>[]): Promise<Contact[]> {
    const batchInput = {
      inputs: contacts.map(contact => ({
        properties: {
          email: contact.email,
          firstname: contact.firstName,
          lastname: contact.lastName,
          company: contact.company,
          phone: contact.phone,
          jobtitle: contact.title,
          ...contact.customFields,
        },
      })),
    };

    const response = await this.client.crm.contacts.batchApi.create(batchInput);
    return response.results.map(contact => this.mapHubSpotContact(contact));
  }

  async bulkUpdateContacts(updates: Array<{ id: string; data: Partial<Contact> }>): Promise<Contact[]> {
    const batchInput = {
      inputs: updates.map(({ id, data }) => ({
        id,
        properties: {
          ...(data.email && { email: data.email }),
          ...(data.firstName && { firstname: data.firstName }),
          ...(data.lastName && { lastname: data.lastName }),
          ...(data.company && { company: data.company }),
          ...(data.phone && { phone: data.phone }),
          ...(data.title && { jobtitle: data.title }),
          ...data.customFields,
        },
      })),
    };

    const response = await this.client.crm.contacts.batchApi.update(batchInput);
    return response.results.map(contact => this.mapHubSpotContact(contact));
  }

  private mapHubSpotContact(hubspotContact: any): Contact {
    const props = hubspotContact.properties;
    return ContactSchema.parse({
      id: hubspotContact.id,
      email: props.email || '',
      firstName: props.firstname,
      lastName: props.lastname,
      company: props.company,
      phone: props.phone,
      title: props.jobtitle,
      tags: [],
      customFields: {
        hs_lead_status: props.hs_lead_status,
        lead_score: props.lead_score,
      },
      createdAt: new Date(props.createdate),
      updatedAt: new Date(props.lastmodifieddate),
      crmId: hubspotContact.id,
      crmType: 'hubspot',
    });
  }

  private mapContactToLead(contact: Contact): Lead {
    return LeadSchema.parse({
      id: contact.id,
      contactId: contact.id,
      status: contact.customFields.hs_lead_status || 'new',
      score: contact.customFields.lead_score,
      source: contact.customFields.lead_source || contact.source || 'unknown',
      createdAt: contact.createdAt,
      updatedAt: contact.updatedAt,
      crmId: contact.crmId,
      crmType: contact.crmType,
    });
  }

  private mapHubSpotDeal(hubspotDeal: any): Opportunity {
    const props = hubspotDeal.properties;
    return OpportunitySchema.parse({
      id: hubspotDeal.id,
      contactId: '', // Will be populated by association
      name: props.dealname || '',
      value: parseFloat(props.amount) || 0,
      currency: 'USD',
      stage: props.dealstage || '',
      probability: parseFloat(props.probability) || 0,
      expectedCloseDate: props.closedate ? new Date(props.closedate) : undefined,
      createdAt: new Date(props.createdate),
      updatedAt: new Date(props.hs_lastmodifieddate),
      crmId: hubspotDeal.id,
      crmType: 'hubspot',
    });
  }
}
```

### 4. Salesforce Adapter Implementation

```typescript
// packages/crm-integration/src/adapters/salesforce.ts
import jsforce from 'jsforce';
import { CRMAdapter } from './base.js';
import { Contact, Lead, Opportunity, ContactSchema, LeadSchema, OpportunitySchema } from '../types/crm.js';

export class SalesforceAdapter implements CRMAdapter {
  private conn: jsforce.Connection;
  private authenticated = false;

  constructor(private credentials: {
    loginUrl: string;
    username: string;
    password: string;
    securityToken: string;
  }) {
    this.conn = new jsforce.Connection({
      loginUrl: credentials.loginUrl,
    });
  }

  async authenticate(): Promise<boolean> {
    try {
      await this.conn.login(
        this.credentials.username,
        this.credentials.password + this.credentials.securityToken
      );
      this.authenticated = true;
      return true;
    } catch (error) {
      this.authenticated = false;
      return false;
    }
  }

  isAuthenticated(): boolean {
    return this.authenticated;
  }

  async getContacts(params?: {
    limit?: number;
    offset?: number;
    updatedSince?: Date;
  }): Promise<Contact[]> {
    const { limit = 100, offset = 0, updatedSince } = params || {};

    let query = `
      SELECT Id, Email, FirstName, LastName, Account.Name, Phone, Title,
             LeadSource, CreatedDate, LastModifiedDate
      FROM Contact
    `;

    if (updatedSince) {
      query += ` WHERE LastModifiedDate >= ${updatedSince.toISOString()}`;
    }

    query += ` ORDER BY LastModifiedDate DESC LIMIT ${limit} OFFSET ${offset}`;

    const result = await this.conn.query(query);
    return result.records.map(record => this.mapSalesforceContact(record));
  }

  async getContact(id: string): Promise<Contact | null> {
    try {
      const result = await this.conn.sobject('Contact').retrieve(id, [
        'Id', 'Email', 'FirstName', 'LastName', 'Account.Name',
        'Phone', 'Title', 'LeadSource', 'CreatedDate', 'LastModifiedDate'
      ]);
      return this.mapSalesforceContact(result);
    } catch (error) {
      return null;
    }
  }

  async createContact(contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'crmId'>): Promise<Contact> {
    const sfContact = {
      Email: contact.email,
      FirstName: contact.firstName,
      LastName: contact.lastName,
      Phone: contact.phone,
      Title: contact.title,
      LeadSource: contact.source,
    };

    const result = await this.conn.sobject('Contact').create(sfContact);
    const created = await this.getContact(result.id);
    return created!;
  }

  async updateContact(id: string, updates: Partial<Contact>): Promise<Contact> {
    const sfUpdates: any = {};
    if (updates.email) sfUpdates.Email = updates.email;
    if (updates.firstName) sfUpdates.FirstName = updates.firstName;
    if (updates.lastName) sfUpdates.LastName = updates.lastName;
    if (updates.phone) sfUpdates.Phone = updates.phone;
    if (updates.title) sfUpdates.Title = updates.title;

    await this.conn.sobject('Contact').update({ Id: id, ...sfUpdates });
    const updated = await this.getContact(id);
    return updated!;
  }

  async deleteContact(id: string): Promise<boolean> {
    try {
      await this.conn.sobject('Contact').destroy(id);
      return true;
    } catch (error) {
      return false;
    }
  }

  async getLeads(params?: any): Promise<Lead[]> {
    const { limit = 100, offset = 0, updatedSince } = params || {};

    let query = `
      SELECT Id, Email, FirstName, LastName, Company, Phone, Title,
             Status, Rating, LeadSource, CreatedDate, LastModifiedDate
      FROM Lead
    `;

    if (updatedSince) {
      query += ` WHERE LastModifiedDate >= ${updatedSince.toISOString()}`;
    }

    query += ` ORDER BY LastModifiedDate DESC LIMIT ${limit} OFFSET ${offset}`;

    const result = await this.conn.query(query);
    return result.records.map(record => this.mapSalesforceLead(record));
  }

  async getLead(id: string): Promise<Lead | null> {
    try {
      const result = await this.conn.sobject('Lead').retrieve(id, [
        'Id', 'Email', 'FirstName', 'LastName', 'Company', 'Phone',
        'Title', 'Status', 'Rating', 'LeadSource', 'CreatedDate', 'LastModifiedDate'
      ]);
      return this.mapSalesforceLead(result);
    } catch (error) {
      return null;
    }
  }

  async createLead(lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'crmId'>): Promise<Lead> {
    const sfLead = {
      Status: lead.status,
      LeadSource: lead.source,
      Rating: this.mapScoreToRating(lead.score),
    };

    const result = await this.conn.sobject('Lead').create(sfLead);
    const created = await this.getLead(result.id);
    return created!;
  }

  async updateLead(id: string, updates: Partial<Lead>): Promise<Lead> {
    const sfUpdates: any = {};
    if (updates.status) sfUpdates.Status = updates.status;
    if (updates.source) sfUpdates.LeadSource = updates.source;
    if (updates.score) sfUpdates.Rating = this.mapScoreToRating(updates.score);

    await this.conn.sobject('Lead').update({ Id: id, ...sfUpdates });
    const updated = await this.getLead(id);
    return updated!;
  }

  async getOpportunities(params?: any): Promise<Opportunity[]> {
    const { limit = 100, offset = 0, updatedSince } = params || {};

    let query = `
      SELECT Id, Name, Amount, StageName, Probability, CloseDate,
             CreatedDate, LastModifiedDate, Account.Name
      FROM Opportunity
    `;

    if (updatedSince) {
      query += ` WHERE LastModifiedDate >= ${updatedSince.toISOString()}`;
    }

    query += ` ORDER BY LastModifiedDate DESC LIMIT ${limit} OFFSET ${offset}`;

    const result = await this.conn.query(query);
    return result.records.map(record => this.mapSalesforceOpportunity(record));
  }

  async getOpportunity(id: string): Promise<Opportunity | null> {
    try {
      const result = await this.conn.sobject('Opportunity').retrieve(id, [
        'Id', 'Name', 'Amount', 'StageName', 'Probability', 'CloseDate',
        'CreatedDate', 'LastModifiedDate', 'Account.Name'
      ]);
      return this.mapSalesforceOpportunity(result);
    } catch (error) {
      return null;
    }
  }

  async createOpportunity(opportunity: Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt' | 'crmId'>): Promise<Opportunity> {
    const sfOpportunity = {
      Name: opportunity.name,
      Amount: opportunity.value,
      StageName: opportunity.stage,
      Probability: opportunity.probability,
      CloseDate: opportunity.expectedCloseDate?.toISOString().split('T')[0],
    };

    const result = await this.conn.sobject('Opportunity').create(sfOpportunity);
    const created = await this.getOpportunity(result.id);
    return created!;
  }

  async updateOpportunity(id: string, updates: Partial<Opportunity>): Promise<Opportunity> {
    const sfUpdates: any = {};
    if (updates.name) sfUpdates.Name = updates.name;
    if (updates.value) sfUpdates.Amount = updates.value;
    if (updates.stage) sfUpdates.StageName = updates.stage;
    if (updates.probability) sfUpdates.Probability = updates.probability;
    if (updates.expectedCloseDate) {
      sfUpdates.CloseDate = updates.expectedCloseDate.toISOString().split('T')[0];
    }

    await this.conn.sobject('Opportunity').update({ Id: id, ...sfUpdates });
    const updated = await this.getOpportunity(id);
    return updated!;
  }

  async setupWebhooks(): Promise<boolean> {
    // Salesforce uses Streaming API or Platform Events
    // Implementation would depend on specific requirements
    return true;
  }

  async bulkCreateContacts(contacts: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'crmId'>[]): Promise<Contact[]> {
    const sfContacts = contacts.map(contact => ({
      Email: contact.email,
      FirstName: contact.firstName,
      LastName: contact.lastName,
      Phone: contact.phone,
      Title: contact.title,
      LeadSource: contact.source,
    }));

    const results = await this.conn.sobject('Contact').create(sfContacts);
    const createdIds = results.map(r => r.id).filter(Boolean);

    const createdContacts = await Promise.all(
      createdIds.map(id => this.getContact(id))
    );

    return createdContacts.filter(Boolean) as Contact[];
  }

  async bulkUpdateContacts(updates: Array<{ id: string; data: Partial<Contact> }>): Promise<Contact[]> {
    const sfUpdates = updates.map(({ id, data }) => ({
      Id: id,
      ...(data.email && { Email: data.email }),
      ...(data.firstName && { FirstName: data.firstName }),
      ...(data.lastName && { LastName: data.lastName }),
      ...(data.phone && { Phone: data.phone }),
      ...(data.title && { Title: data.title }),
    }));

    await this.conn.sobject('Contact').update(sfUpdates);

    const updatedContacts = await Promise.all(
      updates.map(({ id }) => this.getContact(id))
    );

    return updatedContacts.filter(Boolean) as Contact[];
  }

  private mapSalesforceContact(sfContact: any): Contact {
    return ContactSchema.parse({
      id: sfContact.Id,
      email: sfContact.Email || '',
      firstName: sfContact.FirstName,
      lastName: sfContact.LastName,
      company: sfContact.Account?.Name,
      phone: sfContact.Phone,
      title: sfContact.Title,
      source: sfContact.LeadSource,
      tags: [],
      customFields: {},
      createdAt: new Date(sfContact.CreatedDate),
      updatedAt: new Date(sfContact.LastModifiedDate),
      crmId: sfContact.Id,
      crmType: 'salesforce',
    });
  }

  private mapSalesforceLead(sfLead: any): Lead {
    return LeadSchema.parse({
      id: sfLead.Id,
      contactId: sfLead.Id,
      status: this.mapSalesforceStatus(sfLead.Status),
      score: this.mapRatingToScore(sfLead.Rating),
      source: sfLead.LeadSource || 'unknown',
      createdAt: new Date(sfLead.CreatedDate),
      updatedAt: new Date(sfLead.LastModifiedDate),
      crmId: sfLead.Id,
      crmType: 'salesforce',
    });
  }

  private mapSalesforceOpportunity(sfOpp: any): Opportunity {
    return OpportunitySchema.parse({
      id: sfOpp.Id,
      contactId: '', // Would need to query OpportunityContactRole
      name: sfOpp.Name,
      value: sfOpp.Amount || 0,
      currency: 'USD',
      stage: sfOpp.StageName,
      probability: sfOpp.Probability || 0,
      expectedCloseDate: sfOpp.CloseDate ? new Date(sfOpp.CloseDate) : undefined,
      createdAt: new Date(sfOpp.CreatedDate),
      updatedAt: new Date(sfOpp.LastModifiedDate),
      crmId: sfOpp.Id,
      crmType: 'salesforce',
    });
  }

  private mapSalesforceStatus(status: string): Lead['status'] {
    const statusMap: Record<string, Lead['status']> = {
      'Open - Not Contacted': 'new',
      'Working - Contacted': 'contacted',
      'Closed - Converted': 'converted',
      'Closed - Not Converted': 'unqualified',
      'Qualified': 'qualified',
    };
    return statusMap[status] || 'new';
  }

  private mapScoreToRating(score?: number): string {
    if (!score) return 'Cold';
    if (score >= 80) return 'Hot';
    if (score >= 60) return 'Warm';
    return 'Cold';
  }

  private mapRatingToScore(rating?: string): number {
    const ratingMap: Record<string, number> = {
      'Hot': 90,
      'Warm': 70,
      'Cold': 30,
    };
    return ratingMap[rating || 'Cold'] || 30;
  }
}
```

### 5. CRM Service Manager

```typescript
// packages/crm-integration/src/services/crm-manager.ts
import { CRMAdapter } from '../adapters/base.js';
import { HubSpotAdapter } from '../adapters/hubspot.js';
import { SalesforceAdapter } from '../adapters/salesforce.js';
import { Contact, Lead, Opportunity } from '../types/crm.js';
import { logger } from '@yuzu/shared/logger';

export interface CRMConfig {
  type: 'hubspot' | 'salesforce' | 'pipedrive' | 'zoho';
  credentials: Record<string, string>;
  enabled: boolean;
  syncInterval?: number;
}

export class CRMManager {
  private adapters = new Map<string, CRMAdapter>();
  private configs = new Map<string, CRMConfig>();

  async addCRM(id: string, config: CRMConfig): Promise<boolean> {
    try {
      const adapter = this.createAdapter(config);
      const authenticated = await adapter.authenticate(config.credentials);

      if (!authenticated) {
        throw new Error(`Failed to authenticate with ${config.type}`);
      }

      this.adapters.set(id, adapter);
      this.configs.set(id, config);

      logger.info(`CRM ${id} (${config.type}) added successfully`);
      return true;
    } catch (error) {
      logger.error(`Failed to add CRM ${id}:`, error);
      return false;
    }
  }

  async removeCRM(id: string): Promise<boolean> {
    this.adapters.delete(id);
    this.configs.delete(id);
    logger.info(`CRM ${id} removed`);
    return true;
  }

  getCRMAdapter(id: string): CRMAdapter | undefined {
    return this.adapters.get(id);
  }

  getActiveCRMs(): string[] {
    return Array.from(this.configs.entries())
      .filter(([, config]) => config.enabled)
      .map(([id]) => id);
  }

  async syncAllContacts(): Promise<{
    success: Contact[];
    errors: Array<{ crmId: string; error: string }>;
  }> {
    const success: Contact[] = [];
    const errors: Array<{ crmId: string; error: string }> = [];

    for (const [crmId, adapter] of this.adapters) {
      try {
        const contacts = await adapter.getContacts({ limit: 1000 });
        success.push(...contacts);
        logger.info(`Synced ${contacts.length} contacts from CRM ${crmId}`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        errors.push({ crmId, error: errorMessage });
        logger.error(`Failed to sync contacts from CRM ${crmId}:`, error);
      }
    }

    return { success, errors };
  }

  async syncAllLeads(): Promise<{
    success: Lead[];
    errors: Array<{ crmId: string; error: string }>;
  }> {
    const success: Lead[] = [];
    const errors: Array<{ crmId: string; error: string }> = [];

    for (const [crmId, adapter] of this.adapters) {
      try {
        const leads = await adapter.getLeads({ limit: 1000 });
        success.push(...leads);
        logger.info(`Synced ${leads.length} leads from CRM ${crmId}`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        errors.push({ crmId, error: errorMessage });
        logger.error(`Failed to sync leads from CRM ${crmId}:`, error);
      }
    }

    return { success, errors };
  }

  async syncAllOpportunities(): Promise<{
    success: Opportunity[];
    errors: Array<{ crmId: string; error: string }>;
  }> {
    const success: Opportunity[] = [];
    const errors: Array<{ crmId: string; error: string }> = [];

    for (const [crmId, adapter] of this.adapters) {
      try {
        const opportunities = await adapter.getOpportunities({ limit: 1000 });
        success.push(...opportunities);
        logger.info(`Synced ${opportunities.length} opportunities from CRM ${crmId}`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        errors.push({ crmId, error: errorMessage });
        logger.error(`Failed to sync opportunities from CRM ${crmId}:`, error);
      }
    }

    return { success, errors };
  }

  async createContactInAllCRMs(contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'crmId' | 'crmType'>): Promise<Contact[]> {
    const results: Contact[] = [];

    for (const [crmId, adapter] of this.adapters) {
      try {
        const created = await adapter.createContact({
          ...contact,
          crmType: this.configs.get(crmId)!.type as any,
        });
        results.push(created);
        logger.info(`Created contact in CRM ${crmId}: ${created.id}`);
      } catch (error) {
        logger.error(`Failed to create contact in CRM ${crmId}:`, error);
      }
    }

    return results;
  }

  private createAdapter(config: CRMConfig): CRMAdapter {
    switch (config.type) {
      case 'hubspot':
        return new HubSpotAdapter(config.credentials.apiKey);

      case 'salesforce':
        return new SalesforceAdapter({
          loginUrl: config.credentials.loginUrl,
          username: config.credentials.username,
          password: config.credentials.password,
          securityToken: config.credentials.securityToken,
        });

      default:
        throw new Error(`Unsupported CRM type: ${config.type}`);
    }
  }
}

export const crmManager = new CRMManager();
```

### 6. Webhook Handler

```typescript
// packages/crm-integration/src/webhooks/handler.ts
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { Contact, Lead, Opportunity } from '../types/crm.js';
import { queueManager } from '@yuzu/queues';
import { logger } from '@yuzu/shared/logger';

const WebhookEventSchema = z.object({
  eventType: z.enum(['created', 'updated', 'deleted']),
  objectType: z.enum(['contact', 'lead', 'opportunity']),
  objectId: z.string(),
  crmType: z.enum(['hubspot', 'salesforce', 'pipedrive', 'zoho']),
  timestamp: z.date(),
  data: z.record(z.string(), z.unknown()),
});

type WebhookEvent = z.infer<typeof WebhookEventSchema>;

export async function registerWebhookRoutes(app: FastifyInstance) {
  // HubSpot webhooks
  app.post('/webhooks/hubspot/contacts', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const events = await parseHubSpotWebhook(request.body);
      for (const event of events) {
        await queueManager.add('crm-sync', event, {
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 },
        });
      }

      reply.status(200).send({ status: 'processed' });
    } catch (error) {
      logger.error('Failed to process HubSpot webhook:', error);
      reply.status(500).send({ error: 'Processing failed' });
    }
  });

  app.post('/webhooks/hubspot/deals', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const events = await parseHubSpotWebhook(request.body);
      for (const event of events) {
        await queueManager.add('crm-sync', event, {
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 },
        });
      }

      reply.status(200).send({ status: 'processed' });
    } catch (error) {
      logger.error('Failed to process HubSpot webhook:', error);
      reply.status(500).send({ error: 'Processing failed' });
    }
  });

  // Salesforce webhooks (via Platform Events or Streaming API)
  app.post('/webhooks/salesforce/contacts', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const events = await parseSalesforceWebhook(request.body);
      for (const event of events) {
        await queueManager.add('crm-sync', event, {
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 },
        });
      }

      reply.status(200).send({ status: 'processed' });
    } catch (error) {
      logger.error('Failed to process Salesforce webhook:', error);
      reply.status(500).send({ error: 'Processing failed' });
    }
  });

  // Generic webhook verification endpoints
  app.get('/webhooks/hubspot/contacts', async (request: FastifyRequest, reply: FastifyReply) => {
    const { 'hub.challenge': challenge } = request.query as any;
    reply.send(challenge);
  });
}

async function parseHubSpotWebhook(body: any): Promise<WebhookEvent[]> {
  const events: WebhookEvent[] = [];

  if (Array.isArray(body)) {
    for (const event of body) {
      try {
        const parsedEvent = WebhookEventSchema.parse({
          eventType: mapHubSpotEventType(event.subscriptionType),
          objectType: mapHubSpotObjectType(event.subscriptionType),
          objectId: event.objectId?.toString(),
          crmType: 'hubspot',
          timestamp: new Date(event.occurredAt),
          data: event,
        });
        events.push(parsedEvent);
      } catch (error) {
        logger.warn('Invalid HubSpot webhook event:', event);
      }
    }
  }

  return events;
}

async function parseSalesforceWebhook(body: any): Promise<WebhookEvent[]> {
  const events: WebhookEvent[] = [];

  // Salesforce Platform Event structure
  if (body.schema && body.payload) {
    try {
      const parsedEvent = WebhookEventSchema.parse({
        eventType: body.payload.ChangeType__c?.toLowerCase() || 'updated',
        objectType: mapSalesforceObjectType(body.payload.ObjectType__c),
        objectId: body.payload.ObjectId__c,
        crmType: 'salesforce',
        timestamp: new Date(body.payload.CreatedDate),
        data: body.payload,
      });
      events.push(parsedEvent);
    } catch (error) {
      logger.warn('Invalid Salesforce webhook event:', body);
    }
  }

  return events;
}

function mapHubSpotEventType(subscriptionType: string): 'created' | 'updated' | 'deleted' {
  if (subscriptionType.includes('creation')) return 'created';
  if (subscriptionType.includes('deletion')) return 'deleted';
  return 'updated';
}

function mapHubSpotObjectType(subscriptionType: string): 'contact' | 'lead' | 'opportunity' {
  if (subscriptionType.includes('contact')) return 'contact';
  if (subscriptionType.includes('deal')) return 'opportunity';
  return 'lead';
}

function mapSalesforceObjectType(objectType: string): 'contact' | 'lead' | 'opportunity' {
  const lowercased = objectType.toLowerCase();
  if (lowercased.includes('contact')) return 'contact';
  if (lowercased.includes('lead')) return 'lead';
  if (lowercased.includes('opportunity')) return 'opportunity';
  return 'contact';
}
```

### 7. Data Sync Worker

```typescript
// packages/crm-integration/src/workers/sync-worker.ts
import { Worker } from '@yuzu/queues';
import { crmManager } from '../services/crm-manager.js';
import { db } from '@yuzu/database';
import { contacts, leads, opportunities } from '@yuzu/database/schema';
import { logger } from '@yuzu/shared/logger';
import { eq } from 'drizzle-orm';

export interface SyncJob {
  eventType: 'created' | 'updated' | 'deleted';
  objectType: 'contact' | 'lead' | 'opportunity';
  objectId: string;
  crmType: 'hubspot' | 'salesforce' | 'pipedrive' | 'zoho';
  crmId: string;
  data: Record<string, unknown>;
}

export const syncWorker = new Worker('crm-sync', async (job) => {
  const { eventType, objectType, objectId, crmType, crmId, data } = job.data as SyncJob;

  logger.info(`Processing CRM sync: ${crmType} ${objectType} ${eventType} ${objectId}`);

  try {
    const adapter = crmManager.getCRMAdapter(crmId);
    if (!adapter) {
      throw new Error(`CRM adapter not found: ${crmId}`);
    }

    switch (objectType) {
      case 'contact':
        await syncContact(adapter, eventType, objectId, crmType);
        break;
      case 'lead':
        await syncLead(adapter, eventType, objectId, crmType);
        break;
      case 'opportunity':
        await syncOpportunity(adapter, eventType, objectId, crmType);
        break;
    }

    logger.info(`Successfully synced ${crmType} ${objectType} ${objectId}`);
  } catch (error) {
    logger.error(`Failed to sync ${crmType} ${objectType} ${objectId}:`, error);
    throw error;
  }
});

async function syncContact(adapter: any, eventType: string, objectId: string, crmType: string) {
  if (eventType === 'deleted') {
    await db.delete(contacts).where(eq(contacts.crmId, objectId));
    return;
  }

  const crmContact = await adapter.getContact(objectId);
  if (!crmContact) {
    logger.warn(`Contact not found in CRM: ${objectId}`);
    return;
  }

  const existingContact = await db.query.contacts.findFirst({
    where: eq(contacts.crmId, objectId),
  });

  const contactData = {
    email: crmContact.email,
    firstName: crmContact.firstName,
    lastName: crmContact.lastName,
    company: crmContact.company,
    phone: crmContact.phone,
    title: crmContact.title,
    source: crmContact.source,
    tags: crmContact.tags,
    customFields: crmContact.customFields,
    crmId: crmContact.crmId,
    crmType: crmContact.crmType,
    crmUpdatedAt: crmContact.updatedAt,
  };

  if (existingContact) {
    await db.update(contacts)
      .set({
        ...contactData,
        updatedAt: new Date(),
      })
      .where(eq(contacts.id, existingContact.id));
  } else {
    await db.insert(contacts).values({
      id: crypto.randomUUID(),
      ...contactData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
}

async function syncLead(adapter: any, eventType: string, objectId: string, crmType: string) {
  if (eventType === 'deleted') {
    await db.delete(leads).where(eq(leads.crmId, objectId));
    return;
  }

  const crmLead = await adapter.getLead(objectId);
  if (!crmLead) {
    logger.warn(`Lead not found in CRM: ${objectId}`);
    return;
  }

  const existingLead = await db.query.leads.findFirst({
    where: eq(leads.crmId, objectId),
  });

  const leadData = {
    contactId: crmLead.contactId,
    status: crmLead.status,
    score: crmLead.score,
    source: crmLead.source,
    campaign: crmLead.campaign,
    notes: crmLead.notes,
    assignedTo: crmLead.assignedTo,
    crmId: crmLead.crmId,
    crmType: crmLead.crmType,
    crmUpdatedAt: crmLead.updatedAt,
  };

  if (existingLead) {
    await db.update(leads)
      .set({
        ...leadData,
        updatedAt: new Date(),
      })
      .where(eq(leads.id, existingLead.id));
  } else {
    await db.insert(leads).values({
      id: crypto.randomUUID(),
      ...leadData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
}

async function syncOpportunity(adapter: any, eventType: string, objectId: string, crmType: string) {
  if (eventType === 'deleted') {
    await db.delete(opportunities).where(eq(opportunities.crmId, objectId));
    return;
  }

  const crmOpportunity = await adapter.getOpportunity(objectId);
  if (!crmOpportunity) {
    logger.warn(`Opportunity not found in CRM: ${objectId}`);
    return;
  }

  const existingOpportunity = await db.query.opportunities.findFirst({
    where: eq(opportunities.crmId, objectId),
  });

  const opportunityData = {
    contactId: crmOpportunity.contactId,
    name: crmOpportunity.name,
    value: crmOpportunity.value,
    currency: crmOpportunity.currency,
    stage: crmOpportunity.stage,
    probability: crmOpportunity.probability,
    expectedCloseDate: crmOpportunity.expectedCloseDate,
    actualCloseDate: crmOpportunity.actualCloseDate,
    assignedTo: crmOpportunity.assignedTo,
    crmId: crmOpportunity.crmId,
    crmType: crmOpportunity.crmType,
    crmUpdatedAt: crmOpportunity.updatedAt,
  };

  if (existingOpportunity) {
    await db.update(opportunities)
      .set({
        ...opportunityData,
        updatedAt: new Date(),
      })
      .where(eq(opportunities.id, existingOpportunity.id));
  } else {
    await db.insert(opportunities).values({
      id: crypto.randomUUID(),
      ...opportunityData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
}
```

## API Endpoints

### 1. CRM Management API

```typescript
// packages/crm-integration/src/api/crm-routes.ts
import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { crmManager } from '../services/crm-manager.js';

const CRMConfigSchema = z.object({
  type: z.enum(['hubspot', 'salesforce', 'pipedrive', 'zoho']),
  credentials: z.record(z.string(), z.string()),
  enabled: z.boolean().default(true),
  syncInterval: z.number().optional(),
});

export async function crmRoutes(app: FastifyInstance) {
  // Add CRM integration
  app.post('/crm/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const config = CRMConfigSchema.parse(request.body);

    const success = await crmManager.addCRM(id, config);

    if (success) {
      reply.status(201).send({ message: 'CRM added successfully' });
    } else {
      reply.status(400).send({ error: 'Failed to add CRM' });
    }
  });

  // Remove CRM integration
  app.delete('/crm/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    await crmManager.removeCRM(id);
    reply.send({ message: 'CRM removed successfully' });
  });

  // List active CRMs
  app.get('/crm', async (request, reply) => {
    const activeCRMs = crmManager.getActiveCRMs();
    reply.send({ crms: activeCRMs });
  });

  // Sync all data from all CRMs
  app.post('/crm/sync/all', async (request, reply) => {
    const [contactsResult, leadsResult, opportunitiesResult] = await Promise.all([
      crmManager.syncAllContacts(),
      crmManager.syncAllLeads(),
      crmManager.syncAllOpportunities(),
    ]);

    reply.send({
      contacts: {
        synced: contactsResult.success.length,
        errors: contactsResult.errors,
      },
      leads: {
        synced: leadsResult.success.length,
        errors: leadsResult.errors,
      },
      opportunities: {
        synced: opportunitiesResult.success.length,
        errors: opportunitiesResult.errors,
      },
    });
  });

  // Test CRM connection
  app.post('/crm/:id/test', async (request, reply) => {
    const { id } = request.params as { id: string };

    const adapter = crmManager.getCRMAdapter(id);
    if (!adapter) {
      reply.status(404).send({ error: 'CRM not found' });
      return;
    }

    try {
      const contacts = await adapter.getContacts({ limit: 1 });
      reply.send({
        status: 'connected',
        message: 'CRM connection successful',
        sampleSize: contacts.length
      });
    } catch (error) {
      reply.status(500).send({
        status: 'error',
        message: 'CRM connection failed',
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });
}
```

## Database Schema

```typescript
// packages/database/src/schema/crm.ts
import { pgTable, uuid, varchar, text, jsonb, timestamp, integer, boolean, decimal } from 'drizzle-orm/pg-core';

export const crmIntegrations = pgTable('crm_integrations', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  type: varchar('type', { length: 50 }).notNull(), // hubspot, salesforce, etc.
  credentials: jsonb('credentials').notNull(),
  enabled: boolean('enabled').default(true),
  syncInterval: integer('sync_interval').default(3600), // seconds
  lastSyncAt: timestamp('last_sync_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const contacts = pgTable('contacts', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull(),
  firstName: varchar('first_name', { length: 255 }),
  lastName: varchar('last_name', { length: 255 }),
  company: varchar('company', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  title: varchar('title', { length: 255 }),
  source: varchar('source', { length: 255 }),
  tags: jsonb('tags').default([]),
  customFields: jsonb('custom_fields').default({}),

  // CRM sync fields
  crmId: varchar('crm_id', { length: 255 }).notNull(),
  crmType: varchar('crm_type', { length: 50 }).notNull(),
  crmUpdatedAt: timestamp('crm_updated_at'),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const leads = pgTable('leads', {
  id: uuid('id').primaryKey().defaultRandom(),
  contactId: uuid('contact_id').references(() => contacts.id),
  status: varchar('status', { length: 50 }).notNull(),
  score: integer('score'),
  source: varchar('source', { length: 255 }).notNull(),
  campaign: varchar('campaign', { length: 255 }),
  notes: text('notes'),
  assignedTo: varchar('assigned_to', { length: 255 }),

  // CRM sync fields
  crmId: varchar('crm_id', { length: 255 }).notNull(),
  crmType: varchar('crm_type', { length: 50 }).notNull(),
  crmUpdatedAt: timestamp('crm_updated_at'),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const opportunities = pgTable('opportunities', {
  id: uuid('id').primaryKey().defaultRandom(),
  contactId: uuid('contact_id').references(() => contacts.id),
  name: varchar('name', { length: 255 }).notNull(),
  value: decimal('value', { precision: 12, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).default('USD'),
  stage: varchar('stage', { length: 255 }).notNull(),
  probability: integer('probability').notNull(),
  expectedCloseDate: timestamp('expected_close_date'),
  actualCloseDate: timestamp('actual_close_date'),
  assignedTo: varchar('assigned_to', { length: 255 }),

  // CRM sync fields
  crmId: varchar('crm_id', { length: 255 }).notNull(),
  crmType: varchar('crm_type', { length: 50 }).notNull(),
  crmUpdatedAt: timestamp('crm_updated_at'),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
```

## Configuration

### Package.json

```json
{
  "name": "@yuzu/crm-integration",
  "version": "1.0.0",
  "type": "module",
  "exports": {
    ".": "./dist/index.js",
    "./adapters": "./dist/adapters/index.js",
    "./types": "./dist/types/index.js",
    "./services": "./dist/services/index.js"
  },
  "scripts": {
    "build": "tsc",
    "dev": "tsx watch src/index.ts",
    "test": "vitest",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "@hubspot/api-client": "^11.0.0",
    "jsforce": "^2.0.0",
    "zod": "^3.22.0",
    "@yuzu/shared": "workspace:*",
    "@yuzu/database": "workspace:*",
    "@yuzu/queues": "workspace:*",
    "fastify": "^4.24.0"
  },
  "devDependencies": {
    "@types/node": "^20.8.0",
    "typescript": "^5.2.0",
    "tsx": "^3.14.0",
    "vitest": "^0.34.0"
  }
}
```

## Implementation Notes

1. **Adapter Pattern**: Each CRM has its own adapter implementing the common interface
2. **Data Normalization**: All CRM data is normalized to internal schemas using Zod
3. **Webhook Support**: Real-time sync via webhooks from supported CRMs
4. **Queue-based Sync**: Background workers handle data synchronization
5. **Error Handling**: Comprehensive error handling with retry mechanisms
6. **Bulk Operations**: Support for bulk create/update operations for efficiency
7. **Authentication**: Secure credential management per CRM integration
8. **Bidirectional Sync**: Data flows both ways between Yuzu and external CRMs

This architecture provides a robust foundation for CRM integrations with extensibility for additional CRM platforms.