---
kanon:
  description: "Names carry the meaning; comments only for the non-obvious why"
---

# Self-documenting code

- Make the code explain itself: a name says what a thing holds or does, so a reader of one line needs no comment
- Don't use bare participles, abbreviations or single words that need context (`lastSeen`, `data`, `flag`, `handle`)
- Reach for a better name, a smaller function or a named constant before a comment
- Comment only the why that the code can't show: a constraint, a workaround or a non-obvious ordering. Never restate what the code does
- A comment that explains a confusing name means the name should change
