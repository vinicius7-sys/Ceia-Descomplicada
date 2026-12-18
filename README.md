# Ceia Descomplicada · página de vendas

Site estático (HTML, CSS e JavaScript puro, sem frameworks). Funciona em Netlify, Vercel, Cloudflare Pages ou qualquer hospedagem com cPanel.

## Arquivos

```
index.html                    página de vendas
politica-de-privacidade.html  política de privacidade (LGPD)
termos-de-uso.html            termos de uso e garantia de 7 dias
contato.html                  página de contato
css/style.css                 todo o visual (cores em :root no topo)
js/config.js                  TUDO o que você muda no dia a dia
js/main.js                    comportamento (não precisa mexer)
assets/                       imagens, favicon e imagem de compartilhamento
```

## Trocar preço, link, data, pixel ou vídeo

Abra `js/config.js`. Cada linha tem um comentário dizendo o que faz. Todos os preços da página saem dali.

| O que | Onde |
|---|---|
| Link do checkout | `CHECKOUT_URL` |
| Preço riscado, preço de hoje, parcelas | `PRECO_CHEIO`, `PRECO_PROMO`, `PARCELAS`, `VALOR_PARCELA` |
| Valor de cada livro e do bônus | `VALOR_LIVRO`, `VALOR_BONUS` |
| Fim da oferta | `DATA_LIMITE` (formato `2026-12-23T23:59:59-03:00`) |
| Meta Pixel | `PIXEL_ID` (só o número) |
| Vídeo de vendas | `VSL_URL` (link do YouTube) |
| Depoimentos | `TESTIMONIALS` (precisa de 3 ou mais, só reais) |
| Galeria "Espie por dentro" | `GALLERY` (até 6 imagens) |

Dois pontos que o config não alcança, porque robôs de busca e o WhatsApp não rodam JavaScript: a `meta description` e as tags `og:` no topo do `index.html` também citam o preço, e a imagem `assets/og-image.jpg` mostra o preço. Se mudar o preço, atualize também esses três.

A faixa vermelha do topo fica presa no alto da tela e conta o tempo até `DATA_LIMITE` ("Faltam 6 dias, 4h e 12min"), atualizando sozinha a cada minuto. O horário é sempre o de Brasília, seja qual for o fuso do aparelho de quem visita. No último dia, a parte dos dias some. Quando a oferta acaba, somem sozinhos a faixa inteira e o "válida até 23/12". O preço continua o do config: ajuste-o se a oferta mudar.

### Meta Pixel
Coloque o número em `PIXEL_ID`. A partir daí:
- aparece o aviso de cookies (Aceitar / Recusar);
- o Pixel só carrega depois do "Aceitar";
- eventos da página: só `PageView` ao carregar e `ViewContent` ao rolar 25% da página.
- `InitiateCheckout` e `Purchase` ficam com a Cakto, que manda os dois no checkout pelo navegador e pelo servidor. Não dispare esses eventos na página, senão eles contam em dobro.

Com `PIXEL_ID` vazio, nada é carregado e o aviso de cookies não aparece (não há cookie para pedir licença). Para mostrar o aviso sempre, use `BANNER_COOKIES: 'sempre'`.

### UTMs
Os botões da parte de cima da página (topo, vídeo de vendas, dor, "O que você recebe", "Espie por dentro", bônus e o botão fixo do celular) rolam até a caixa da oferta e param com o preço no meio da tela. Quem leva ao checkout é o botão da oferta, junto com o das perguntas frequentes e o do fim da página. A lista fica em `CTA_ATE_OFERTA` no config: tire um nome dela para aquele botão voltar a ir direto ao checkout.

Os botões que levam ao checkout abrem na mesma aba e repassam os parâmetros da URL da página (`utm_source`, `utm_campaign`, `fbclid` e qualquer outro) para o link do checkout.

## Trocar imagens

Coloque o arquivo novo em `assets/img/` com o MESMO nome do antigo. Formato recomendado: WebP.

| Imagem | Arquivo | Tamanho sugerido |
|---|---|---|
| Capas dos livros no topo (grade 3 x 2) | `hero-capas-720.webp`, `hero-capas-960.webp` e `hero-capas-1200.webp` | 720x622, 960x829 e 1200x1036 |
| Capas dos 5 livros | `livro-1-...webp` até `livro-5-...webp` | uns 380x520 |
| Bônus | `bonus-natal-sem-desperdicio-480.webp` | 480x744 |
| Compartilhamento (WhatsApp, Facebook) | `assets/og-image.jpg` | 1200x630 |
| Vídeos das receitas (seção logo após o topo) | `assets/video/receita-*.mp4` + capa `.jpg` com o mesmo nome | 360x640, vertical, sem som |

Os 3 vídeos aparecem lado a lado, no celular e no desktop. Eles só tocam quando a seção aparece na tela e pausam quando ela sai. Com "reduzir movimento" ligado no aparelho, ficam só as capas. Para trocar um vídeo, substitua o `.mp4` e o `.jpg` mantendo os nomes, ou ajuste os caminhos na seção "RECEITAS EM VÍDEO" do `index.html`.

Para converter JPG/PNG em WebP sem instalar nada: squoosh.app.

Galeria "Espie por dentro": é um carrossel com a página ativa no centro e as vizinhas menores dos lados (setas, pontos, arrastar com o dedo, setas do teclado, volta ao início depois da última). Clicar na página do centro abre ela ampliada. As imagens ficam em `assets/img/espie/` (retrato, 1100x1556) e a lista fica em `GALLERY` no config (até 6):

```js
GALLERY: [
  { src: 'assets/img/espie/espie-1-cardapio-economico.webp', largura: 1100, altura: 1556,
    alt: 'O que aparece na imagem, para quem usa leitor de tela',
    legenda: 'Livro 1 · Texto que aparece embaixo da página' }
]
```

Depoimentos (somente reais, com autorização da pessoa):

```js
TESTIMONIALS: [
  { nome: 'Nome', cidade: 'Cidade, UF', texto: 'O que ela disse.', foto: 'assets/img/depo-1.webp' }
]
```

### Placeholders
No seu computador (`localhost`), seções e imagens que faltam aparecem como caixas tracejadas vermelhas, para você ver onde entram. No site publicado elas somem e não deixam espaço em branco. Para ver como ficará publicado sem sair do computador, abra a página com `?modo=producao` no fim do endereço.

## Ver no seu computador

Dar dois cliques no `index.html` funciona. Para testar igual ao site no ar, rode na pasta:

```
npx http-server -p 5510
```

e abra http://localhost:5510

## Publicar

O site está na Vercel em `https://ceiadescomplicada-coral.vercel.app`, ligado ao repositório do GitHub: cada envio para a branch `main` atualiza o site sozinho. Se passar a usar um domínio próprio, procure `ENDEREÇO DO SITE` no topo do `index.html` e troque o endereço nas 4 linhas indicadas (elas montam a prévia do link no WhatsApp e no Facebook).

- **Netlify:** app.netlify.com → Add new site → Deploy manually → arraste a pasta `ceia-descomplicada`.
- **Cloudflare Pages:** dash.cloudflare.com → Workers & Pages → Create → Pages → Upload assets → arraste a pasta.
- **Vercel:** vercel.com/new → importe a pasta (ou rode `npx vercel` dentro dela).
- **HostGator (cPanel):** envie o conteúdo da pasta para `public_html` pelo Gerenciador de Arquivos ou por FTP.

Depois de publicar, rode o teste em pagespeed.web.dev com o endereço do site.

## Paleta e fontes

Cores tiradas da página atual (variáveis em `:root` no topo do `css/style.css`): papel #F8EBD0, creme dos cards #FFF9EB, texto #3A2B22, vinho #9C1B24 (botões e destaques), dourado #C79A3E / #E3BD6A, azul noite #1F3358, verde pinho #2F5A3A.

Fontes: **Lora** nos títulos, uma serifa de traço macio que soa acolhedora e confiável e mantém o clima da página atual. **Nunito** no texto, uma sans arredondada muito legível no celular mesmo em telas pequenas e à noite.
