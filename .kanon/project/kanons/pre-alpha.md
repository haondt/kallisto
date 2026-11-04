---
kanon:
  description: "Kallisto has no consumers and no stability promises"
---

# Pre-alpha

- Kallisto is pre-alpha and not complete enough to be published or used anywhere. It has no consumers
- Nothing is a public API: every export, name, attribute, event and file layout can change freely
- Refactoring costs nothing. Rename or restructure whenever the result is better, and update every use. Don't add shims, aliases, deprecations or fallbacks for the old form
- Don't weigh breaking changes, existing docs or examples, or migration cost when recommending for or against a rename or restructure. Judge only whether the result is better
- There is no changelog. Don't record changes anywhere for a reader of the project
