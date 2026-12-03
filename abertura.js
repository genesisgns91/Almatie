// Abertura do app (celular): roda antes de a página aparecer, para escolher qual animação mostrar.
// - Primeira abertura da sessão no celular (ou app instalado): animação completa da marca.
// - Recarregar a página: o carregamento de sempre (logo com o anel girando).
// Fica num arquivo separado porque a política de segurança da página (CSP) bloqueia scripts escritos dentro do HTML.
(function () {
  try {
    var celular = window.matchMedia('(max-width: 820px)').matches ||
      window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    var semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!celular || semMovimento || sessionStorage.getItem('almatie-abertura')) return;
    sessionStorage.setItem('almatie-abertura', '1');
    document.documentElement.classList.add('abertura');
    // barra de status do celular na cor da abertura (volta ao normal quando a loja aparece; ver loja.js)
    var barra = document.querySelector('meta[name="theme-color"]');
    if (barra) { barra.setAttribute('data-normal', barra.getAttribute('content')); barra.setAttribute('content', '#9E3B8C'); }
  } catch (e) { /* navegador sem sessionStorage (modo privado antigo): fica o carregamento normal */ }
})();
