@notes/yuzu/about-yuzu.md @notes/old-project/worker-and-queue-system.md @notes/old-project/notes.md oke ik heb hier de
   uitleg over ons project en wat documenten van mijn oude porject dat appointiplier heten. Ik had toen de tijd het een
   en ander aan architectuur voor de monorepo uitgewerkt, dit hoeft niet correct te zijn. Nu wil ik graag een goede,
   nieuwe, architectuur uitwerken, echt alleen uitwerken. De core van yuzu op het moment is de @packages/ai-agent/
   package. Waar we de @packages/ai-agent/src/agents/spinAgent.ts hebben. Nu is het alleen zo dat de spinAgent te veel
   verantwoordelijkheden heeft, denk aan het maken van en laden van context, analyze en ai antwoord. How kunnen we een
   goede seperation of concerns maken. Ook moet ik natuurlijk nog een db package hebben waar we de types en datamodellen
   van de database hebben. Ik had al wat packages over gekopieerd zoals de workers/ queues en de monitoring package maar
   de vraag is of dat we die ook zo moetne structureren als ik nu had gedaan, of moeten we dingen gaan samen voegen. Ook
   gaan we zometeen natuurlijk meer agents maken welke ook echt tools hebben dus het moet wel goed future proof zijn en
   uitbreidbaar. Daarom is het belangrijk dat we nu een goede structuur gaan uitwerken. Nog een ding waar ik wil dat je
   rekening mee houd is dat we zometeen ook een test ai willen gaan maken die figureert als een persona van het bedrijf
   zodat onze spin agent 10 personas met elk 50 chats behandeld om te kijken hoe hij reageerd en of alles goed gaat. 