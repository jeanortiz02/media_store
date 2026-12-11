/**
 * lint-staged: corre estas tareas SOLO sobre los archivos que están en el "stage"
 * (los que agregaste con git add) antes de cada commit.
 */
const config = {
  // TypeScript / JavaScript: revisa tipos, errores de ESLint y formato
  "*.{ts,tsx,js,jsx,mjs}": [
    // tsc revisa todo el proyecto (no acepta archivos sueltos con tsconfig)
    () => "tsc --noEmit",
    "eslint --fix --max-warnings=0",
    "prettier --write",
  ],
  // Otros archivos: solo formato
  "*.{json,css,md}": ["prettier --write"],
};

export default config;
