(function () {
	'use strict';

	var CART_KEY = 'cherryCart';

	// Корзина: { "Название": { name, price, qty } }
	var cart = {};
	try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch (e) { cart = {}; }

	var itemsBox  = document.getElementById('cartItems');
	var totalBox  = document.getElementById('cartTotal');
	var countBox  = document.getElementById('cartCount');
	var panel     = document.getElementById('cartPanel');

	function money(n) {
		return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
	}

	function save() { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

	function addToCart(name, price) {
		if (!cart[name]) cart[name] = { name: name, price: price, qty: 0 };
		cart[name].qty++;
		save();
		render();
	}

	function changeQty(name, delta) {
		if (!cart[name]) return;
		cart[name].qty += delta;
		if (cart[name].qty <= 0) delete cart[name];
		save();
		render();
	}

	function render() {
		// Общее количество и сумма
		var count = 0, total = 0, key;
		for (key in cart) {
			count += cart[key].qty;
			total += cart[key].qty * cart[key].price;
		}
		countBox.textContent = count;
		totalBox.textContent = money(total);

		// Список товаров собираем через элементы, текст кладём через textContent
		itemsBox.textContent = '';
		if (count === 0) {
			var empty = document.createElement('p');
			empty.className = 'cart-empty';
			empty.textContent = 'Пока пусто — добавьте смартфон кнопкой «В корзину»';
			itemsBox.appendChild(empty);
			return;
		}
		for (key in cart) {
			var item = cart[key];

			var row = document.createElement('div');
			row.className = 'cart-item';

			var nameEl = document.createElement('span');
			nameEl.className = 'cart-name';
			nameEl.textContent = item.name;

			var qty = document.createElement('span');
			qty.className = 'cart-qty';

			var minus = document.createElement('button');
			minus.type = 'button';
			minus.textContent = '−';
			minus.title = 'Убрать одну штуку';
			minus.addEventListener('click', (function (n) { return function () { changeQty(n, -1); }; })(key));

			var qtyN = document.createElement('span');
			qtyN.className = 'cart-n';
			qtyN.textContent = item.qty;

			var plus = document.createElement('button');
			plus.type = 'button';
			plus.textContent = '+';
			plus.title = 'Добавить одну штуку';
			plus.addEventListener('click', (function (n) { return function () { changeQty(n, 1); }; })(key));

			qty.appendChild(minus);
			qty.appendChild(qtyN);
			qty.appendChild(plus);

			var sum = document.createElement('span');
			sum.className = 'cart-sum';
			sum.textContent = money(item.qty * item.price);

			var del = document.createElement('button');
			del.type = 'button';
			del.className = 'cart-del';
			del.textContent = '×';
			del.title = 'Удалить из корзины';
			del.addEventListener('click', (function (n) { return function () { delete cart[n]; save(); render(); }; })(key));

			row.appendChild(nameEl);
			row.appendChild(qty);
			row.appendChild(sum);
			row.appendChild(del);
			itemsBox.appendChild(row);
		}
	}

	// Кнопки «В корзину» на карточках товаров
	document.querySelectorAll('.service').forEach(function (card) {
		var nameEl = card.querySelector('.inf-title');
		var priceEl = card.querySelector('.inf-p');
		var btn = card.querySelector('.service-btn');
		if (!nameEl || !priceEl || !btn) return;

		var name = nameEl.textContent.trim();
		var price = parseInt((priceEl.textContent || '').replace(/\D/g, ''), 10);
		if (!name || !price) return;

		var original = btn.textContent.trim();
		btn.style.cursor = 'pointer';
		btn.addEventListener('click', function () {
			addToCart(name, price);
			btn.textContent = 'Добавлено ✓';
			setTimeout(function () { btn.textContent = original; }, 900);
		});
	});

	// Показать / скрыть корзину
	document.getElementById('cartToggle').addEventListener('click', function () {
		panel.classList.toggle('cart-open');
	});

	// Очистить корзину
	document.getElementById('cartClear').addEventListener('click', function () {
		cart = {};
		save();
		render();
	});

	// Кнопка "Оформить заказ"
	var orderBtn = document.getElementById('cartOrder');
	var msgBox = document.getElementById('cartMessage');
	var msgTimer = null;

	function showMessage(text, ok) {
		clearTimeout(msgTimer);
		msgBox.textContent = text;
		msgBox.className = 'cart-message ' + (ok ? 'cart-message-ok' : 'cart-message-err');
		msgTimer = setTimeout(function () {
			msgBox.textContent = '';
			msgBox.className = 'cart-message';
		}, 4000);
	}

	orderBtn.addEventListener('click', function () {
		var hasItems = false, key;
		for (key in cart) {
			if (cart[key] && cart[key].qty > 0) { hasItems = true; break; }
		}
		if (!hasItems) {
			showMessage('Корзина пуста — нечего оформлять', false);
			return;
		}
		cart = {};
		save();
		render();
		showMessage('Заказ оформлен!', true);
	});

	render();
})();


