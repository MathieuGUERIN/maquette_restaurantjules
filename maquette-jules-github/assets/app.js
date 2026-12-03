// Les Restaurants Jules — maquette : navigation, formulaires, panier (sans back-end)
(function () {
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var euro = function (n) { return n.toFixed(2).replace('.', ',') + ' €'; };

  // Menu mobile
  var burger = document.querySelector('.burger'), nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); burger.focus(); }
    });
  }

  // Formulaires : validation simple, message de confirmation
  document.querySelectorAll('form[data-mock]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      form.querySelectorAll('.err').forEach(function (n) { n.remove(); });
      form.querySelectorAll('[required]').forEach(function (f) {
        var bad = f.type === 'checkbox' ? !f.checked : !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
        f.setAttribute('aria-invalid', bad);
        if (bad) {
          var m = document.createElement('div'); m.className = 'err';
          m.textContent = f.dataset.err || 'Ce champ est nécessaire pour vous répondre.';
          (f.closest('.field') || f.parentNode).appendChild(m);
          if (!first) first = f;
        }
      });
      if (first) { first.focus(); return; }
      var ok = document.getElementById(form.dataset.mock);
      form.hidden = true; ok.classList.add('show'); ok.focus();
      if (form.dataset.clear === 'cart') { store.set('jules-cart', {}); renderCart(); }
    });
  });

  // Galerie : filtres
  var filters = document.querySelectorAll('.filters button');
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      filters.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      document.querySelectorAll('.gallery .photo').forEach(function (p) {
        p.hidden = b.dataset.f !== 'all' && p.dataset.cat !== b.dataset.f;
      });
    });
  });

  // Panier
  var cart = store.get('jules-cart', {});
  function count() { var n = 0; for (var k in cart) n += cart[k].q; return n; }
  function total() { var t = 0; for (var k in cart) t += cart[k].q * cart[k].p; return t; }
  function renderCart() {
    cart = store.get('jules-cart', {});
    document.querySelectorAll('.cart-count').forEach(function (n) { n.textContent = count(); });
    var list = document.getElementById('cart-list');
    if (list) {
      list.innerHTML = '';
      Object.keys(cart).forEach(function (k) {
        var it = cart[k], li = document.createElement('li');
        li.innerHTML = '<span>' + it.n + '</span><span>' + euro(it.q * it.p) + '</span>' +
          '<span class="qty"><button type="button" aria-label="Retirer un ' + it.n + '" data-d="-1">−</button><span>' + it.q + '</span>' +
          '<button type="button" aria-label="Ajouter un ' + it.n + '" data-d="1">+</button></span>';
        li.querySelectorAll('button').forEach(function (b) {
          b.addEventListener('click', function () { change(k, it, +b.dataset.d); });
        });
        list.appendChild(li);
      });
      document.getElementById('cart-empty').hidden = count() > 0;
      document.querySelectorAll('.cart-total').forEach(function (n) { n.textContent = euro(total()); });
      var go = document.getElementById('cart-go');
      if (go) { if (count()) go.removeAttribute('aria-disabled'); else go.setAttribute('aria-disabled', 'true'); }
      var bar = document.querySelector('.cart-bar'); if (bar) bar.hidden = !count();
      var ship = document.getElementById('cart-ship'), n = count();
      if (ship) ship.textContent = !n ? '' : n >= 6 ? 'Livraison offerte.' : 'Encore ' + (6 - n) + ' repas pour la livraison offerte.';
    }
    var recap = document.getElementById('recap');
    if (recap) {
      recap.innerHTML = Object.keys(cart).map(function (k) { return '<li><span>' + cart[k].q + ' × ' + cart[k].n + '</span><span>' + euro(cart[k].q * cart[k].p) + '</span></li>'; }).join('') || '<li class="empty">Votre panier est vide. <a href="commander.html">Choisir des plats</a></li>';
      document.querySelectorAll('.cart-total').forEach(function (n) { n.textContent = euro(total()); });
    }
  }
  function change(k, it, d) {
    cart[k] = cart[k] || { n: it.n, p: it.p, q: 0 };
    cart[k].q += d; if (cart[k].q <= 0) delete cart[k];
    store.set('jules-cart', cart); renderCart();
  }
  document.querySelectorAll('.add').forEach(function (b) {
    b.addEventListener('click', function () {
      change(b.dataset.id, { n: b.dataset.name, p: +b.dataset.price }, 1);
      var t = b.textContent; b.textContent = 'Ajouté'; setTimeout(function () { b.textContent = t; }, 1100);
    });
  });
  var go = document.getElementById('cart-go');
  if (go) go.addEventListener('click', function (e) { if (!count()) e.preventDefault(); });
  renderCart();

  // Commande : affichage livraison / retrait
  document.querySelectorAll('input[name=mode]').forEach(function (r) {
    r.addEventListener('change', function () {
      var liv = document.querySelector('input[name=mode]:checked').value === 'livraison';
      document.getElementById('bloc-livraison').hidden = !liv;
      document.getElementById('bloc-retrait').hidden = liv;
      document.querySelector('#bloc-livraison input').required = liv;
    });
  });
})();
