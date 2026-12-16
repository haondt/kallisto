// Evaluated before Prism's core, which reads `manual` from a `Prism` that already exists.
(globalThis as { Prism?: unknown }).Prism = { manual: true };
