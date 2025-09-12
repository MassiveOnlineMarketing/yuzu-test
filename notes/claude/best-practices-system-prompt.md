## 🎯 Best Practices voor System Prompts

Een goede system prompt is de **ruggengraat van je agent**. Hier zijn de kernprincipes uit het transcript:

1. **Herhaal belangrijke workflows meerdere keren**

   * Cruciale tools (zoals `todo`) worden op **meerdere plekken** in de prompt genoemd.
   * Minder belangrijke tools (zoals `lint`) worden maar één keer genoemd → resultaat: veel lagere betrouwbaarheid.
   * **Tip:** Als een tool écht consistent moet worden gebruikt, herhaal dat in verschillende secties.

2. **Gebruik krachtige semantische formatting**

   * Gebruik **structuur** (koppen, secties, regels).
   * Gebruik **XML-achtige tags** om belangrijke instructies af te bakenen.
   * Gebruik **ALL CAPS, “VERY IMPORTANT”, “NEVER”, “MUST”** om nadruk te leggen.

3. **Zet alles in natuurlijke taal, niet hardcoded**

   * Claude Code definieert workflows (zoals task breakdown, lint check, search usage) direct in de prompt, niet in de code.
   * Hierdoor kun je gedrag aanpassen door de prompt te updaten i.p.v. code te wijzigen.

4. **Herinner de agent voortdurend**

   * Claude herinjecteert reminders (bijv. “remember to use the todo tool”) na elke interactie.
   * Agents vergeten dingen → **zet reminders in de message history** zodat de workflow niet ontspoort.

5. **Geef voorbeelden van goed & fout gebruik**

   * Niet alleen regels (“always lint”), maar ook voorbeelden van:

     * Hoe een eenvoudige taak eruitziet.
     * Hoe een complexe taak opgesplitst wordt.
     * Wanneer wél / niet een tool gebruiken.

6. **Scheid secties per domein**
   Typische indeling van Claude Code system prompt:

   * Coding style & tone (geen comments, tenzij gevraagd)
   * Task management (to-do breakdowns, lint verplicht, nooit committen)
   * Tool usage policies (welke tools, wanneer, hoe)
   * File structure / repo context
   * Special workflows (compact, init, etc.)

7. **Prompt tuning is model-specifiek**

   * Prompts die goed werken met Anthropic werken misschien slecht met OpenAI of Mistral.
   * Altijd evals draaien → meten of tool calls en workflows correct uitgevoerd worden.

---

## 📑 Samenvatting

* Herhaal belangrijke workflows en tools.
* Gebruik formatting (XML-tags, ALL CAPS, MUST, NEVER).
* Definieer alles in natuurlijke taal, niet hardcoded.
* Voeg reminders toe in de message history.
* Geef goede en foute voorbeelden.
* Splits secties logisch op.
* Tune prompts per model.