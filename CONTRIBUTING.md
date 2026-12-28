# Cómo contribuir

1. Crear una rama desde `main` (o un fork).
2. Hacer el cambio y ejecutar `npm test`.
3. Si cambió la interfaz o la medición, ejecutar también las pruebas de navegador:

```bash
npm install --no-save playwright && npx playwright install chromium
```

```bash
npm run e2e
```

4. Abrir un pull request. Integrar en `main` publica el sitio.

Commits: una línea en español que diga qué cambia, en infinitivo («Agregar canal de contacto»). Versiones: [versionado semántico](https://semver.org/lang/es/). Las reglas técnicas están en [AGENTS.md](AGENTS.md).
