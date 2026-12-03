import type { Env } from '../lib/types';
import { itemVitrine } from '../lib/post';
import { CATEGORIAS } from '../lib/categorias';
import { embaralha, estoqueDaCategoria } from '../lib/estoque';

// GET /api/ofertas?cat=casa  (publico)
// Ate 20 produtos reais da categoria, em ordem sorteada a cada resposta.
const POR_RESPOSTA = 20;

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const slug = new URL(request.url).searchParams.get('cat') ?? '';
  const existe = Object.prototype.hasOwnProperty.call(CATEGORIAS, slug);
  const resposta = (itens: unknown[], status = 200) =>
    new Response(JSON.stringify({ itens }), {
      status,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': itens.length ? 'public, max-age=300' : 'no-store',
      },
    });
  if (!existe) return resposta([], 400);

  const produtos = await estoqueDaCategoria(env, slug);
  return resposta(embaralha(produtos).slice(0, POR_RESPOSTA).map(itemVitrine));
};
