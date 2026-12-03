import type { Env } from '../../lib/types';
import { autorizado, json } from '../../lib/auth';
import type { ProdutoShopee } from '../../lib/shopee';
import { escolheGancho, montaTexto, temDescontoReal, tipoDe } from '../../lib/post';
import { GANCHOS_CATEGORIA, PESO_NO_GRUPO } from '../../lib/categorias';
import { embaralha, estoqueDaCategoria } from '../../lib/estoque';
import { agoraSP, ritmoDoDia } from '../../lib/horario';

// Ordem sorteada das categorias, respeitando o peso de cada uma
function ordemSorteada(evitar: string[]): string[] {
  return Object.entries(PESO_NO_GRUPO)
    .filter(([slug]) => !evitar.includes(slug))
    .map(([slug, peso]) => ({ slug, chave: Math.pow(Math.random(), 1 / peso) }))
    .sort((a, b) => b.chave - a.chave)
    .map((x) => x.slug);
}

// POST /api/post/proximo
// Escolhe o proximo produto de moda feminina (que ainda nao foi postado) e devolve o texto pronto.
// Quem envia ao WhatsApp e o n8n; depois do envio ele chama /api/post/confirmar.
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!autorizado(request, env)) return json({ error: 'Unauthorized' }, 401);
  try {
    // Trava de seguranca: nunca passa do teto do dia (inclui testes manuais)
    const { dia } = agoraSP();
    const { teto } = ritmoDoDia(dia);
    const hoje = await env.DB.prepare(
      `SELECT COUNT(*) AS total FROM posts WHERE date(criado_em, '-3 hours') = ?`
    )
      .bind(dia)
      .first<{ total: number }>();
    if ((hoje?.total ?? 0) >= teto) {
      return json({ ok: false, motivo: `limite diario de ${teto} posts atingido` }, 200);
    }

    const vistosRes = await env.DB.prepare(
      `SELECT item_id FROM posts WHERE criado_em >= datetime('now', '-30 days')`
    ).all<{ item_id: number }>();
    const vistos = new Set<number>(vistosRes.results.map((r) => r.item_id));

    // "tipo" guarda a categoria do post: as duas ultimas ficam de fora do sorteio para variar
    const recentesRes = await env.DB.prepare(`SELECT tipo FROM posts ORDER BY id DESC LIMIT 2`).all<{ tipo: string }>();
    const recentes = recentesRes.results.map((r) => r.tipo);

    let escolhido: ProdutoShopee | undefined;
    let categoria = '';
    let sobraram = 0;
    // Se a categoria sorteada estiver sem produto novo, tenta outra (no maximo 3, por causa do tempo da chamada)
    for (const slug of ordemSorteada(recentes).slice(0, 3)) {
      const novos = embaralha(await estoqueDaCategoria(env, slug)).filter((p) => !vistos.has(p.itemId));
      if (novos.length === 0) continue;
      // Prefere os que tem desconto real informado pela Shopee (o post sai com DE/POR)
      escolhido = novos.find(temDescontoReal) ?? novos[0];
      categoria = slug;
      sobraram = novos.length - 1;
      break;
    }
    // Erro 502: o n8n repete a chamada
    if (!escolhido) return json({ ok: false, error: 'sem produto novo no momento' }, 502);

    const gancho =
      categoria === 'moda-feminina'
        ? escolheGancho(tipoDe(escolhido.productName), escolhido.itemId)
        : GANCHOS_CATEGORIA[categoria][escolhido.itemId % GANCHOS_CATEGORIA[categoria].length];
    const texto = montaTexto(escolhido, gancho);

    await env.DB.prepare(`INSERT INTO posts (item_id, nome, tipo, preco, status) VALUES (?, ?, ?, ?, 'reservado')`)
      .bind(escolhido.itemId, escolhido.productName.slice(0, 200), categoria, escolhido.price)
      .run();

    return json({
      ok: true,
      itemId: escolhido.itemId,
      tipo: categoria,
      restantesNoEstoque: sobraram,
      texto,
      imagem: escolhido.imageUrl,
      link: escolhido.offerLink,
    });
  } catch (err) {
    return json({ ok: false, error: err instanceof Error ? err.message : 'Erro interno' }, 502);
  }
};
