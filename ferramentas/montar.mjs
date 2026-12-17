// Monta o site em _site/ sem Jekyll (só para prévias locais quando o Ruby/Jekyll não está disponível).
// O GitHub Pages continua montando o site de verdade com Jekyll; aqui usamos o mesmo Liquid do painel.
// Uso: node ferramentas/montar.mjs
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { Liquid } from 'liquidjs';

const RAIZ = process.cwd();
const SAIDA = path.join(RAIZ, '_site');
const IGNORAR = new Set(['_site', '_data', '_includes', 'node_modules', 'ferramentas', 'previas', '.git', '.github',
  'package.json', 'package-lock.json', 'CLAUDE.md', 'COMO-CONTINUAR.md', 'README.md', '_config.yml', '.gitignore', '.pages.yml']);

const dados = {};
for (const f of fs.readdirSync(path.join(RAIZ, '_data'))) {
  if (f.endsWith('.yml')) dados[f.replace(/\.yml$/, '')] = yaml.load(fs.readFileSync(path.join(RAIZ, '_data', f), 'utf8'));
}
const motor = new Liquid({ root: [path.join(RAIZ, '_includes')], jekyllInclude: true, strictFilters: false, extname: '' });
const markdown = (t) => String(t ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  .map((p) => `<p>${p.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>')}</p>`).join('\n');
motor.registerFilter('relative_url', (v) => String(v ?? ''));
motor.registerFilter('markdownify', markdown);
motor.registerFilter('jsonify', (v) => JSON.stringify(v));
motor.registerFilter('where_exp', function (lista, nome, expr) {
  return (lista || []).filter((item) => this.liquid.evalValueSync(expr, this.context.spawn({ [nome]: item })));
});

fs.rmSync(SAIDA, { recursive: true, force: true });
const percorrer = async (dir) => {
  for (const nome of fs.readdirSync(dir)) {
    const origem = path.join(dir, nome);
    const rel = path.relative(RAIZ, origem);
    if (IGNORAR.has(rel.split(path.sep)[0])) continue;
    if (fs.statSync(origem).isDirectory()) { await percorrer(origem); continue; }
    let destino = path.join(SAIDA, rel);
    let conteudo = fs.readFileSync(origem);
    const texto = /\.(html|xml|json|webmanifest)$/.test(nome) ? conteudo.toString('utf8') : null;
    if (texto && texto.startsWith('---')) {
      const fim = texto.indexOf('\n---', 3);
      const frente = yaml.load(texto.slice(3, fim)) || {};
      const corpo = texto.slice(fim + 4).replace(/^\s*\n/, '');
      if (frente.permalink) destino = path.join(SAIDA, frente.permalink, frente.permalink.endsWith('/') ? 'index.html' : '');
      conteudo = await motor.parseAndRender(corpo, { site: { data: dados }, page: { ...frente, url: '/' + rel.replace(/index\.html$/, '') } });
    }
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, conteudo);
  }
};
await percorrer(RAIZ);
console.log('site montado em _site/');
