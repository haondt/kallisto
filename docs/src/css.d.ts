// Lets TypeScript accept `import "x.css"`; Bun's bundler handles the file itself.
declare module "*.css";

// The Fontsource packages are CSS only.
declare module "@fontsource-variable/*";
