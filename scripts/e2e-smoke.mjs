/**
 * Smoke test do fluxo principal, contra o build estático em ./out:
 *
 *   seleciona 10 → recarrega (seleção sobrevive) → sorteia 2×5 →
 *   resultado com as seleções → passar por /sorteio não apaga os times →
 *   destaques renderizam.
 *
 * Uso:  npm run build && npm run test:e2e
 * Requer o Chromium do Playwright (uma vez): npx playwright install chromium
 */
import { chromium } from 'playwright';
import http from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'out');
const PORT = 4620;
// A splash de abertura cobre a tela por ~2.8s; qualquer interação antes disso
// não vale. Cada navegação paga esse pedágio.
const SPLASH_MS = 3200;

if (!existsSync(path.join(OUT, 'index.html'))) {
  console.error('out/ não existe — rode `npm run build` antes.');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  let p = path.join(OUT, decodeURIComponent(req.url.split('?')[0]));
  if (existsSync(p) && statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!existsSync(p)) p = p + '.html';
  if (!existsSync(p)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, {
    'content-type': MIME[path.extname(p)] ?? 'application/octet-stream',
  });
  createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(PORT, r));

let failures = 0;
function check(cond, label) {
  if (cond) {
    console.log('  ok –', label);
  } else {
    console.error('  FALHOU –', label);
    failures++;
  }
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

try {
  // --- Sorteio: seleção + persistência --------------------------------------
  console.log('sorteio');
  await page.goto(`http://localhost:${PORT}/sorteio`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(SPLASH_MS);
  const tiles = page.locator('button[aria-pressed="false"]');
  for (let i = 0; i < 10; i++) await tiles.first().click();
  check(
    (await page.locator('button[aria-pressed="true"]').count()) === 10,
    'seleciona 10 jogadores',
  );

  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(SPLASH_MS);
  check(
    (await page.locator('button[aria-pressed="true"]').count()) === 10,
    'seleção sobrevive ao reload',
  );

  // --- Regras: juntos, separados e contradição --------------------------------
  console.log('regras');
  const selA = page.getByLabel('Jogador A');
  const selB = page.getByLabel('Jogador B');
  const optName = async (sel, i) =>
    (await sel.locator('option').nth(i).innerText()).trim();
  const juntosA = await optName(selA, 1);
  const juntosB = await optName(selA, 2);
  const apartA = await optName(selA, 3);
  const apartB = await optName(selA, 4);
  await selA.selectOption({ index: 1 });
  await selB.selectOption({ index: 2 });
  await page.getByRole('button', { name: 'Juntos', exact: true }).click();
  await selA.selectOption({ index: 3 });
  await selB.selectOption({ index: 4 });
  await page.getByRole('button', { name: 'Separados', exact: true }).click();
  check(
    (await page.getByRole('button', { name: 'Remover regra' }).count()) === 2,
    'duas regras criadas',
  );

  // Contradição: o mesmo par junto e separado.
  await selA.selectOption({ index: 1 });
  await selB.selectOption({ index: 2 });
  await page.getByRole('button', { name: 'Separados', exact: true }).click();
  check((await page.locator('section[aria-label="Regras do sorteio"] [role="alert"]').count()) === 1, 'contradição mostra o erro');
  check(
    await page.locator('button', { hasText: /Sortear 2×5/ }).isDisabled(),
    'botão de sortear desabilitado com erro',
  );
  await page.getByRole('button', { name: 'Remover regra' }).last().click();
  check((await page.locator('section[aria-label="Regras do sorteio"] [role="alert"]').count()) === 0, 'erro some ao remover a regra');

  // --- Sorteia 2×5 -----------------------------------------------------------
  await page.locator('button', { hasText: /Sortear 2×5/ }).click();
  await page.waitForURL('**/resultado', { timeout: 5000 });
  await page.waitForTimeout(SPLASH_MS);

  console.log('resultado');
  // Os times são identificados por seleção da Copa (lib/teams.ts), não por
  // "Time 1"/"Time 2": o card é um <section> com a bandeira e o nome num <h2>.
  const teamCards = page.locator('section:has(h2)');
  check((await teamCards.count()) === 2, '2 times renderizam');

  const nomes = await teamCards.locator('h2').allInnerTexts();
  check(nomes.length === 2 && nomes[0] !== nomes[1], 'seleções distintas por time');
  check(
    nomes.every((n) => n.trim().length > 0),
    `seleções nomeadas (${nomes.join(' × ')})`,
  );
  check(
    (await page.locator('section li').count()) === 10,
    '10 jogadores nos times',
  );
  check(
    (await page.locator('button', { hasText: /Mandar pro grupo|Copiar pra WhatsApp/ }).count()) === 1,
    'botão de compartilhar presente',
  );

  const teamOf = async (name) => {
    const cards = await teamCards.all();
    for (let i = 0; i < cards.length; i++) {
      if ((await cards[i].locator('li', { hasText: name }).count()) > 0) return i;
    }
    return -1;
  };
  const [tj1, tj2, ta1, ta2] = [
    await teamOf(juntosA),
    await teamOf(juntosB),
    await teamOf(apartA),
    await teamOf(apartB),
  ];
  check(tj1 >= 0 && tj1 === tj2, 'par "juntos" caiu no mesmo time');
  check(ta1 >= 0 && ta2 >= 0 && ta1 !== ta2, 'par "separados" caiu em times diferentes');

  // --- Passar por /sorteio não pode apagar os times --------------------------
  // Regressão: a nav de baixo tem "Sorteio" e "Times" lado a lado, e o app
  // limpava o resultado ao montar /sorteio — quem fosse conferir a seleção
  // perdia os times que já tinham ido pro grupo.
  console.log('resultado sobrevive à navegação');
  const antes = await page.locator('section li').allInnerTexts();
  await page.locator('nav a[href="/sorteio"]').click();
  await page.waitForURL('**/sorteio', { timeout: 5000 });
  await page.locator('nav a[href="/resultado"]').click();
  await page.waitForURL('**/resultado', { timeout: 5000 });
  const depois = await page.locator('section li').allInnerTexts();
  check(depois.length === 10, 'times continuam lá depois de passar no sorteio');
  check(
    JSON.stringify(antes) === JSON.stringify(depois),
    'e são exatamente os mesmos times',
  );

  // --- Álbum -----------------------------------------------------------------
  const rosterSrc = readFileSync(new URL('../src/lib/roster.ts', import.meta.url), 'utf8');
  const rosterSize = (rosterSrc.match(/^\s*(?:\{ )?name: '/gm) ?? []).length;
  // --- Destaques -------------------------------------------------------------
  console.log('destaques');
  await page.goto(`http://localhost:${PORT}/destaques`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(SPLASH_MS);
  check(
    (await page.locator('main section article').count()) === rosterSize,
    `${rosterSize} cartas renderizam (todo o elenco)`,
  );
  check((await page.getByText('Caixeta').count()) >= 1, 'carta do Caixeta presente');
} catch (err) {
  console.error('FALHOU – erro inesperado:', err.message);
  failures++;
} finally {
  await browser.close();
  server.close();
}

if (failures > 0) {
  console.error(`\n${failures} verificação(ões) falharam.`);
  process.exit(1);
}
console.log('\nSmoke test completo: tudo passou.');
