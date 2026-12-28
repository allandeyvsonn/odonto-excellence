/**
 * Último passo do build: grava a página já renderizada em dist/index.html, com
 * o CSS embutido e as fontes principais pré-carregadas. Assim o texto aparece
 * antes do JavaScript e os buscadores leem o conteúdo inteiro.
 */
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const { html, dadosDasDuvidas } = await import(new URL('.servidor/entrada-servidor.js', dist));

const arquivos = await readdir(new URL('assets/', dist));
const fontes = [/^inter-latin-wght-normal.*woff2$/, /^playfair-display-latin-wght-italic.*woff2$/];
const precarga = fontes.map((padrao) => {
  const nome = arquivos.find((a) => padrao.test(a));
  if (!nome) throw new Error(`Fonte não encontrada no build: ${padrao}`);
  return `<link rel="preload" as="font" type="font/woff2" href="/assets/${nome}" crossorigin />`;
});
const dados = JSON.stringify(dadosDasDuvidas()).replaceAll('<', '\\u003c');

let pagina = await readFile(new URL('index.html', dist), 'utf8');
const trocar = (alvo, texto) => {
  const nova = pagina.replace(alvo, () => texto);
  if (nova === pagina) throw new Error(`Marcador não encontrado em index.html: ${alvo}`);
  pagina = nova;
};

const folha = pagina.match(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/);
if (!folha) throw new Error('Folha de estilo não encontrada em index.html');
const css = await readFile(new URL(folha[1], dist), 'utf8');
trocar(folha[0], `<style>${css}</style>`);
trocar(
  '<!--cabeca-->',
  [...precarga, `<script type="application/ld+json">${dados}</script>`].join('\n    '),
);
trocar('<!--app-->', html());

await writeFile(new URL('index.html', dist), pagina);
await rm(new URL('.servidor/', dist), { recursive: true });
console.log(`Página pré-renderizada: ${(pagina.length / 1024).toFixed(0)} kB`);
