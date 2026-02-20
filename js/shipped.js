
import { greetUser, setupLogout } from './user.js';

document.addEventListener('DOMContentLoaded', () => {
    const cartCountEl = document.getElementById('cartCount');
    const toTopBtn = document.getElementById('toTop');
    const orderNumberEl = document.getElementById('orderNumber');

    function updateCartCount() {
        try { const cart = JSON.parse(localStorage.getItem('cart') || '[]'); if (cartCountEl) cartCountEl.textContent = cart.length || 0; } catch { if (cartCountEl) cartCountEl.textContent = '0'; }
    }

    if (toTopBtn) toTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    if (orderNumberEl) {
        const num = Math.floor(Math.random() * 900000) + 100000;
        orderNumberEl.textContent = `#${num}`;
    }

    greetUser();
    setupLogout();
    updateCartCount();
});
