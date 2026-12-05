(function () {
  var WHATSAPP = '5512992314827';
  // Quando o link do catálogo estiver pronto, coloque aqui. Enquanto vazio,
  // os botões de catálogo abrem o WhatsApp pedindo o catálogo.
  var CATALOG_URL = '';

  function wa(text) {
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text);
  }

  // Catálogo
  document.querySelectorAll('[data-catalog]').forEach(function (a) {
    a.href = CATALOG_URL || wa('Olá! Vim pelo site da GR8 Equipamentos e gostaria de receber o catálogo.');
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // Menu mobile
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', false); }
  });

  // Cards "tipo de pedido" pré-selecionam o formulário
  var tipo = document.getElementById('tipo');
  document.querySelectorAll('[data-tipo]').forEach(function (b) {
    b.addEventListener('click', function () {
      tipo.value = b.dataset.tipo;
      document.getElementById('orcamento').scrollIntoView({ behavior: 'smooth' });
    });
  });
  document.querySelectorAll('[data-tipo-link]').forEach(function (a) {
    a.addEventListener('click', function () { tipo.value = a.dataset.tipoLink; });
  });

  // Formulários -> mensagem no WhatsApp
  var TITLES = { orcamento: 'ORÇAMENTO', revenda: 'REVENDEDOR' };
  document.querySelectorAll('form[data-wa]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = form.querySelector('.form__err');
      var bad = null;
      form.querySelectorAll('[required]').forEach(function (f) {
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

  document.getElementById('ano').textContent = new Date().getFullYear();
})();
