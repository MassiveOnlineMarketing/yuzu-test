Zeker! Hier is een SOP voor **Spec** gericht op de **Wat & Waarom**-structuur, zodat LLM’s context begrijpen en consistent specs kunnen genereren.

---

# 📝 SOP: Spec opstellen (Wat & Waarom)

## 🎯 Doel

Een **Spec** legt vast **wat een project, feature of functionaliteit moet doen** en **waarom dit belangrijk is**.
Het dient als een **brug tussen de Constitution en Task-level details**, zodat LLM’s en developers begrijpen **de context en intentie achter elke regel**.

---

## ✅ Procedure

### 1. Wat moet in de Spec?

Alle functionele en niet-functionele vereisten die **specifiek zijn voor een project of feature**.

#### Structuur per regel:

```
### [Feature / Module / Component]
- Wat: [concrete vereiste of functionaliteit]
- Waarom: [reden of doel van deze vereiste]
```

#### Voorbeelden:

1. **Feature: User Auth**

```
- Wat: Gebruikers kunnen inloggen met email + wachtwoord of via OAuth (Google, GitHub)
- Waarom: Dit biedt flexibiliteit en vergroot adoptie door externe accounts te ondersteunen
```

2. **Module: Dashboard Analytics**

```
- Wat: Toon grafiek met websiteverkeer per dag over de laatste 30 dagen
- Waarom: Gebruiker wil inzicht in trends en kan snel reageren op dalingen of pieken
```

3. **Component: Billing Page**

```
- Wat: Toon actieve abonnementen en een knop voor upgrade / annulering
- Waarom: Gebruiker moet snel overzicht hebben en acties kunnen ondernemen zonder support
```

---

### 2. Wat mag NIET in de Spec?

* Implementation details die per developer kunnen verschillen (dit gaat naar Task-level).
* Universele regels voor alle projecten (dit gaat naar Constitution).

**Voorbeelden:**

* ❌ “Gebruik Next.js API routes voor auth” → hoort bij Task, niet Spec
* ❌ “Frontend-framework = Next.js” → hoort bij Constitution

---

### 3. Schrijfwijze

1. **Feature / Module / Component benoemen** boven elke groep specs
2. Elke regel in **Wat & Waarom**-formaat
3. Keep it **functioneel en duidelijk**, geen technische implementatie tenzij essentieel

---

### 4. Checklist bij toevoegen van een spec

* [ ] Is dit **specifiek voor dit project/feature**?
* [ ] Is het **functioneel, geen implementatie**?
* [ ] Is de **waarom** duidelijk genoeg voor een LLM om context te begrijpen?
* [ ] Kan deze spec **vertaald worden naar concrete tasks**?

---

⚡ **Tip:** Think **“intentie eerst, implementatie later”**. De Spec vertelt het *wat & waarom*, de Task vertelt het *hoe*.

---

Als je wilt, kan ik ook een **voorbeeld Spec.md** maken voor jouw Next.js + Prisma + Sentry stack met enkele features als demo, volledig in Wat & Waarom-formaat.

Wil je dat ik dat doe?
