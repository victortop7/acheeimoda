// Categorias da pagina /ofertas. Cada uma diz onde buscar na Shopee.
export interface Categoria {
  nome: string;
  buscas: string[]; // argumentos do productOfferV2 (categoria ou palavra-chave)
  vendasMinimas: number;
}

export const CATEGORIAS: Record<string, Categoria> = {
  'moda-feminina': { nome: 'Moda feminina', buscas: ['productCatId:100017'], vendasMinimas: 500 },
  'moda-masculina': { nome: 'Moda masculina', buscas: ['productCatId:100011'], vendasMinimas: 500 },
  casa: { nome: 'Casa', buscas: ['productCatId:100636'], vendasMinimas: 500 },
  pet: { nome: 'Pet', buscas: ['productCatId:100631'], vendasMinimas: 500 },
  eletronicos: { nome: 'Eletrônicos', buscas: ['productCatId:100013', 'productCatId:100535'], vendasMinimas: 500 },
  'impressao-3d': { nome: 'Impressão 3D', buscas: ['keyword:"impressora 3d"', 'keyword:"impressão 3d"'], vendasMinimas: 50 },
};

// Fora da vitrine: itens de teste/avaria e produtos que costumam dar problema em anuncio (intimos, adultos, remedios)
export const EXCLUIR_VITRINE =
  /(teste|avaria|desapego|sensual|er[oó]tic|sex|sutiã|sutia|calcinha|cinta|modelador|emagrec|adesivo.*seio|lingerie|rem[eé]dio|medicament|verm[ií]fug|carrapat|pulga|suplement|vape|arma)/i;
