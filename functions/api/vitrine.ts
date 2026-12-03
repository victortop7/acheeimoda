import type { Env } from '../lib/types';
import { itemVitrine, temDescontoReal } from '../lib/post';
import { embaralha, estoqueDaCategoria } from '../lib/estoque';

// GET /api/vitrine  (publico)
// 8 produtos reais para o carrossel da pagina inicial, 2 de cada uma de 4 categorias.
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const itens = [];
  for (const slug of ['casa', 'moda-feminina', 'pet', 'eletronicos']) {
    const produtos = embaralha(await estoqueDaCategoria(env, slug));
    const comDesconto = produtos.filter(temDescontoReal);
    itens.push(...(comDesconto.length >= 2 ? comDesconto : produtos).slice(0, 2).map(itemVitrine));
  }
  return new Response(JSON.stringify({ itens }), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': itens.length ? 'public, max-age=300' : 'no-store',
    },
  });
};
