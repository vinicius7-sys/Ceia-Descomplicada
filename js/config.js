/*
  CONFIGURAÇÃO DA PÁGINA · Ceia Descomplicada
  Este é o único arquivo que você precisa mexer para trocar preços, link,
  data da oferta, pixel, vídeo, depoimentos e galeria.
  Todos os preços da página saem daqui. Use ponto como separador decimal (19.90).
*/
window.CEIA_CONFIG = {
  // Link do checkout. Todos os botões de compra levam para ele.
  CHECKOUT_URL: 'https://pay.cakto.com.br/esxdv9w_1405594',

  // Preços
  PRECO_CHEIO: 99.80,      // valor total riscado (5 livros + bônus)
  PRECO_PROMO: 19.90,      // preço de hoje
  PARCELAS: 4,             // número de parcelas no cartão
  VALOR_PARCELA: 5.63,     // valor de cada parcela
  QTD_LIVROS: 5,
  VALOR_LIVRO: 17.98,      // valor individual de cada livro
  VALOR_BONUS: 9.90,       // valor do bônus

  // Fim da oferta de Natal (horário de Brasília, -03:00).
  // A faixa do topo conta o tempo até aqui. Depois desse horário somem a faixa
  // e os textos "válida até".
  DATA_LIMITE: '2026-12-23T23:59:59-03:00',

  // Meta Pixel. Deixe vazio para não carregar nada.
  // Preenchido, ele só carrega depois que a visitante clicar em "Aceitar" no aviso de cookies.
  PIXEL_ID: '1013088781859604',

  // Vídeo de vendas (YouTube). Vazio = a seção de vídeo não aparece.
  // Exemplos aceitos: https://www.youtube.com/watch?v=XXXX ou https://youtu.be/XXXX
  VSL_URL: '',

  // E-mail de contato (aparece no rodapé e nas páginas legais).
  EMAIL_CONTATO: 'ceiadescomplicada@gmail.com',

  // Depoimentos REAIS. A seção só aparece com 3 ou mais.
  // Formato: { nome: 'Ana', cidade: 'Recife, PE', texto: '...', foto: 'assets/img/depo-ana.webp' }
  // A foto é opcional.
  TESTIMONIALS: [],

  // "Espie por dentro": até 6 páginas dos livros, mostradas num carrossel. Vazio = seção oculta.
  // Formato: { src: 'arquivo.webp', alt: 'o que aparece na imagem', legenda: 'texto embaixo', largura: 1100, altura: 1556 }
  GALLERY: [
    { src: 'assets/img/espie/espie-1-cardapio-economico.webp', largura: 1100, altura: 1556,
      alt: 'Página do Cardápio Econômico com foto do frango e custo total de R$ 184,60',
      legenda: 'Livro 1 · Cardápio Econômico para 8 pessoas, com custo total' },
    { src: 'assets/img/espie/espie-2-coxa-sobrecoxa.webp', largura: 1100, altura: 1556,
      alt: 'Página da receita de coxa e sobrecoxa na laranja com batatas',
      legenda: 'Livro 2 · Receita completa da coxa e sobrecoxa com batatas' },
    { src: 'assets/img/espie/espie-3-pave.webp', largura: 1100, altura: 1556,
      alt: 'Página da receita de pavê clássico de Natal',
      legenda: 'Livro 3 · Pavê clássico de Natal' },
    { src: 'assets/img/espie/espie-4-bruschetta.webp', largura: 1100, altura: 1556,
      alt: 'Página da receita de bruschetta de tomate',
      legenda: 'Livro 4 · Bruschetta de tomate' },
    { src: 'assets/img/espie/espie-5-bingo.webp', largura: 1100, altura: 1556,
      alt: 'Página com duas cartelas do Bingo da Família para imprimir',
      legenda: 'Livro 5 · Bingo da Família pronto para imprimir' },
    { src: 'assets/img/espie/espie-6-bonus-cardapio.webp', largura: 1100, altura: 1556,
      alt: 'Página do bônus com o cardápio dos dias 25 e 26',
      legenda: 'Bônus · Cardápio pronto das sobras para os dias 25 e 26' }
  ],

  // Botões que rolam até a caixa da oferta (preço e botão de compra) em vez de ir
  // direto ao checkout. Vale o nome do data-cta de cada botão no index.html.
  // Quem não está na lista vai direto ao checkout: o botão da própria oferta,
  // o das perguntas frequentes e o do fim da página.
  CTA_ATE_OFERTA: ['hero', 'vsl', 'dor', 'recebe', 'galeria', 'bonus', 'fixo'],

  // Aviso de cookies: 'auto' mostra só quando há Pixel; 'sempre' mostra sempre.
  BANNER_COOKIES: 'auto',

  // 'auto' = placeholders de imagem aparecem só no seu computador (localhost).
  // 'producao' ou 'dev' forçam um dos modos.
  MODO: 'auto'
};
