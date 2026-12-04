// O endereco principal e acheeii.com. Quem chega pelo antigo moda.acheeii.com (anuncios, bio) e levado
// para a mesma pagina no novo, mantendo os parametros (utm). A API fica de fora, e o pages.dev nao muda.
export const onRequest: PagesFunction = async ({ request, next }) => {
  const url = new URL(request.url);
  if (url.hostname === 'moda.acheeii.com' && !url.pathname.startsWith('/api/')) {
    url.hostname = 'acheeii.com';
    return Response.redirect(url.toString(), 301);
  }
  return next();
};
