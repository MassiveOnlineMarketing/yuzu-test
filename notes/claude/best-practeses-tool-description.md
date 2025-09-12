## 🛠️ Best Practices voor Tool Descriptions

De toolbeschrijvingen zijn bijna net zo belangrijk als de system prompt zelf.

1. **Detail boven minimalisme**

   * Niet “Call this tool to run lint”.
   * Maar: beschrijving van **wanneer te gebruiken, wanneer niet, wat de input is, voorbeelden van calls, voorbeelden van output**.

2. **Voorzie gebruiksregels en contra-regels**

   * `"Use this tool when analyzing requirements."`
   * `"Do NOT use this tool for code formatting."`

3. **Voorzie voorbeelden**

   * Concrete voorbeelden van:

     * Input JSON → verwachte output.
     * Hoe een tool call er in context uitziet.

4. **Leg uit hoe resultaten verwerkt moeten worden**

   * `"When the tool returns, summarize the results in natural language before continuing."`
   * `"Do not append raw JSON unless explicitly asked."`

5. **Gebruik tools als sub-agents**

   * Claude Code laat een tool zelf een **sub-agent** starten met een eigen system prompt.
   * Beschrijving legt uit dat sub-agents **stateless zijn** → geen memory sharing → resultaat moet volledig zijn.

6. **Herhaling ook hier belangrijk**

   * Net zoals met system prompts, herhaal kritieke instructies in de toolbeschrijving.

7. **Vertrouw niet alleen op model “slimheid”**

   * Modelleer je tool descriptions alsof je een **junior developer** instrueert: alles concreet, expliciet, geen aannames.

---


## 📑 Samenvatting

* Geef rijke, gedetailleerde beschrijvingen.
* Benoem wanneer WEL / NIET gebruiken.
* Voeg voorbeelden toe (input/output).
* Leg uit hoe resultaten verwerkt moeten worden.
* Laat tools sub-agents spawnen indien nodig.
* Herhaal belangrijke regels.
* Schrijf alsof je een junior dev instrueert.

