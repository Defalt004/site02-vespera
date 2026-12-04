// Valida o HTML estático de dist/: arquivos referenciados (href/src) existem,
// âncoras #id existem, há um único H1 e canonical absoluto. Sem dependências.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const erros = [];

const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
for (const [, atributo, valor] of html.matchAll(/\b(href|src)="([^"]*)"/g)) {
  if (/^(https?:|mailto:|tel:|data:)/.test(valor) || valor === '') continue;
  if (valor.startsWith('#')) {
    if (valor.length > 1 && !ids.has(valor.slice(1))) erros.push(`âncora sem alvo: ${valor}`);
    continue;
  }
  const arquivo = valor.split(/[?#]/)[0];
  if (!existsSync(join(dist, arquivo))) erros.push(`${atributo} aponta para arquivo inexistente: ${valor}`);
}
const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
if (h1 !== 1) erros.push(`esperado 1 H1, encontrado ${h1}`);
if (!/<link rel="canonical" href="https:\/\//.test(html)) erros.push('canonical absoluto ausente');
for (const arquivo of ['robots.txt', 'sitemap.xml']) {
  if (!existsSync(join(dist, arquivo))) erros.push(`${arquivo} ausente`);
}

if (erros.length) {
  console.error(erros.map(e => 'ERRO: ' + e).join('\n'));
  process.exit(1);
}
console.log('dist/index.html OK: links locais, âncoras, H1 e canonical.');
