/**
 * Fotografa a cena 3D para gerar os quadros parados de public/quadros, usados
 * até o 3D carregar e quando não há WebGL.
 *
 * Uso: yarn dev (em outro terminal) e depois
 *   node scripts/modelos/quadros.cjs http://localhost:3000 pasta-de-saida [nome]
 * Precisa do Playwright. Converta os PNG com: cwebp -q 80 entrada.png -o saida.webp
 */
const { chromium } = require('playwright');

const [, , endereco = 'http://localhost:3000', saida = '.', so = ''] = process.argv;
const QUADROS = [
  ['abertura', '[data-capitulo]', 0],
  ['implantes', '#implantes', 0.6],
  ['lentes', '#lentes', 0.44],
  ['clareamento', '#clareamento', 0.98],
  ['ortodontia', '#ortodontia', 0.98],
  ['final', '[data-lugar=final]', 0],
];
const TELAS = [
  ['', { width: 1600, height: 1000 }],
  ['-celular', { width: 860, height: 1864 }],
];
const SO_CANVAS =
  'html{scroll-behavior:auto!important}body *{visibility:hidden!important}canvas{visibility:visible!important}';

(async () => {
  const navegador = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  await Promise.all(
    TELAS.map(async ([sufixo, tela]) => {
      const celular = sufixo !== '';
      const pagina = await navegador.newPage({
        viewport: celular ? { width: tela.width / 2, height: tela.height / 2 } : tela,
        deviceScaleFactor: celular ? 2 : 1,
      });
      await pagina.goto(`${endereco}/?3d=1`);
      await pagina.waitForFunction(() => document.documentElement.dataset.palco === 'ativo');
      await pagina.addStyleTag({ content: SO_CANVAS });
      await pagina.waitForTimeout(4500);
      for (const [nome, seletor, avanco] of QUADROS.filter(([n]) => n.includes(so))) {
        await pagina.evaluate(
          ([s, a]) => {
            const el = document.querySelector(s);
            const topo = el.getBoundingClientRect().top + scrollY;
            scrollTo(0, topo + a * Math.max(el.offsetHeight - innerHeight, 0));
          },
          [seletor, avanco],
        );
        await pagina.waitForTimeout(2500);
        const { x, y, width, height } = await pagina.locator('canvas').boundingBox();
        await pagina.screenshot({
          path: `${saida}/${nome}${sufixo}.png`,
          clip: { x, y, width, height: Math.min(height, pagina.viewportSize().height) },
        });
      }
    }),
  );
  await navegador.close();
})();
