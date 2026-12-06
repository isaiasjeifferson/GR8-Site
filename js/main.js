(function () {
  var WHATSAPP = '5512992314827';
  // Quando o link do catálogo estiver pronto, coloque aqui. Enquanto vazio,
  // os botões de catálogo abrem o WhatsApp pedindo o catálogo.
  var CATALOG_URL = '';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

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

  /* Menus suspensos próprios (substituem o visual nativo do navegador) */
  var selN = 0;
  function closeAll(except) {
    $$('.sel.open').forEach(function (o) {
      if (o !== except) { o.classList.remove('open'); $('.sel__btn', o).setAttribute('aria-expanded', false); }
    });
  }
  $$('.form select').forEach(function (sel) {
    var label = sel.parentNode, id = 'sel' + (++selN);
    var field = document.createElement('div');
    field.className = 'field';
    var cap = document.createElement('span');
    cap.id = id + '-l';
    cap.textContent = label.firstChild.textContent.trim();
    field.appendChild(cap);
    field.appendChild(sel);
    label.replaceWith(field);
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', true);

    var box = document.createElement('div'); box.className = 'sel';
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sel__btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', false);
    btn.setAttribute('aria-labelledby', id + '-l ' + id + '-v');
    var val = document.createElement('span'); val.id = id + '-v';
    btn.appendChild(val);
    var list = document.createElement('ul');
    list.className = 'sel__list'; list.setAttribute('role', 'listbox'); list.setAttribute('aria-labelledby', id + '-l');
    var opts = [];
    Array.prototype.forEach.call(sel.options, function (o, i) {
      if (!o.value) return;
      var li = document.createElement('li');
      li.setAttribute('role', 'option'); li.tabIndex = -1; li.textContent = o.textContent; li.dataset.i = i;
      list.appendChild(li); opts.push(li);
    });
    box.appendChild(btn); box.appendChild(list); field.appendChild(box);
    sel._btn = btn;

    function sync() {
      var o = sel.options[sel.selectedIndex];
      val.textContent = o.textContent;
      btn.classList.toggle('is-empty', !o.value);
      opts.forEach(function (li) { li.setAttribute('aria-selected', +li.dataset.i === sel.selectedIndex); });
    }
    function open(state) {
      closeAll(box);
      box.classList.toggle('open', state);
      btn.setAttribute('aria-expanded', state);
      if (state) (list.querySelector('[aria-selected=true]') || opts[0]).focus();
    }
    function choose(li) {
      sel.selectedIndex = +li.dataset.i;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      open(false); btn.focus();
    }
    sel.addEventListener('change', function () { sync(); sel.classList.remove('is-invalid'); });
    btn.addEventListener('click', function () { open(!box.classList.contains('open')); });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(true); }
    });
    list.addEventListener('click', function (e) { var li = e.target.closest('li'); if (li) choose(li); });
    list.addEventListener('keydown', function (e) {
      var i = opts.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); opts[Math.min(i + 1, opts.length - 1)].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); opts[Math.max(i - 1, 0)].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); opts[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); opts[opts.length - 1].focus(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i > -1) choose(opts[i]); }
      else if (e.key === 'Escape') { open(false); btn.focus(); }
      else if (e.key === 'Tab') { open(false); }
    });
    sync();
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.sel')) closeAll(); });

  /* Equipamentos de interesse: abas por categoria */
  $$('.equip').forEach(function (eq) {
    var groups = $$('.equip__group', eq), sum = $('[data-equip-sum]', eq);
    var tabs = document.createElement('div');
    tabs.className = 'equip__tabs'; tabs.setAttribute('role', 'tablist');
    eq.insertBefore(tabs, groups[0]);
    var btns = groups.map(function (g, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = g.dataset.group;
      b.addEventListener('click', function () { show(i); });
      tabs.appendChild(b);
      return b;
    });
    function show(i) {
      groups.forEach(function (g, j) { g.hidden = j !== i; btns[j].setAttribute('aria-selected', j === i); });
    }
    function count() {
      var all = [];
      groups.forEach(function (g, j) {
        var n = $$(':checked', g);
        var em = $('em', btns[j]);
        if (n.length) { if (!em) { em = document.createElement('em'); btns[j].appendChild(em); } em.textContent = n.length; }
        else if (em) em.remove();
        n.forEach(function (c) { all.push(c.value); });
      });
      sum.hidden = !all.length;
      sum.textContent = 'Selecionados: ' + all.join(', ');
    }
    eq.addEventListener('change', count);
    show(0);
  });

  /* Campos obrigatórios: inputs comuns e grupos de opções */
  var REQ = '[required], fieldset[data-required]';
  function isEmpty(f) { return f.tagName === 'FIELDSET' ? !f.querySelector(':checked') : !f.value.trim(); }
  function focusOf(f) { return f._btn || (f.tagName === 'FIELDSET' ? f.querySelector('input') : f); }

  /* Formulários em etapas */
  $$('form[data-wa]').forEach(function (form) {
    var steps = $$('.step', form);
    if (steps.length < 2) return;
    var nav = $('.form__nav', form), submit = $('[type=submit]', nav), err = $('.form__err', form);
    var head = document.createElement('div');
    head.className = 'steps-head';
    head.innerHTML = '<div class="steps-head__row"><p class="steps-head__title" tabindex="-1"></p><span class="steps-head__n"></span></div><div class="steps-bar" aria-hidden="true"></div>';
    var title = $('.steps-head__title', head), num = $('.steps-head__n', head), bar = $('.steps-bar', head);
    steps.forEach(function () { bar.appendChild(document.createElement('i')); });
    form.insertBefore(head, steps[0]);
    var back = document.createElement('button');
    back.type = 'button'; back.className = 'btn btn--line'; back.textContent = 'Voltar';
    var next = document.createElement('button');
    next.type = 'button'; next.className = 'btn btn--lime'; next.textContent = 'Continuar';
    nav.insertBefore(back, submit); nav.insertBefore(next, submit);
    var cur = 0;
    function show(i, focus) {
      cur = i;
      steps.forEach(function (st, j) { st.hidden = j !== i; bar.children[j].classList.toggle('on', j <= i); });
      title.textContent = steps[i].dataset.title;
      num.textContent = 'Etapa ' + (i + 1) + ' de ' + steps.length;
      back.hidden = i === 0;
      next.hidden = i === steps.length - 1;
      submit.hidden = i !== steps.length - 1;
      err.hidden = true;
      if (focus) title.focus();
    }
    function check(st) {
      var bad = null;
      $$(REQ, st).forEach(function (f) {
        var invalid = isEmpty(f);
        f.classList.toggle('is-invalid', invalid);
        f.setAttribute('aria-invalid', invalid);
        if (invalid && !bad) bad = f;
      });
      err.hidden = !bad;
      if (bad) focusOf(bad).focus();
      return !bad;
    }
    next.addEventListener('click', function () { if (check(steps[cur])) show(cur + 1, true); });
    back.addEventListener('click', function () { show(cur - 1, true); });
    form._goTo = function (field) { show(steps.indexOf(field.closest('.step'))); };
    show(0);
  });

  /* O aviso de erro some assim que o campo é preenchido */
  $$('form[data-wa]').forEach(function (form) {
    function clear(e) {
      var fs = e.target.closest('fieldset.is-invalid');
      if (fs && fs.querySelector(':checked')) { fs.classList.remove('is-invalid'); fs.removeAttribute('aria-invalid'); }
      if (!e.target.value || !e.target.value.trim()) return;
      e.target.classList.remove('is-invalid');
      e.target.removeAttribute('aria-invalid');
      if (!$('.is-invalid', form)) $('.form__err', form).hidden = true;
    }
    form.addEventListener('input', clear);
    form.addEventListener('change', clear);
  });

  /* Formulários -> mensagem no WhatsApp */
  var TITLES = { orcamento: 'ORÇAMENTO', revenda: 'REVENDEDOR' };
  $$('form[data-wa]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('.form__err', form), bad = null;
      $$(REQ, form).forEach(function (f) {
        var invalid = isEmpty(f);
        f.classList.toggle('is-invalid', invalid);
        f.setAttribute('aria-invalid', invalid);
        if (invalid && !bad) bad = f;
      });
      err.hidden = !bad;
      if (bad) { if (form._goTo) { form._goTo(bad); err.hidden = false; } focusOf(bad).focus(); return; }

      var data = {}, order = [];
      Array.prototype.forEach.call(form.elements, function (f) {
        if (!f.name || !f.value.trim()) return;
        if ((f.type === 'checkbox' || f.type === 'radio') && !f.checked) return;
        if (!data[f.name]) { data[f.name] = []; order.push(f.name); }
        data[f.name].push(f.value.trim());
      });
      // dados de contato primeiro, depois o pedido
      var first = ['Nome', 'WhatsApp', 'Empresa', 'Cidade/UF', 'Segmento', 'Projeto'];
      order.sort(function (x, y) {
        var a = first.indexOf(x), b = first.indexOf(y);
        return (a < 0 ? 99 : a) - (b < 0 ? 99 : b);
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

  /* Carrossel */
  $$('[data-carousel]').forEach(function (c) {
    var track = $('.carousel__track', c), items = $$('li', track), count = $('.carousel__count', c);
    var prev = $('[data-dir="-1"]', c), next = $('[data-dir="1"]', c);
    function current() {
      var x = track.scrollLeft, best = 0;
      items.forEach(function (li, i) { if (li.offsetLeft - items[0].offsetLeft <= x + 8) best = i; });
      return best;
    }
    function update() {
      var end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      count.textContent = (end ? items.length : current() + 1) + ' / ' + items.length;
      prev.disabled = track.scrollLeft < 4;
      next.disabled = end;
    }
    function go(d) {
      // Avança até o primeiro item que ainda não aparece inteiro, para que um
      // card largo entre de uma vez em vez de ir aparecendo aos pedaços.
      var x = track.scrollLeft, w = track.clientWidth, base = items[0].offsetLeft, i = -1, k;
      if (d > 0) {
        for (k = 0; k < items.length; k++) {
          if (items[k].offsetLeft - base + items[k].offsetWidth > x + w + 4) { i = k; break; }
        }
        if (i < 0) i = items.length - 1;
        if (items[i].offsetLeft - base <= x + 4) i = Math.min(items.length - 1, current() + 1);
      } else {
        for (k = 0; k < items.length; k++) {
          if (items[k].offsetLeft - base >= x - w - 4) { i = k; break; }
        }
        if (i < 0 || items[i].offsetLeft - base >= x - 4) i = Math.max(0, current() - 1);
      }
      track.scrollTo({ left: items[i].offsetLeft - base, behavior: 'smooth' });
    }
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    update();
  });

  /* Carregamento em etapas
     1) hero: fotos, capas e vídeos do topo entram primeiro;
     2) depois que a página abriu, as capas dos carrosséis entram em fila;
     3) cada vídeo só é baixado quando aparece na tela. */
  function setPoster(v) {
    if (!v.hasAttribute('data-poster')) return;
    v.poster = v.getAttribute('data-poster'); v.removeAttribute('data-poster');
  }
  var hasIO = 'IntersectionObserver' in window;
  if (hasIO) {
    var pio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { setPoster(e.target); pio.unobserve(e.target); } });
    }, { rootMargin: '600px 400px' });
    $$('video[data-poster]').forEach(function (v) { pio.observe(v); });
  }
  function posterQueue() {
    var q = $$('video[data-poster]'), i = 0;
    (function next() { if (i >= q.length) return; setPoster(q[i++]); setTimeout(next, 120); })();
  }
  function afterLoad(fn) {
    if (document.readyState === 'complete') setTimeout(fn, 600);
    else window.addEventListener('load', function () { setTimeout(fn, 600); });
  }
  afterLoad(posterQueue);

  /* Vídeos: tocam só na tela; se a rede travar, tentam de novo */
  function startVideo(v) {
    v._want = true; setPoster(v);
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    clearTimeout(v._t);
    v._t = setTimeout(function () {
      if (!v._want || v.readyState >= 2) return;
      v._tries = (v._tries || 0) + 1;
      if (v._tries <= 3) { v.load(); startVideo(v); }
    }, 5000);
  }
  function stopVideo(v) { v._want = false; clearTimeout(v._t); v.pause(); }
  var vids = $$('video[data-autoplay]');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !hasIO) {
    vids.forEach(function (v) { setPoster(v); v.controls = true; });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) startVideo(e.target); else stopVideo(e.target); });
    }, { threshold: 0.4 });
    vids.forEach(function (v) { io.observe(v); });
  }

  /* Foto que falhou ao carregar: tenta mais uma vez */
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG' || t._retry) return;
    t._retry = 1;
    setTimeout(function () { t.src = t.getAttribute('src'); }, 2000);
  }, true);

  $('#ano').textContent = new Date().getFullYear();

})();
