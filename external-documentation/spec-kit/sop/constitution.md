Top idee 🙌 — ik maak er een **SOP (Standard Operating Procedure)** van voor je, zodat jij (of je team) altijd weet wat er **wel/niet** in de Constitution hoort.

---

# 📝 SOP: Opstellen & Bijhouden van de Constitution in Spec-Kit

## 🎯 Doel

De constitution is een **niet-onderhandelbaar document** dat de basisprincipes van de organisatie en het developmentproces vastlegt. Het zorgt dat alle specs, plannen en taken consistent blijven.

---

## 📌 Scope

Dit SOP geldt voor **alle projecten die Spec-Kit gebruiken**.

---

## ✅ Procedure

### 1. **Wat moet in de Constitution?**

Leg alleen zaken vast die **altijd en overal gelden** binnen de organisatie of het team.

Categorieën + voorbeelden:

1. **Stackkeuzes**

   * “Frontend = Next.js”
   * “Database = PostgreSQL”
   * “ORM = Prisma”

2. **Architectuurprincipes**

   * “Gebruik Clean Architecture (entities / use cases / infra / adapters)”
   * “Pas dependency injection toe”

3. **Infra & tooling**

   * “Monitoring = Sentry verplicht”
   * “Logging = gestructureerd JSON logging”
   * “CI/CD = GitHub Actions”

4. **Security & compliance**

   * “Geen plaintext wachtwoorden”
   * “Encryptie van gevoelige data verplicht”
   * “Logging bevat nooit PII”

5. **Designsystem / UI-richtlijnen**

   * “Tailwind verplicht”
   * “Gebruik shadcn/ui voor basiscomponenten”

---

### 2. **Wat mag NIET in de Constitution?**

Alles wat **per project of feature kan verschillen**.

* **Feature requirements**

  * “Gebruiker kan podcasts uploaden” → hoort in `/specify`

* **Projectspecifieke keuzes**

  * “We gebruiken Redis caching voor dit project” → hoort in `/plan`

* **Concrete taken**

  * “Maak een API-route voor `/episodes`” → hoort in `/task`

* **Alternatieven / exploratie**

  * “We overwegen Vercel of Fly.io hosting” → hoort in `/plan`

---

### 3. **Wie is verantwoordelijk?**

* **Tech lead**: beheert en actualiseert de constitution.
* **Teamleden**: dragen wijzigingen aan via PR.
* **AI-agent**: leest de constitution automatisch in bij `/specify`, `/plan` en `/task`.

---

### 4. **Wanneer updaten?**

* Bij wijzigingen in **core stack** (bv. overstap van Next.js 13 → 14).
* Bij nieuwe **architectuurprincipes** (bv. van REST naar GraphQL).
* Bij wijzigingen in **security/compliance-eisen**.

---

### 5. **Opslag & versiebeheer**

* Bestand: `/specify/constitution.md`
* Altijd in **git** committen.
* Wijzigingen via **pull request + review**.

---

## 📊 Checklist bij elke update

* [ ] Is dit **altijd geldig** voor alle projecten?
* [ ] Is dit een **regel, geen wens**?
* [ ] Hoort dit **niet** thuis in een spec, plan of task?
* [ ] Is het duidelijk en ondubbelzinnig geformuleerd?

---

⚡ Zo heb je een duidelijk **SOP-handboek** dat voorkomt dat je constitution volloopt met requirements die eigenlijk in specs of plannen thuishoren.

---

Wil je dat ik er meteen een **voorbeeldbestand `constitution.md`** bij maak dat past bij jouw huidige stack (Next.js 14, Prisma, Sentry, Inversify, etc.)?
