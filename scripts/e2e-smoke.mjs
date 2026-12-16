/**
 * Smoke test do fluxo principal, contra o build estático em ./out:
 *
 *   seleciona 10 → recarrega (seleção sobrevive) → sorteia 2×5 →
 *   pacotinho abre, "Pular" → resultado com os clubes (batendo com o sorteio
 *   salvo) → recarregar não revela de novo → passar por /sorteio não apaga os
 *   times → re-sortear revela de novo (reload no meio, fim sozinho, reduzir
 *   movimento) → notícias renderizam.
 *
 * Uso:  npm run build && npm run test:e2e
 * Requer o Chromium do Playwright (uma vez): npx playwright install chromium
 */
import { chromium } from 'playwright';
import http from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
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
  // Payload RSC do export. Sem text/plain o Next desiste da navegação
  // client-side e recarrega a página (com splash); a Vercel serve assim.
  '.txt': 'text/plain',
  '.svg': 'image/svg+xml',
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

  // Tema claro "álbum": fundo creme e color-scheme light.
  const theme = await page.evaluate(() => ({
    scheme: getComputedStyle(document.documentElement).colorScheme,
    bg: getComputedStyle(document.body).backgroundColor,
  }));
  check(theme.scheme === 'light', 'tema claro (color-scheme: light)');
  check(theme.bg !== 'rgb(0, 0, 0)' && /^rgb\((2[0-5]\d)/.test(theme.bg), `fundo claro (${theme.bg})`);

  // --- Regras: juntos, separados e contradição --------------------------------
  console.log('regras');
  await page.getByRole('button', { name: 'Regras do sorteio' }).click();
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

  // --- Revelação em pacotinho ------------------------------------------------
  // Navegação client-side: a splash não volta, o pacote abre na hora.
  console.log('revelação');
  // Os times são identificados por clube do Brasileirão (lib/teams.ts), não por
  // "Time 1"/"Time 2": o card é um <section> com o nome num <h2>.
  const teamCards = page.locator('section:has(h2)');
  const reveal = page.getByRole('dialog', { name: 'Revelação do sorteio' });
  const skip = page.getByRole('button', { name: 'Pular', exact: true });
  const waitState = (loc, state, timeout) =>
    loc.waitFor({ state, timeout }).then(
      () => true,
      () => false,
    );
  check(await waitState(reveal, 'visible', 3000), 'pacotinho aparece depois do sorteio');
  check(await skip.isVisible(), '"Pular" visível no pacote');
  check((await teamCards.count()) === 0, 'times escondidos durante a revelação');
  // O pacote espera o toque: sem tocar, nada rasga sozinho.
  const pack = page.getByRole('button', { name: 'Abrir o pacotinho' });
  await page.waitForTimeout(2000);
  check(await pack.isVisible(), 'pacote continua fechado esperando o toque');
  check((await pack.isEnabled()), 'e dá pra tocar nele');
  // Toca: rasga e umas cartas caem; "Pular" continua lá.
  await pack.click();
  await page.waitForTimeout(1800);
  check(await reveal.isVisible(), 'revelação ainda em andamento');
  check(await skip.isVisible(), '"Pular" visível durante as cartas');
  await skip.click();
  check(await waitState(reveal, 'detached', 2000), '"Pular" leva ao resultado');

  console.log('resultado');
  check((await teamCards.count()) === 2, '2 times renderizam');

  const nomes = await teamCards.locator('h2').allInnerTexts();
  check(nomes.length === 2 && nomes[0] !== nomes[1], 'clubes distintos por time');
  check(
    nomes.every((n) => n.trim().length > 0),
    `clubes nomeados (${nomes.join(' × ')})`,
  );
  check(
    (await page.locator('section li').count()) === 10,
    '10 jogadores nos times',
  );
  check(
    (await page.locator('button', { hasText: /Mandar pro grupo|Copiar pra WhatsApp/ }).count()) === 0,
    'sem botão de mandar pro grupo',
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

  // A revelação é só apresentação: os times na tela são os do sorteio salvo,
  // na mesma ordem, jogador por jogador.
  const matchesSaved = async () => {
    const saved = await page.evaluate(() =>
      JSON.parse(sessionStorage.getItem('futcarrara:lastResult') ?? 'null'),
    );
    if (!saved || (await teamCards.count()) !== saved.teams.length) return false;
    for (let i = 0; i < saved.teams.length; i++) {
      const lis = await teamCards.nth(i).locator('li').allInnerTexts();
      const names = saved.teams[i].players.map((p) => p.name);
      if (lis.length !== names.length || !names.every((n, j) => lis[j].includes(n))) {
        return false;
      }
    }
    return true;
  };
  check(await matchesSaved(), 'times na tela batem com o sorteio salvo');

  const antesReload = await page.locator('section li').allInnerTexts();
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(SPLASH_MS);
  check((await reveal.count()) === 0, 'recarregar vai direto pro resultado');
  check(
    JSON.stringify(await page.locator('section li').allInnerTexts()) ===
      JSON.stringify(antesReload),
    'e mostra os mesmos times',
  );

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
  check((await reveal.count()) === 0, 'voltar pros times não revela de novo');

  // --- Sortear de novo: seed nova revela de novo -----------------------------
  console.log('sortear de novo');
  const resortear = async () => {
    await page.getByRole('button', { name: 'Sortear de novo' }).click();
    await page.getByRole('button', { name: 'Sortear', exact: true }).click();
  };

  // Recarregar no meio da revelação cai direto no resultado.
  await resortear();
  check(await waitState(reveal, 'visible', 2000), 're-sortear abre outro pacotinho');
  await page.waitForTimeout(800);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(SPLASH_MS);
  check((await reveal.count()) === 0, 'recarregar no meio da revelação vai pro resultado');
  check((await page.locator('section li').count()) === 10, 'com os 10 jogadores');
  check(await matchesSaved(), 'e os times do sorteio novo');

  // Sem pular: a revelação termina sozinha, dentro de ~10s.
  await resortear();
  check(await waitState(reveal, 'visible', 2000), 'pacotinho de novo');
  const t0 = Date.now();
  // Um pacote por time: toca em cada um até a revelação acabar.
  let packsOpened = 0;
  let sawMatchup = false;
  while (Date.now() - t0 < 22_000 && (await reveal.count()) > 0) {
    const openPack = page.getByRole('button', { name: 'Abrir o pacotinho' });
    if ((await openPack.count()) > 0 && (await openPack.isEnabled())) {
      await openPack.click().catch(() => {});
      packsOpened++;
      await page.waitForTimeout(700);
    } else {
      // O confronto fecha a revelação e espera o toque.
      const seeTeams = page.getByRole('button', { name: 'Ver os times' });
      if ((await seeTeams.count()) > 0) {
        await page.waitForTimeout(1500);
        sawMatchup = await seeTeams.isVisible();
        await seeTeams.click().catch(() => {});
      }
      await page.waitForTimeout(150);
    }
  }
  check(sawMatchup, 'confronto aparece no fim e espera o toque');
  check(packsOpened === 2, `um pacote por time (${packsOpened} abertos)`);
  const ended = (await reveal.count()) === 0;
  check(ended, `revelação termina depois do confronto (${Date.now() - t0}ms)`);
  check(await matchesSaved(), 'e cai no resultado certo');

  // "Reduzir movimento" do sistema: sem pacotinho, resultado direto.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await resortear();
  await page.waitForTimeout(300);
  check((await reveal.count()) === 0, 'com reduzir movimento, sem pacotinho');
  check(await matchesSaved(), 'e o resultado aparece direto');
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  // --- Carta grande ----------------------------------------------------------
  console.log('carta grande');
  await page.getByRole('button', { name: 'ver overall' }).click();
  await page.locator('section li button').first().click();
  const viewer = page.locator('dialog[open]');
  check(await viewer.isVisible(), 'tocar no jogador abre a carta');
  await page.getByRole('button', { name: 'Próxima carta' }).click();
  check(/2 de 10/.test(await viewer.innerText()), 'seta vai pra próxima');
  await page.keyboard.press('Escape');
  check((await viewer.count()) === 0, 'Esc fecha a carta');

  // --- Notícias --------------------------------------------------------------
  console.log('notícias');
  await page.goto(`http://localhost:${PORT}/noticias`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(SPLASH_MS);
  check((await page.locator('main article').count()) >= 1, 'notícias renderizam');
  const capasOk = await page.locator('main article img').evaluateAll((imgs) =>
    imgs.every((img) => img.complete && img.naturalWidth > 0),
  );
  check(capasOk, 'capas carregam');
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
