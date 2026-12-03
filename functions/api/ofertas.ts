import type { Env } from '../lib/types';
import { shopeeQuery, type ProdutoShopee } from '../lib/shopee';
import { itemVitrine } from '../lib/post';
import { CATEGORIAS, EXCLUIR_VITRINE, type Categoria } from '../lib/categorias';

// GET /api/ofertas?cat=casa  (publico)
// Ate 20 produtos reais da categoria. O estoque de cada categoria e renovado na Shopee a cada 6 horas,
// e a cada resposta sai uma selecao embaralhada dele.
const HORAS = 6;
const POR_RESPOSTA = 20;
const NO_ESTOQUE = 60;
const CAMPOS = 'itemId productName price priceMin priceMax priceDiscountRate ratingStar sales imageUrl productLink offerLink';

function embaralha<T>(lista: T[]): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function buscar(env: Env, cat: Categoria): Promise<ProdutoShopee[]> {
  const vistos = new Set<number>();
  const nomes = new Set<string>();
  const bons: ProdutoShopee[] = [];
  const primeira = 1 + Math.floor(Math.random() * 3); // muda o ponto de partida para renovar os produtos
  for (const pagina of [primeira, primeira + 1]) {
    for (const busca of cat.buscas) {
      try {
        const d = await shopeeQuery<{ productOfferV2: { nodes: ProdutoShopee[] } }>(
          env,
          `{ productOfferV2(${busca}, listType:0, sortType:2, page:${pagina}, limit:50){ nodes{ ${CAMPOS} } } }`,
          4
        );
        for (const p of d.productOfferV2.nodes) {
          const comeco = p.productName.toLowerCase().slice(0, 22); // evita varios anuncios quase iguais
          if (vistos.has(p.itemId) || nomes.has(comeco) || EXCLUIR_VITRINE.test(p.productName)) continue;
          if (parseFloat(p.ratingStar) < 4.6 || p.sales < cat.vendasMinimas || !p.offerLink || !p.imageUrl) continue;
          vistos.add(p.itemId);
          nomes.add(comeco);
          bons.push(p);
        }
      } catch {
        // a Shopee oscila: segue com as outras buscas
      }
    }
  }
  return embaralha(bons).slice(0, NO_ESTOQUE);
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const slug = new URL(request.url).searchParams.get('cat') ?? '';
  const cat = Object.prototype.hasOwnProperty.call(CATEGORIAS, slug) ? CATEGORIAS[slug] : null;
  const resposta = (itens: unknown[], status = 200) =>
    new Response(JSON.stringify({ itens }), {
      status,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': itens.length ? 'public, max-age=300' : 'no-store',
      },
    });
  if (!cat) return resposta([], 400);

  try {
    await env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS vitrine_cat (cat TEXT PRIMARY KEY, json TEXT NOT NULL, atualizado_em TEXT NOT NULL)`
    ).run();
    const salvo = await env.DB.prepare(
      `SELECT json, atualizado_em >= datetime('now', '-${HORAS} hours') AS fresco FROM vitrine_cat WHERE cat = ?`
    )
      .bind(slug)
      .first<{ json: string; fresco: number }>();
    let produtos: ProdutoShopee[] = salvo ? (JSON.parse(salvo.json) as ProdutoShopee[]) : [];

    if (!salvo || !salvo.fresco) {
      const novos = await buscar(env, cat);
      // So troca o estoque se a busca veio completa; senao mantem o anterior
      if (novos.length >= 15 || novos.length > produtos.length) {
        produtos = novos;
        await env.DB.prepare(
          `INSERT INTO vitrine_cat (cat, json, atualizado_em) VALUES (?, ?, datetime('now'))
           ON CONFLICT(cat) DO UPDATE SET json = excluded.json, atualizado_em = excluded.atualizado_em`
        )
          .bind(slug, JSON.stringify(produtos))
          .run();
      }
    }

    return resposta(embaralha(produtos).slice(0, POR_RESPOSTA).map(itemVitrine));
  } catch {
    return resposta([]);
  }
};
