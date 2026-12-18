/* exported toggleDrawer, openDirectWhatsApp, addItem, updateQty, handleCodChange, sendWhatsApp */
/* =========================================================
   ROLLS & SIP. — SCRIPT.JS (LOGIK TEMPAHAN WHATSAPP - ES5)
   ========================================================= */

// TUKAR NOMBOR WHATSAPP ANDA DI SINI (Format antarabangsa tanpa '+')
var WHATSAPP_NUMBER = '60162278582';

var cart = {};

function toggleDrawer() {
  var drawer = document.getElementById('orderDrawer');
  drawer.classList.toggle('hidden');
  renderCart();
}

function handleCodChange() {
  var codSelect = document.getElementById('codLocation');
  var otherGroup = document.getElementById('otherCollegeGroup');
  var selectedText = codSelect.options[codSelect.selectedIndex].text;

  if (selectedText.indexOf('Kolej Lain') !== -1) {
    otherGroup.classList.remove('hidden');
  } else {
    otherGroup.classList.add('hidden');
  }

  renderCart();
}

function getCartItemsArray() {
  var list = [];
  for (var key in cart) {
    if (cart.hasOwnProperty(key)) {
      list.push(cart[key]);
    }
  }
  return list;
}

function openDirectWhatsApp() {
  var items = getCartItemsArray();
  var totalQty = 0;
  for (var i = 0; i < items.length; i++) {
    totalQty += items[i].qty;
  }

  if (totalQty > 0) {
    toggleDrawer();
    return;
  }

  var msg = encodeURIComponent(
    'Hai ROLLS & SIP! Saya nak buat tempahan Samyang Rolls / Cold Longchan di UiTM Lendu:\n\n' +
    '• Menu & Perisa: \n' +
    '• Kolej / Bilik (COD): '
  );
  window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + msg, '_blank');
}

function addItem(name, price) {
  if (!cart[name]) {
    cart[name] = { name: name, price: price, qty: 0 };
  }
  cart[name].qty += 1;
  renderCart();

  var drawer = document.getElementById('orderDrawer');
  if (drawer.classList.contains('hidden')) {
    drawer.classList.remove('hidden');
  }
}

function updateQty(name, delta) {
  if (!cart[name]) return;
  cart[name].qty += delta;
  if (cart[name].qty <= 0) {
    delete cart[name];
  }
  renderCart();
}

function renderCart() {
  var container = document.getElementById('cartItems');
  var codSelect = document.getElementById('codLocation');
  var codFee = parseFloat(codSelect.value || 0);

  var items = getCartItemsArray();
  var subtotal = 0;
  var totalCount = 0;

  if (items.length === 0) {
    container.innerHTML = '<p class="empty-cart-msg">Belum ada item dipilih. Tekan butang perisa pada menu untuk tambah.</p>';
  } else {
    var html = '';
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      subtotal += item.price * item.qty;
      totalCount += item.qty;
      html +=
        '<div class="cart-item-row">' +
          '<div>' +
            '<p class="cart-item-name">' + item.name + '</p>' +
            '<p class="cart-item-price">RM ' + item.price.toFixed(2) + ' setiap satu</p>' +
          '</div>' +
          '<div class="qty-controls">' +
            '<button type="button" onclick="updateQty(\'' + item.name + '\', -1)" class="btn-qty">-</button>' +
            '<span>' + item.qty + '</span>' +
            '<button type="button" onclick="updateQty(\'' + item.name + '\', 1)" class="btn-qty">+</button>' +
          '</div>' +
        '</div>';
    }
    container.innerHTML = html;
  }

  var grandTotal = items.length > 0 ? subtotal + codFee : 0;

  document.getElementById('stickyCount').textContent = totalCount;
  document.getElementById('stickyTotal').textContent = 'RM ' + grandTotal.toFixed(2);
  document.getElementById('grandTotal').textContent = 'RM ' + grandTotal.toFixed(2);
}

function sendWhatsApp() {
  var items = getCartItemsArray();
  if (items.length === 0) {
    openDirectWhatsApp();
    return;
  }

  var codSelect = document.getElementById('codLocation');
  var codLabel = codSelect.options[codSelect.selectedIndex].text;
  var codFee = parseFloat(codSelect.value || 0);
  var otherCollege = document.getElementById('otherCollegeInput').value.trim();
  var notes = document.getElementById('orderNotes').value.trim();

  var subtotal = 0;
  var lines = [];
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var itemTotal = item.price * item.qty;
    subtotal += itemTotal;
    lines.push('• ' + item.qty + 'x ' + item.name + ' (RM ' + itemTotal.toFixed(2) + ')');
  }

  var total = subtotal + codFee;

  var msg = 'Hai ROLLS & SIP! Saya nak order:\n\n' + lines.join('\n');
  msg += '\n\nPenghantaran: ' + codLabel;
  if (codLabel.indexOf('Kolej Lain') !== -1 && otherCollege) {
    msg += '\nKolej: ' + otherCollege;
  }
  if (notes) {
    msg += '\nNota: ' + notes;
  }
  msg += '\nJumlah: RM ' + total.toFixed(2);

  window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
}