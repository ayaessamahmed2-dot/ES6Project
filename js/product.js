



import { greetUser, setupLogout, isLoggedIn } from './user.js';

document.addEventListener('DOMContentLoaded', () => {
    const API_BASE = 'https://fakestoreapi.com/products';
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    const imgEl = document.getElementById('productImage');
    const titleEl = document.getElementById('productTitle');
    const catEl = document.getElementById('productCategory');
    const priceEl = document.getElementById('productPrice');
    const descEl = document.getElementById('productDescription');
    const sizeSelect = document.getElementById('selectSize');
    const addToCartBtn = document.getElementById('addToCart');
    const cartCountEl = document.getElementById('cartCount');
    const toTopBtn = document.getElementById('toTop');

    function fetchProduct(productId) {
        return fetch(`${API_BASE}/${productId}`).then(res => {
            if (!res.ok) throw new Error('Product not found');
            return res.json();
        });
    }

    function render(product) {
        imgEl.src = product.image;
        imgEl.alt = product.title;
        titleEl.textContent = product.title;
        catEl.textContent = `Category: ${product.category}`;
        priceEl.textContent = `$${product.price.toFixed(2)}`;
        descEl.textContent = product.description;
   
        const sizes = ['S', 'M', 'L'];
        const defaultSize = sizes[product.id % 3];
        sizeSelect.value = defaultSize;
    }

    function getCart() {
        try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch { return []; }
    }

    function saveCart(cart) { localStorage.setItem('cart', JSON.stringify(cart)); }

    addToCartBtn.addEventListener('click', () => {
        if (!isLoggedIn()) {
            alert('Please login first to add items to your cart');
            window.location.href = 'login.html';
            return;
        }
        
        const cart = getCart();
        const size = sizeSelect.value;
        cart.push({ id: Number(id), size, addedAt: Date.now() });
        saveCart(cart);
        updateCartCount();
        addToCartBtn.textContent = 'Added';
        setTimeout(() => addToCartBtn.textContent = 'Add to Cart', 900);
    });

    function updateCartCount() {
        try {
            const cart = getCart();
            if (cartCountEl) cartCountEl.textContent = cart.length || 0;
        } catch (err) { if (cartCountEl) cartCountEl.textContent = '0'; }
    }

    if (toTopBtn) toTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    if (!id) {
        titleEl.textContent = 'Product not specified';
    } else {
        fetchProduct(id)
            .then(product => {
                render(product);
                updateCartCount();
                greetUser();
                setupLogout();
            })
            .catch(err => {
                titleEl.textContent = 'Could not load product';
                console.error(err);
            });
    }

});
