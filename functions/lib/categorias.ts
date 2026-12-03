// Categorias da pagina /ofertas. Cada uma diz onde buscar na Shopee.
export interface Categoria {
  nome: string;
  buscas: string[]; // argumentos do productOfferV2 (categoria ou palavra-chave)
  vendasMinimas: number;
  excluir?: RegExp; // filtro extra so desta categoria
}

export const CATEGORIAS: Record<string, Categoria> = {
  'moda-feminina': { nome: 'Moda feminina', buscas: ['productCatId:100017'], vendasMinimas: 500, excluir: /(body|meia|pijam|dormir|fio dental|infantil|masculin|beb[eê])/i },
  'moda-masculina': { nome: 'Moda masculina', buscas: ['productCatId:100011'], vendasMinimas: 500, excluir: /(cueca|meia|pijam|infantil|feminin|beb[eê])/i },
  casa: { nome: 'Casa', buscas: ['productCatId:100636'], vendasMinimas: 500 },
  pet: { nome: 'Pet', buscas: ['productCatId:100631'], vendasMinimas: 500 },
  eletronicos: { nome: 'Eletrônicos', buscas: ['productCatId:100013', 'productCatId:100535'], vendasMinimas: 500 },
  'impressao-3d': { nome: 'Impressão 3D', buscas: ['keyword:"impressora 3d"', 'keyword:"impressão 3d"'], vendasMinimas: 50 },
};

// Fora da vitrine: itens de teste/avaria e produtos que costumam dar problema em anuncio (intimos, adultos, remedios)
export const EXCLUIR_VITRINE =
  /(teste|avaria|desapego|sensual|er[oó]tic|sex|sutiã|sutia|calcinha|cinta|modelador|emagrec|adesivo.*seio|lingerie|rem[eé]dio|medicament|verm[ií]fug|carrapat|pulga|suplement|vape|arma)/i;

// Quanto cada categoria aparece no grupo (casa e moda feminina sao o carro-chefe)
export const PESO_NO_GRUPO: Record<string, number> = {
  casa: 3,
  'moda-feminina': 3,
  pet: 1.5,
  eletronicos: 1.5,
  'moda-masculina': 1,
  'impressao-3d': 0.4,
};

// Frases de abertura neutras, sem promessa sobre o produto (moda feminina usa as proprias, por tipo de peca)
export const GANCHOS_CATEGORIA: Record<string, string[]> = {
  casa: ['ACHADO PRA SUA CASA', 'OLHA ESSE ITEM PRA CASA', 'PRA DEIXAR A CASA DO SEU JEITO', 'CASA E COZINHA: ACHADO DO DIA', 'MAIS UM ACHADO PRO SEU LAR'],
  'moda-masculina': ['ACHADO DE MODA MASCULINA', 'PRA RENOVAR O GUARDA-ROUPA DELE', 'MODA MASCULINA: OLHA ESSE', 'IDEIA DE PRESENTE PRA ELE', 'MAIS UM ACHADO PRA ELES'],
  pet: ['ACHADO PRO SEU PET', 'QUEM TEM PET, OLHA ESSE', 'PRA CUIDAR DO SEU BICHINHO', 'CANTINHO PET: ACHADO DO DIA', 'MAIS UM ACHADO PRA CÃES E GATOS'],
  eletronicos: ['ACHADO DE TECNOLOGIA', 'OLHA ESSE ELETRÔNICO', 'PRA QUEM CURTE TECNOLOGIA', 'ACESSÓRIO ELETRÔNICO DO DIA', 'MAIS UM ACHADO PRO SEU CELULAR OU SETUP'],
  'impressao-3d': ['PRA QUEM IMPRIME EM 3D', 'ACHADO DE IMPRESSÃO 3D', 'OLHA ESSE PRO SEU PROJETO 3D', 'CANTINHO MAKER: ACHADO DO DIA'],
};
