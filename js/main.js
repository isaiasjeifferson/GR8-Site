(function () {
  var WHATSAPP = '5512992314827';
  // Quando o link do catálogo estiver pronto, coloque aqui. Enquanto vazio,
  // os botões de catálogo abrem o WhatsApp pedindo o catálogo.
  var CATALOG_URL = '';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function wa(text) {
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text);
  }

  /* Catálogo */
  $$('[data-catalog]').forEach(function (a) {
    a.href = CATALOG_URL || wa('Olá! Vim pelo site da GR8 Equipamentos e gostaria de receber o catálogo.');
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* Menu mobile */
  var burger = $('.burger'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });

  /* Entrada no scroll, com escalonamento entre irmãos */
  var rvs = $$('.rv');
  rvs.forEach(function (el) {
    var sibs = $$(':scope > .rv', el.parentNode);
    el.style.setProperty('--i', Math.min(sibs.indexOf(el), 6));
  });
  function reveal(el) {
    el.classList.add('in');
    // depois da entrada, libera o elemento para as transições de hover
    setTimeout(function () { el.classList.remove('rv', 'in'); el.style.removeProperty('--i'); }, 1500);
  }
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.remove('rv'); });
  }

  /* Luz que acompanha o ponteiro nos cards */
  $$('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* Accordion */
  $$('.acc__item button').forEach(function (b) {
    b.addEventListener('click', function () {
      var item = b.parentNode, open = !item.classList.contains('open');
      $$('.acc__item.open').forEach(function (o) {
        o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', false);
      });
      item.classList.toggle('open', open);
      b.setAttribute('aria-expanded', open);
    });
  });

  /* Cards "tipo de pedido" pré-selecionam o formulário */
  var tipo = $('#tipo');
  $$('[data-tipo]').forEach(function (b) {
    b.addEventListener('click', function () {
      tipo.value = b.dataset.tipo;
      $('#orcamento').scrollIntoView({ behavior: 'smooth' });
    });
  });
  $$('[data-tipo-link]').forEach(function (a) {
    a.addEventListener('click', function () { tipo.value = a.dataset.tipoLink; });
  });

  /* Formulários -> mensagem no WhatsApp */
  var TITLES = { orcamento: 'ORÇAMENTO', revenda: 'REVENDEDOR' };
  $$('form[data-wa]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('.form__err', form), bad = null;
      $$('[required]', form).forEach(function (f) {
        var invalid = !f.value.trim();
        f.classList.toggle('is-invalid', invalid);
        f.setAttribute('aria-invalid', invalid);
        if (invalid && !bad) bad = f;
      });
      err.hidden = !bad;
      if (bad) { bad.focus(); return; }

      var data = {}, order = [];
      Array.prototype.forEach.call(form.elements, function (f) {
        if (!f.name || !f.value.trim()) return;
        if (f.type === 'checkbox' && !f.checked) return;
        if (!data[f.name]) { data[f.name] = []; order.push(f.name); }
        data[f.name].push(f.value.trim());
      });
      var lines = ['Olá! Vim pelo site da GR8 Equipamentos e preenchi o formulário de ' + TITLES[form.dataset.wa] + '.', ''];
      order.forEach(function (k) { lines.push('*' + k + ':* ' + data[k].join(', ')); });
      var link = document.createElement('a');
      link.href = wa(lines.join('\n'));
      link.target = '_blank';
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      link.remove();
    });
  });

  $('#ano').textContent = new Date().getFullYear();

  /* ---------- Ilustrações dos cards ---------- */

  // Lote: quadradinhos que enchem + contador
  var lot = $('.lot'), lotN = $('[data-lot]');
  for (var i = 0; i < 36; i++) lot.appendChild(document.createElement('i'));
  var cells = $$('i', lot);
  async function lotLoop() {
    for (;;) {
      for (var n = 0; n < cells.length; n++) {
        cells[n].classList.add('on');
        lotN.textContent = (n + 1) * 2;
        await sleep(85);
      }
      await sleep(2200);
      cells.forEach(function (c) { c.classList.remove('on'); });
      lotN.textContent = 0;
      await sleep(700);
    }
  }

  // Personalizado: troca a cor da gravação
  var plate = $('.plate'), sw = $$('.swatches i');
  async function plateLoop() {
    for (var k = 0; ; k = (k + 1) % sw.length) {
      sw.forEach(function (s, j) { s.classList.toggle('on', j === k); });
      plate.style.setProperty('--pc', sw[k].style.getPropertyValue('--c'));
      await sleep(2600);
    }
  }

  /* ---------- Demonstração do celular ---------- */
  var stage = $('#gr8-mobile-animation');
  var sForm = $('.scr--form', stage), sChat = $('.scr--chat', stage);
  var typed = $$('[data-type]', stage), chips = $$('[data-chip]', stage), pay = $('[data-pay]', stage);
  var sBtn = $('.scr__btn', stage), bubbles = $$('[data-b]', stage), typing = $('[data-typing]', stage);
  var n1 = $('.notif--1', stage), n2 = $('.notif--2', stage);

  async function type(el) {
    var txt = el.dataset.type, box = el.parentNode;
    box.classList.add('is-typing');
    for (var c = 1; c <= txt.length; c++) { el.textContent = txt.slice(0, c); await sleep(70); }
    await sleep(250);
    box.classList.remove('is-typing');
  }
  async function bubble(el) {
    if (el !== typing) typing.classList.remove('on', 'show');
    else el.parentNode.insertBefore(el, bubbles.filter(function (b) { return !b.classList.contains('show'); })[0] || null);
    el.classList.add('show');
    await sleep(30);
    el.classList.add('on');
  }
  function phoneReset() {
    typed.forEach(function (t) { t.textContent = ''; });
    $$('.on', stage).forEach(function (x) { x.classList.remove('on'); });
    $$('.show', stage).forEach(function (x) { x.classList.remove('show'); });
    sChat.classList.remove('is-on');
    sForm.classList.remove('is-off');
    sForm.classList.add('is-on');
  }
  async function phoneLoop() {
    for (;;) {
      phoneReset();
      await sleep(900);
      await type(typed[0]);
      await type(typed[1]);
      for (var c = 0; c < chips.length; c++) { chips[c].classList.add('on'); await sleep(420); }
      pay.classList.add('on');
      await sleep(700);
      sBtn.classList.add('press');
      await sleep(320);
      sBtn.classList.remove('press');
      await sleep(300);
      sForm.classList.remove('is-on'); sForm.classList.add('is-off');
      sChat.classList.add('is-on');
      await sleep(500);
      await bubble(bubbles[0]);
      n1.classList.add('on');
      await sleep(1100);
      await bubble(typing);
      await sleep(1500);
      typing.classList.remove('on', 'show');
      await bubble(bubbles[1]);
      await sleep(1000);
      await bubble(typing);
      await sleep(1300);
      typing.classList.remove('on', 'show');
      await bubble(bubbles[2]);
      n2.classList.add('on');
      await sleep(4200);
    }
  }
  function phoneStatic() {
    typed.forEach(function (t) { t.textContent = t.dataset.type; });
    sForm.classList.remove('is-on');
    sChat.classList.add('is-on');
    bubbles.forEach(function (b) { b.classList.add('show', 'on'); });
    n1.classList.add('on'); n2.classList.add('on');
  }

  /* ---------- Demonstração do pedido ---------- */
  var od = $('#gr8-pedido-animation');
  var CATS = {
    Halteres: [['Halteres 2 a 10 kg', '5 pares'], ['Halteres 12 a 30 kg', '10 pares'], ['Halteres 32 a 50 kg', '10 pares']],
    Anilhas: [['Anilhas 5 kg', '8 un.'], ['Anilhas 10 kg', '8 un.'], ['Anilhas 20 kg', '12 un.']],
    Barras: [['Barra reta montada', '4 un.'], ['Barra W montada', '2 un.']],
    Torres: [['Torre vertical para halteres', '2 un.'], ['Rack horizontal', '1 un.']],
    Kits: [['Kit academia em casa', '1 un.'], ['Kit studio', '1 un.']]
  };
  // roteiro: [categoria, índice do item]
  var SCRIPT = [['Halteres', 1], ['Anilhas', 2], ['Torres', 0]];
  var odItems = $('[data-od-items]', od), odSum = $('[data-od-sum]', od), odTitle = $('[data-od-title]', od);
  var odEmpty = $('[data-od-empty]', od), odTotal = $('[data-od-total]', od), odPay = $('[data-od-pay]', od);
  var odSend = $('[data-od-send]', od), cursor = $('[data-od-cursor]', od), toast = $('[data-od-toast]', od);

  function renderCat(cat) {
    $$('[data-cat]', od).forEach(function (b) { b.classList.toggle('is-on', b.dataset.cat === cat); });
    odTitle.textContent = cat;
    odItems.innerHTML = '';
    CATS[cat].forEach(function (it, idx) {
      var li = document.createElement('li');
      li.innerHTML = '<div class="od__thumb"></div><span></span><small></small><div class="od__add">+</div>';
      li.children[1].textContent = it[0];
      li.children[2].textContent = it[1];
      odItems.appendChild(li);
      setTimeout(function () { li.classList.add('on'); }, 60 + idx * 90);
    });
  }
  async function moveTo(el) {
    var a = od.getBoundingClientRect(), b = el.getBoundingClientRect();
    cursor.style.transform = 'translate(' + (b.left - a.left + b.width / 2 - 4) + 'px,' + (b.top - a.top + b.height / 2 - 2) + 'px)';
    await sleep(900);
    cursor.classList.remove('click');
    void cursor.offsetWidth;
    cursor.classList.add('click');
    await sleep(260);
  }
  function addLine(it) {
    odEmpty.hidden = true;
    var li = document.createElement('li');
    li.innerHTML = '<span></span><b></b>';
    li.children[0].textContent = it[0];
    li.children[1].textContent = it[1];
    odSum.appendChild(li);
    odTotal.textContent = odSum.children.length;
  }
  function odReset() {
    odSum.innerHTML = ''; odEmpty.hidden = false; odTotal.textContent = 0;
    odPay.classList.remove('on'); toast.classList.remove('on');
    renderCat('Halteres');
  }
  async function odLoop() {
    for (;;) {
      odReset();
      await sleep(1200);
      for (var s = 0; s < SCRIPT.length; s++) {
        var cat = SCRIPT[s][0], idx = SCRIPT[s][1];
        if (s > 0) {
          await moveTo($('[data-cat="' + cat + '"]', od));
          renderCat(cat);
          await sleep(650);
        }
        var li = odItems.children[idx];
        await moveTo($('.od__add', li));
        li.classList.add('added');
        addLine(CATS[cat][idx]);
        await sleep(700);
      }
      await moveTo(odPay);
      odPay.classList.add('on');
      await sleep(600);
      await moveTo(odSend);
      odSend.classList.add('press');
      await sleep(300);
      odSend.classList.remove('press');
      toast.classList.add('on');
      await sleep(3600);
    }
  }
  function odStatic() {
    odReset();
    SCRIPT.forEach(function (s) { addLine(CATS[s[0]][s[1]]); });
    odPay.classList.add('on');
    cursor.hidden = true;
  }

  /* Inicia cada animação quando entra na tela */
  function whenVisible(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var o = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { o.disconnect(); fn(); }
    }, { threshold: 0.2 });
    o.observe(el);
  }
  if (reduced) {
    phoneStatic(); odStatic();
    cells.forEach(function (c) { c.classList.add('on'); }); lotN.textContent = 72;
    sw[0].classList.add('on');
  } else {
    phoneLoop();
    renderCat('Halteres');
    whenVisible(od, odLoop);
    whenVisible(lot, lotLoop);
    whenVisible(plate, plateLoop);
  }
})();
