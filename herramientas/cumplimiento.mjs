// Valida docs/cumplimiento/matriz.json y genera RESUMEN.md. Uso: npm run cumplimiento
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = new URL('../', import.meta.url);
const ESTADOS = ['Pendiente', 'En desarrollo', 'Implementado', 'Verificado', 'No aplica', 'Diferido con justificación'];
const CAMPOS = ['requisito', 'categoria', 'aplicabilidad', 'prioridad', 'estado', 'evidencia', 'riesgo', 'responsable', 'version'];

export function calcular() {
  const filas = JSON.parse(readFileSync(new URL('docs/cumplimiento/matriz.json', raiz), 'utf8'));
  const errores = [];
  for (const f of filas) {
    for (const c of CAMPOS) if (typeof f[c] !== 'string') errores.push(`${f.requisito}: falta ${c}`);
    if (!ESTADOS.includes(f.estado)) errores.push(`${f.requisito}: estado inválido`);
    if (['Implementado', 'Verificado'].includes(f.estado)) {
      const rutas = f.evidencia.split(', ');
      for (const r of rutas) if (!r || !existsSync(new URL(r, raiz))) errores.push(`${f.requisito}: evidencia inexistente "${r}"`);
    } else if (!f.evidencia) errores.push(`${f.requisito}: falta explicar el estado`);
  }
  // Lo diferido sigue contando en el denominador: no se cumple por postergarlo. Solo se excluye "No aplica".
  const medir = (grupo) => {
    const aplican = grupo.filter((f) => f.estado !== 'No aplica');
    const verificados = aplican.filter((f) => f.estado === 'Verificado').length;
    const implementados = verificados + aplican.filter((f) => f.estado === 'Implementado').length;
    const pct = (n) => (aplican.length ? `${Math.round((100 * n) / aplican.length)} % (${n}/${aplican.length})` : '—');
    return `${pct(implementados)} | ${pct(verificados)}`;
  };
  const categorias = [...new Set(filas.map((f) => f.categoria))];
  const markdown = `# Cumplimiento del estándar

Generado por \`npm run cumplimiento\` a partir de \`matriz.json\`. No editar a mano.

«Implementado» incluye lo verificado. «Verificado» exige una prueba ejecutada con resultado correcto. Lo diferido cuenta como no cumplido; lo que no aplica se excluye. Es una autoevaluación, no una certificación.

| Categoría | Implementado | Verificado |
|---|---|---|
| **General** | ${medir(filas)} |
${categorias.map((c) => `| ${c} | ${medir(filas.filter((f) => f.categoria === c))} |`).join('\n')}

## Matriz

| Requisito | Categoría | Aplicabilidad | Prioridad | Estado | Evidencia o motivo | Riesgo | Responsable | Versión |
|---|---|---|---|---|---|---|---|---|
${filas.map((f) => `| ${CAMPOS.map((c) => f[c]).join(' | ')} |`).join('\n')}
`;
  return { errores, markdown };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { errores, markdown } = calcular();
  if (errores.length) { console.error(errores.join('\n')); process.exit(1); }
  writeFileSync(new URL('docs/cumplimiento/RESUMEN.md', raiz), markdown);
  console.log(markdown.split('## Matriz')[0]);
}
