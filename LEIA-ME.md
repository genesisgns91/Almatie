# Almatiê Art — loja de artes digitais

Site: https://genesisgns91.github.io/Almatie/ (GitHub Pages, sem build: os arquivos são publicados como estão).

Faz parte do mesmo projeto que os mockups. A loja aponta para eles pelos botões da faixa rosa:
- Mockup 3D: https://genesisgns91.github.io/Mockup/
- Mockup 2D: https://genesisgns91.github.io/Mockup-2D/

Os botões da faixa podem ser trocados no painel (Personalização → Faixa). Os que estão no código só valem enquanto não houver botões salvos no painel.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `index.html` | Página da loja. Tem a política de segurança (CSP), que lista os únicos endereços externos permitidos. |
| `style.css` | Visual da loja **e** do painel do admin (o painel vem do Worker, mas usa estas classes). |
| `loja.js` | Vitrine, filtros, galeria, preços e ofertas. Também carrega o painel do admin a partir do Worker `almatie-site`. |
| `pix-checkout.js` | Carrinho, Pix e cartão. Conversa com o Worker `almatie-pagamentos`. |
| `firebase-config.js` | Conexão com o Firebase (projeto `almatie`). |
| `abertura.js` | Escolhe a animação de entrada: abertura completa na primeira vez que o app abre no celular; carregamento normal ao recarregar. |
| `sw.js` | Service worker: deixa o site instalável e funcionando offline. Ao mudar arquivos importantes, aumente o número em `CACHE_NAME`. |
| `manifest.json` | Nome, cores e ícones do app instalado. |
| `splash-logo.png` | Logo colorida do carregamento (ao recarregar a página). |
| `splash-a-branco.png`, `splash-nome-branco.png` | "A" e nome em branco usados na abertura do app no celular. O "A" começa com 137 px, 7 px abaixo do centro, igual ao da tela do Android (medido num print). |
| `icon-192.png`, `icon-512.png` | Ícones do app: quadrado arredondado #9E3B8C com o "A" branco (56% da largura). A mesma cor está em `background_color` no `manifest.json`, que o Android usa na tela antes da animação. **Sem ícones "maskable" de propósito**: com eles, alguns celulares (como Xiaomi) desenham uma linha em volta do ícone nessa tela. O preço disso é que o Android mostra o ícone da tela inicial dentro de uma placa branca. Se mudar o tamanho do "A" no ícone, ajuste também `.ab-a` no `style.css`, para a animação continuar começando igual à tela do Android. |
| `apple-touch-icon.png` | Ícone do app no iPhone. |
| `og-almatie.jpg` | Imagem que aparece quando o link da loja é compartilhado (WhatsApp, Instagram). |

## O que não fica neste repositório

- **Painel do admin (editor de anúncios):** é entregue pelo Worker `almatie-site` (conta almatie-stock) só depois do login do admin.
- **Pagamentos:** Worker `almatie-pagamentos`, que refaz no servidor as contas de preço.
- **Imagens das artes:** Cloudinary. **Anúncios e pedidos:** Firestore.

## Regra importante

O trecho entre `>>> INÍCIO OFERTAS` e `>>> FIM OFERTAS` em `loja.js` precisa ser igual ao do Worker de pagamentos (ele recalcula o preço cobrado). Não renomeie nem apague funções desse trecho, mesmo as que parecem sem uso.

## Contador de visitas (aparelhos diferentes por dia)

`loja.js` (função `contarVisita`) dá a cada aparelho um código aleatório guardado só no navegador e, uma vez por dia (horário de Brasília), anota esse código em `visitas/AAAA-MM-DD`. O painel (aba Pedidos e vendas) conta os códigos de cada dia. O aparelho em que o painel do admin já foi aberto não é contado.

Para funcionar, as regras do Firestore (projeto `almatie`, que também guarda o sistema de agendamentos) precisam deste trecho, logo depois do bloco `match /taxonomias/{id}`. Ele usa o mesmo controle de admin da loja (`isMaster()`, documento `masters/<UID do admin>`). Atenção: a coleção `acessos` já existe e é do sistema de agendamentos; a contagem usa `visitas`.

```
match /visitas/{dia} {
  allow read: if isMaster();
  allow create: if dia.matches('^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
    && request.resource.data.keys().hasOnly(['a'])
    && request.resource.data.a.size() == 1;
  allow update: if request.resource.data.keys().hasOnly(['a'])
    && request.resource.data.a.diff(resource.data.a).affectedKeys().size() == 1
    && request.resource.data.a.diff(resource.data.a).removedKeys().size() == 0;
}
```
