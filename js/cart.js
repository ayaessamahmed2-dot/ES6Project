import { greetUser, setupLogout } from './user.js';

document.addEventListener('DOMContentLoaded', () => {
    const API_BASE = 'https://fakestoreapi.com/products';
    const cartContainer = document.getElementById('cartContainer');
    const totalItemsEl = document.getElementById('totalItems');
    const totalAmountEl = document.getElementById('totalAmount');
    const clearCartBtn = document.getElementById('clearCart');
    const buyNowBtn = document.getElementById('buyNow');
    const cartMessage = document.getElementById('cartMessage');
    const cartCountEl = document.getElementById('cartCount');
    const toTopBtn = document.getElementById('toTop');

    function getCartRaw() {
        try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch { return []; }
    }

    function saveCartRaw(arr) { localStorage.setItem('cart', JSON.stringify(arr)); }


    function groupCart(raw) {
        const map = new Map();
        raw.forEach(item => {
            const key = `${item.id}|${item.size || ''}`;
            if (!map.has(key)) map.set(key, { id: item.id, size: item.size || '', qty: 0 });
            map.get(key).qty += 1;
        });
        return Array.from(map.values());
    }

    function fetchProductsByIds(ids) {
     
        return Promise.all(ids.map(id => fetch(`${API_BASE}/${id}`).then(r => r.json())));
    }

    function render() {
        const raw = getCartRaw();
        const grouped = groupCart(raw);
        const ids = Array.from(new Set(grouped.map(g => g.id)));
        cartContainer.innerHTML = '';

        if (!grouped.length) {
            cartContainer.innerHTML = '<p>Your cart is empty.</p>';
            totalItemsEl.textContent = '0';
            totalAmountEl.textContent = '$0.00';
            updateHeaderCount();
            return;
        }

        fetchProductsByIds(ids)
            .then(products => {
             
                const byId = new Map(products.map(p => [p.id, p]));
                let totalQty = 0;
                let totalAmount = 0;

                grouped.forEach(entry => {
                    const prod = byId.get(entry.id);
                    const qty = entry.qty;
                    totalQty += qty;
                    const lineTotal = (prod.price || 0) * qty;
                    totalAmount += lineTotal;

                    const row = document.createElement('div');
                    row.className = 'cart-row';
                    row.innerHTML = `
                        <div class="cart-thumb"><img src="${prod.image}" alt="${prod.title}"></div>
                        <div class="cart-info">
                            <div class="cart-title">${prod.title}</div>
                            <div class="cart-meta">Category: ${prod.category} • Size: ${entry.size}</div>
                        </div>
                        <div class="cart-controls">
                            <div class="price">$${prod.price.toFixed(2)}</div>
                            <div class="qty-controls">
                                <button class="qty-decrease">-</button>
                                <span class="qty">${qty}</span>
                                <button class="qty-increase">+</button>
                            </div>
                            <div class="line-total">$${lineTotal.toFixed(2)}</div>
                        </div>
                    `;

                  
                    const incBtn = row.querySelector('.qty-increase');
                    const decBtn = row.querySelector('.qty-decrease');
                    const qtyEl = row.querySelector('.qty');

                    incBtn.addEventListener('click', () => {
                     
                        const rawArr = getCartRaw();
                        rawArr.push({ id: entry.id, size: entry.size, addedAt: Date.now() });
                        saveCartRaw(rawArr);
                        render();
                    });

                    decBtn.addEventListener('click', () => {
                        let rawArr = getCartRaw();
                     
                        const idx = rawArr.findIndex(it => it.id === entry.id && (it.size || '') === (entry.size || ''));
                        if (idx > -1) {
                            rawArr.splice(idx, 1);
                            saveCartRaw(rawArr);
                            render();
                        }
                    });

                    cartContainer.appendChild(row);
                });

                totalItemsEl.textContent = String(totalQty);
                totalAmountEl.textContent = `$${totalAmount.toFixed(2)}`;
                updateHeaderCount();
            })
            .catch(err => {
                cartContainer.innerHTML = '<p>Failed to load cart products.</p>';
                console.error(err);
            });
    }

    function updateHeaderCount() {
        try { const raw = getCartRaw(); if (cartCountEl) cartCountEl.textContent = raw.length || 0; } catch { if (cartCountEl) cartCountEl.textContent = '0'; }
    }

    clearCartBtn.addEventListener('click', () => {
        localStorage.removeItem('cart');
        render();
    });

    buyNowBtn.addEventListener('click', () => {
        const raw = getCartRaw();
        if (!raw.length) {
            cartMessage.textContent = 'Cart is empty';
            cartMessage.classList.add('show');
            setTimeout(() => cartMessage.classList.remove('show'), 2000);
            return;
        }

        localStorage.removeItem('cart');
        render();
        cartMessage.textContent = 'Purchase successful — preparing shipment...';
        cartMessage.classList.add('show');
        setTimeout(() => {
            cartMessage.classList.remove('show');
            window.location.href = 'shipped.html';
        }, 1200);
    });

    if (toTopBtn) toTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));


    greetUser();
    setupLogout();
    render();

});
