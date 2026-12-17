/* Ceia Descomplicada · comportamento da página (JS puro, sem bibliotecas) */
(function () {
  'use strict';
  var CFG = window.CEIA_CONFIG || {};
  var doc = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var params = new URLSearchParams(location.search);
  var reduz = matchMedia('(prefers-reduced-motion: reduce)');

  doc.classList.add('js');

  /* ---------- Modo dev x produção ---------- */
  var modo = params.get('modo') || CFG.MODO || 'auto';
  var DEV = modo === 'dev' || (modo === 'auto' && (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$|\.localhost$|\.test$/.test(location.hostname)));

  /* ---------- Preços: uma única fonte de verdade (config.js) ---------- */
  var nbsp = ' ';
  function reais(v) {
    return 'R$' + nbsp + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  var precos = {
    cheio: reais(CFG.PRECO_CHEIO),
    promo: reais(CFG.PRECO_PROMO),
    parcelas: CFG.PARCELAS + 'x de ' + reais(CFG.VALOR_PARCELA),
    livro: reais(CFG.VALOR_LIVRO),
    bonus: reais(CFG.VALOR_BONUS),
    teto: 'R$' + nbsp + Math.ceil(CFG.PRECO_PROMO / 10) * 10
  };
  $$('[data-preco]').forEach(function (el) {
    var v = precos[el.getAttribute('data-preco')];
    if (v) el.textContent = v;
  });
  $$('[data-qtd-livros]').forEach(function (el) { el.textContent = CFG.QTD_LIVROS; });
  if (CFG.EMAIL_CONTATO) $$('[data-email]').forEach(function (el) {
    el.textContent = CFG.EMAIL_CONTATO; el.href = 'mailto:' + CFG.EMAIL_CONTATO;
  });

  /* ---------- Botões de compra: checkout + UTMs da página ---------- */
  var checkout = (function () {
    try {
      var u = new URL(CFG.CHECKOUT_URL);
      params.forEach(function (v, k) {
        if (k !== 'modo' && !u.searchParams.has(k)) u.searchParams.set(k, v);
      });
      return u.toString();
    } catch (e) { return CFG.CHECKOUT_URL; }
  })();
  /* Os botões de CTA_ATE_OFERTA (config) levam até a caixa da oferta; só os
     outros vão direto ao checkout. Sem JavaScript, todos vão ao checkout. */
  var ateOferta = Array.isArray(CFG.CTA_ATE_OFERTA) ? CFG.CTA_ATE_OFERTA : [];
  var caixaOferta = $('#oferta .oferta__caixa');
  $$('a[data-cta]').forEach(function (a) {
    if (caixaOferta && ateOferta.indexOf(a.getAttribute('data-cta')) > -1) {
      a.href = '#oferta';
      a.addEventListener('click', function (ev) { ev.preventDefault(); vaiParaOferta(); });
    } else {
      a.href = checkout;
    }
  });
  // Para com o preço no meio da tela: itens, valor total, preço e botão de compra à vista
  function vaiParaOferta() {
    var alvo = $('.oferta__preco', caixaOferta) || caixaOferta;
    alvo.scrollIntoView({ behavior: reduz.matches ? 'auto' : 'smooth', block: 'center' });
    var bt = $('a[data-cta="oferta"]', caixaOferta);
    if (bt) bt.focus({ preventScroll: true }); // quem navega pelo teclado já cai no botão de compra
  }

  /* ---------- Prazo da oferta: contagem na faixa do topo ----------
     DATA_LIMITE traz o fuso de Brasília (-03:00), então o fim é o mesmo instante
     para qualquer visitante, seja qual for o fuso do aparelho. A contagem muda
     na virada de cada minuto; quando a oferta acaba, a faixa some. */
  var limite = Date.parse(CFG.DATA_LIMITE);
  var faixa = $('[data-faixa]');
  var faltaEl = $('[data-falta]');
  var ultimoTexto = '';
  var timerPrazo;
  if (!isNaN(limite)) {
    try {
      var diaMes = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' }).format(limite);
      $$('[data-prazo-data]').forEach(function (el) { el.textContent = diaMes; });
    } catch (e) {}
  }
  function textoFalta(ms) {
    var min = Math.max(1, Math.floor(ms / 60000));
    var d = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60), m = min % 60;
    return (d ? d + (d === 1 ? ' dia, ' : ' dias, ') : '') + h + 'h e ' + m + 'min';
  }
  function encerra() {
    doc.classList.add('oferta-encerrada');
    if (faixa) faixa.hidden = true;
  }
  function tique() {
    clearTimeout(timerPrazo);
    var falta = limite - Date.now();
    if (!(falta > 0)) { encerra(); return; }
    var t = textoFalta(falta);
    if (faltaEl && t !== ultimoTexto) {
      ultimoTexto = t;
      var forte = document.createElement('strong');
      forte.textContent = t;
      faltaEl.replaceChildren('Faltam ', forte, '.');
    }
    timerPrazo = setTimeout(tique, (falta % 60000 || 60000) + 50); // logo depois da virada do minuto
  }
  if (isNaN(limite)) { encerra(); }
  else {
    tique();
    // Abas em segundo plano atrasam os timers: ao voltar, recalcula na hora
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tique(); });
  }

  /* ---------- Placeholders de imagem: só no modo dev ---------- */
  function semImagem(fig) {
    if (!fig) return;
    if (DEV) {
      var ph = document.createElement('div');
      ph.className = 'ph';
      ph.textContent = 'Falta a imagem: ' + (fig.getAttribute('data-ph') || 'imagem') + ' (este aviso só aparece no seu computador)';
      fig.replaceChildren(ph);
    } else {
      fig.hidden = true;
    }
  }
  $$('[data-ph] img').forEach(function (img) {
    var fig = img.closest('[data-ph]');
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) semImagem(fig);
    img.addEventListener('error', function () { semImagem(fig); }, { once: true });
  });
  function avisoDev(secao, texto) {
    if (!DEV) return;
    var box = document.createElement('div');
    box.className = 'ph ph-secao';
    box.textContent = texto;
    secao.hidden = false;
    $('.conteiner', secao).appendChild(box);
  }

  /* ---------- VSL (YouTube sem cookies, carregado só no clique) ---------- */
  var vslUrl = (CFG.VSL_URL || '').trim();
  if (vslUrl) {
    var secVsl = $('#video'), quadro = $('[data-vsl]');
    var m = vslUrl.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    secVsl.hidden = false;
    if (m) {
      var id = m[1];
      var capa = document.createElement('button');
      capa.type = 'button'; capa.className = 'vsl__capa'; capa.setAttribute('aria-label', 'Assistir ao vídeo');
      capa.innerHTML = '<img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" decoding="async"><span class="vsl__play"><svg aria-hidden="true"><use href="#i-play"/></svg></span>';
      capa.addEventListener('click', function () {
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
        f.title = 'Vídeo da Ceia Descomplicada';
        f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        quadro.replaceChildren(f);
      });
      quadro.appendChild(capa);
    } else {
      var f2 = document.createElement('iframe');
      f2.src = vslUrl; f2.loading = 'lazy'; f2.title = 'Vídeo da Ceia Descomplicada';
      f2.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f2.allowFullscreen = true;
      quadro.appendChild(f2);
    }
  }

  /* ---------- Espie por dentro (GALLERY): carrossel em vitrine ----------
     Página ativa no centro, vizinhas menores dos lados. Setas, pontos, swipe,
     teclado (setas) e volta ao início depois da última. Sem autoplay. */
  var gal = Array.isArray(CFG.GALLERY) ? CFG.GALLERY.slice(0, 6) : [];
  var secGal = $('#espie');
  var car = $('[data-galeria]');
  var itensGal = gal.filter(function (g) { return g && (g.src || DEV); });
  if (itensGal.length && car) {
    montaCarrossel(itensGal);
  } else {
    avisoDev(secGal, 'Seção "Espie por dentro": adicione até 6 imagens em GALLERY no arquivo js/config.js. Vazia, ela fica escondida no site publicado.');
  }

  function montaCarrossel(itens) {
    var trilho = $('[data-trilho]', car), pontos = $('[data-pontos]', car), anuncio = $('[data-anuncio]', car);
    var janela = $('.carrossel__janela', car);
    var lupa = $('[data-lupa]'), lupaImg = $('[data-lupa-img]'), lupaLeg = $('[data-lupa-legenda]');
    var slides = [], atual = 0, arrastou = false;

    itens.forEach(function (g, i) {
      var s = { g: g, el: document.createElement('figure'), bt: document.createElement('button') };
      s.el.className = 'slide';
      s.el.setAttribute('role', 'group');
      s.el.setAttribute('aria-roledescription', 'slide');
      s.bt.type = 'button'; s.bt.className = 'slide__abrir';
      if (g.src) {
        var img = document.createElement('img');
        if (i > 0) img.loading = 'lazy'; // antes do src, para valer
        img.decoding = 'async'; img.draggable = false;
        img.width = g.largura || 1100; img.height = g.altura || 1556;
        img.alt = g.alt || g.legenda || 'Página de dentro de um dos livros';
        img.src = g.src;
        img.addEventListener('error', function () { tiraSlide(s); }, { once: true });
        s.bt.appendChild(img);
      } else {
        var ph = document.createElement('div'); ph.className = 'ph';
        ph.textContent = 'Falta a imagem: ' + (g.legenda || 'página de dentro');
        s.bt.appendChild(ph);
      }
      s.el.appendChild(s.bt);
      if (g.legenda) {
        var cap = document.createElement('figcaption'); cap.textContent = g.legenda; s.el.appendChild(cap);
      }
      s.bt.addEventListener('click', function (ev) {
        if (arrastou) { ev.preventDefault(); return; }
        var n = slides.indexOf(s);
        if (n === atual) abreLupa(s); else if (n > -1) vai(n);
      });
      trilho.appendChild(s.el);
      slides.push(s);
    });

    function desenhaPontos() {
      pontos.replaceChildren();
      slides.forEach(function (s, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.setAttribute('aria-label', 'Ir para a página ' + (i + 1));
        b.addEventListener('click', function () { vai(i); });
        pontos.appendChild(b);
      });
    }

    function vai(n, silencioso) {
      var t = slides.length;
      if (!t) return;
      atual = ((n % t) + t) % t;
      var pulam = [];
      slides.forEach(function (s, i) {
        var o = i - atual;
        if (o > t / 2) o -= t; else if (o < -t / 2) o += t;
        // Quem dá a volta (do fim para o começo) troca de lado sem atravessar a tela
        if (s.o !== undefined && Math.abs(o - s.o) > t / 2) { s.el.style.transition = 'none'; pulam.push(s.el); }
        s.o = o;
        s.el.style.setProperty('--o', o);
        s.el.classList.toggle('ativo', o === 0);
        s.el.classList.toggle('longe', Math.abs(o) > 1);
        s.el.setAttribute('aria-label', (i + 1) + ' de ' + t);
        s.el.setAttribute('aria-hidden', String(o !== 0));
        s.bt.tabIndex = o === 0 ? 0 : -1;
        s.bt.setAttribute('aria-label', 'Ampliar a página: ' + (s.g.alt || s.g.legenda || ''));
        var im = $('img', s.el);
        if (im && Math.abs(o) <= 1) im.loading = 'eager'; // vizinhas já carregadas antes de chegar nelas
      });
      if (pulam.length) { void trilho.offsetWidth; pulam.forEach(function (el) { el.style.transition = ''; }); }
      $$('button', pontos).forEach(function (b, i) {
        if (i === atual) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
      if (!silencioso) anuncio.textContent = (slides[atual].g.legenda || 'Página ' + (atual + 1)) + ', ' + (atual + 1) + ' de ' + t;
    }

    function tiraSlide(s) {
      if (DEV) {
        var ph = document.createElement('div'); ph.className = 'ph';
        ph.textContent = 'Falta a imagem: ' + (s.g.src || 'página de dentro') + ' (aviso só no seu computador)';
        s.bt.replaceChildren(ph);
        return;
      }
      var n = slides.indexOf(s);
      if (n < 0) return;
      slides.splice(n, 1); s.el.remove();
      if (!slides.length) { secGal.hidden = true; return; }
      desenhaPontos();
      vai(Math.min(atual, slides.length - 1), true);
    }

    function abreLupa(s) {
      if (!s.g.src || !lupa || typeof lupa.showModal !== 'function') return;
      lupaImg.src = s.g.src;
      lupaImg.alt = s.g.alt || s.g.legenda || '';
      lupaLeg.textContent = s.g.legenda || '';
      lupa.showModal();
      doc.classList.add('lupa-aberta');
    }
    if (lupa) {
      lupa.addEventListener('close', function () { doc.classList.remove('lupa-aberta'); });
      lupa.addEventListener('click', function (e) { if (e.target === lupa) lupa.close(); });
      $('[data-lupa-fechar]', lupa).addEventListener('click', function () { lupa.close(); });
    }

    $('[data-ant]', car).addEventListener('click', function () { vai(atual - 1); });
    $('[data-prox]', car).addEventListener('click', function () { vai(atual + 1); });
    car.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); vai(atual - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); vai(atual + 1); }
    });

    // Arrastar com o dedo (ou o mouse): a página acompanha e troca ao soltar
    var x0 = null, dx = 0, ponteiro = null;
    janela.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      x0 = e.clientX; dx = 0; ponteiro = e.pointerId; arrastou = false;
    });
    janela.addEventListener('pointermove', function (e) {
      if (x0 === null || e.pointerId !== ponteiro) return;
      dx = e.clientX - x0;
      if (!arrastou && Math.abs(dx) > 8) {
        arrastou = true; car.classList.add('arrastando');
        try { janela.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (arrastou) trilho.style.setProperty('--arraste', dx + 'px');
    });
    function solta() {
      if (x0 === null) return;
      x0 = null;
      car.classList.remove('arrastando');
      trilho.style.setProperty('--arraste', '0px');
      if (!arrastou) return;
      var limite = Math.min(70, janela.clientWidth * 0.15);
      if (dx < -limite) vai(atual + 1); else if (dx > limite) vai(atual - 1);
      setTimeout(function () { arrastou = false; }, 0); // engole o clique que vem junto do arraste
    }
    janela.addEventListener('pointerup', solta);
    janela.addEventListener('pointercancel', solta);

    desenhaPontos();
    vai(0, true);
    secGal.hidden = false;
  }

  /* ---------- Depoimentos (TESTIMONIALS, só com 3 ou mais) ---------- */
  var depos = Array.isArray(CFG.TESTIMONIALS) ? CFG.TESTIMONIALS.filter(function (t) { return t && t.nome && t.texto; }) : [];
  var secDepo = $('#depoimentos');
  if (depos.length >= 3) {
    var lista = $('[data-depoimentos]');
    depos.slice(0, 6).forEach(function (t) {
      var li = document.createElement('li'); li.className = 'depo revela';
      var topo = document.createElement('div'); topo.className = 'depo__topo';
      if (t.foto) {
        var im = document.createElement('img');
        im.className = 'depo__foto'; im.src = t.foto; im.alt = ''; im.width = 52; im.height = 52; im.loading = 'lazy';
        im.addEventListener('error', function () { im.remove(); }, { once: true });
        topo.appendChild(im);
      }
      var quem = document.createElement('div');
      var nome = document.createElement('p'); nome.className = 'depo__nome'; nome.textContent = t.nome;
      quem.appendChild(nome);
      if (t.cidade) { var cid = document.createElement('p'); cid.className = 'depo__cidade'; cid.textContent = t.cidade; quem.appendChild(cid); }
      topo.appendChild(quem);
      var txt = document.createElement('p'); txt.textContent = t.texto;
      li.appendChild(topo); li.appendChild(txt);
      lista.appendChild(li);
    });
    secDepo.hidden = false;
  } else {
    avisoDev(secDepo, 'Seção de depoimentos: aparece quando houver 3 ou mais depoimentos REAIS em TESTIMONIALS no arquivo js/config.js. Até lá, fica escondida no site publicado.');
  }

  /* ---------- FAQ (acordeão acessível) ---------- */
  $$('[data-faq] button[aria-expanded]').forEach(function (b) {
    b.addEventListener('click', function () {
      var aberto = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!aberto));
      b.closest('.faq__item').classList.toggle('aberto', !aberto);
    });
  });

  /* ---------- Entradas ao rolar + animações só na tela ---------- */
  var temIO = 'IntersectionObserver' in window;
  function revelaTudo() { $$('.revela').forEach(function (el) { el.classList.add('in', 'pronto'); }); }
  if (temIO && !reduz.matches) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('in');
        io.unobserve(el);
        setTimeout(function () { el.classList.add('pronto'); }, 1200); // aposenta o escalonamento
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.revela').forEach(function (el) { io.observe(el); });
  } else { revelaTudo(); }

  // O varal do "Como funciona" acende quando aparece
  var varal = $('[data-varal]');
  if (varal) {
    if (temIO && !reduz.matches) {
      var ioV = new IntersectionObserver(function (ents) {
        if (ents[0].isIntersecting) { varal.classList.add('aceso'); ioV.disconnect(); }
      }, { threshold: 0.35 });
      ioV.observe(varal);
    } else { varal.classList.add('aceso'); }
  }

  // Liga as animações em loop só nas seções visíveis
  var vivos = $$('.hero, .vsl, .oferta, .final, .garantia');
  if (temIO) {
    var ioVivo = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { e.target.classList.toggle('vivo', e.isIntersecting); });
    });
    vivos.forEach(function (s) { ioVivo.observe(s); });
  } else { vivos.forEach(function (s) { s.classList.add('vivo'); }); }
  document.addEventListener('visibilitychange', function () {
    document.body.classList.toggle('pausado', document.hidden);
  });

  // Movimento reduzido ligado com a página aberta: tudo vai para o estado final
  reduz.addEventListener && reduz.addEventListener('change', function (e) {
    if (e.matches) { revelaTudo(); if (varal) varal.classList.add('aceso'); }
  });

  /* ---------- Receitas em vídeo: tocam só quando aparecem na tela ----------
     Sem autoplay no HTML: quem está no topo não baixa os vídeos à toa.
     Com "reduzir movimento" ligado, ficam só as capas. */
  var videos = $$('[data-receitas] video');
  function ajustaVideo(v) {
    if (!reduz.matches && !document.hidden && v.getAttribute('data-visivel') === '1') {
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    } else if (!v.paused) {
      v.pause();
      if (reduz.matches) v.load(); // volta para a capa
    }
  }
  if (videos.length && temIO) {
    var ioVid = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        e.target.setAttribute('data-visivel', e.isIntersecting ? '1' : '0');
        ajustaVideo(e.target);
      });
    }, { threshold: 0.35 });
    videos.forEach(function (v) { ioVid.observe(v); });
    document.addEventListener('visibilitychange', function () { videos.forEach(ajustaVideo); });
    reduz.addEventListener && reduz.addEventListener('change', function () { videos.forEach(ajustaVideo); });
  }

  /* ---------- Contador animado do valor total ---------- */
  var alvo = $('[data-contar]');
  if (alvo && temIO && !reduz.matches) {
    var ioC = new IntersectionObserver(function (ents) {
      if (!ents[0].isIntersecting) return;
      ioC.disconnect();
      var fim = Number(CFG.PRECO_CHEIO), t0 = performance.now(), dur = 900;
      (function passo(now) {
        var p = Math.min(1, (now - t0) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        alvo.textContent = reais(fim * e);
        if (p < 1) requestAnimationFrame(passo); else alvo.textContent = precos.cheio;
      })(t0);
    }, { threshold: 0.9 });
    ioC.observe(alvo);
  }

  /* ---------- Botão fixo no celular ---------- */
  var fixo = $('[data-fixo]');
  if (fixo && temIO) {
    var estado = { passouHero: false, oferta: false, rodape: false };
    var linkFixo = $('a', fixo);
    function atualizaFixo() {
      var mostra = estado.passouHero && !estado.oferta && !estado.rodape;
      if (fixo.classList.contains('mostra') === mostra) return;
      fixo.classList.toggle('mostra', mostra);
      fixo.setAttribute('aria-hidden', String(!mostra));
      linkFixo.tabIndex = mostra ? 0 : -1;
    }
    new IntersectionObserver(function (ents) {
      var e = ents[0];
      estado.passouHero = !e.isIntersecting && e.boundingClientRect.top < 0;
      atualizaFixo();
    }).observe($('#cta-principal') || $('.hero'));
    new IntersectionObserver(function (ents) { estado.oferta = ents[0].isIntersecting; atualizaFixo(); }).observe($('#oferta'));
    new IntersectionObserver(function (ents) { estado.rodape = ents[0].isIntersecting; atualizaFixo(); }).observe($('#rodape'));
  }

  /* ---------- Cookies (LGPD) + Meta Pixel ---------- */
  var CHAVE = 'ceia_cookies';
  var escolha = null;
  try { escolha = localStorage.getItem(CHAVE); } catch (e) {}
  var pixelId = String(CFG.PIXEL_ID || '').trim();
  var banner = $('[data-cookies]');
  var precisaBanner = CFG.BANNER_COOKIES === 'sempre' || !!pixelId;

  function carregaPixel() {
    if (!pixelId || window.fbq) return;
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', pixelId);
    window.fbq('track', 'PageView');
    var visto = false;
    function aos25() {
      if (visto) return;
      var h = document.documentElement.scrollHeight - innerHeight;
      if (h > 0 && scrollY / h >= 0.25) {
        visto = true;
        window.fbq('track', 'ViewContent', { content_name: 'Ceia Descomplicada', value: CFG.PRECO_PROMO, currency: 'BRL' });
        removeEventListener('scroll', aos25);
      }
    }
    addEventListener('scroll', aos25, { passive: true });
    aos25();
  }

  $$('a[data-cta]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      if (!window.fbq || a.getAttribute('href').charAt(0) === '#') return;
      window.fbq('track', 'InitiateCheckout', { value: CFG.PRECO_PROMO, currency: 'BRL' });
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button !== 0) return;
      ev.preventDefault();
      setTimeout(function () { location.href = a.href; }, 300); // dá tempo do evento sair
    });
  });

  function ajustaCookieH() {
    var h = banner && !banner.hidden ? banner.offsetHeight + 24 : 0;
    doc.style.setProperty('--cookie-h', h + 'px');
  }
  function fechaBanner(valor) {
    try { localStorage.setItem(CHAVE, valor); } catch (e) {}
    banner.hidden = true; ajustaCookieH();
    if (valor === 'aceito') carregaPixel();
  }
  if (escolha === 'aceito') carregaPixel();
  else if (!escolha && precisaBanner && banner) {
    banner.hidden = false;
    ajustaCookieH();
    addEventListener('resize', ajustaCookieH, { passive: true });
    $('[data-cookies-aceitar]', banner).addEventListener('click', function () { fechaBanner('aceito'); });
    $('[data-cookies-recusar]', banner).addEventListener('click', function () { fechaBanner('recusado'); });
  }
})();
