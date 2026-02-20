

import { greetUser, setupLogout } from './user.js';

document.addEventListener('DOMContentLoaded', () => {
    const API = 'https://fakestoreapi.com/products';
    const sliderEl = document.getElementById('slides');
    const prevBtn = document.getElementById('prevSlide');
    const nextBtn = document.getElementById('nextSlide');
    const productGrid = document.getElementById('productGrid');
    const categoryFilters = document.getElementById('categoryFilters');
    const sizeFilters = document.getElementById('sizeFilters');
    const minPriceInput = document.getElementById('minPrice');
    const maxPriceInput = document.getElementById('maxPrice');
    const applyPriceBtn = document.getElementById('applyPrice');
    const clearFiltersBtn = document.getElementById('clearFilters');
    const greeting = document.getElementById('userGreeting');
    const cartCountEl = document.getElementById('cartCount');
    const logoutBtn = document.getElementById('logoutBtn');
    const toTopBtn = document.getElementById('toTop');

    let products = [];
    let filtered = [];
    let currentIndex = 0;
    let slideInterval;

   
    function mapSizeForProducts(items) {
        const sizes = ['S', 'M', 'L'];
        return items.map(p => ({ ...p, size: sizes[p.id % 3] }));
    }

    function fetchProducts() {
        return fetch(API)
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch products');
                return res.json();
            })
            .then(data => mapSizeForProducts(data));
    }

    function renderSlider(items) {
        const slideItems = items.slice(0, 6);
        sliderEl.innerHTML = '';
        slideItems.forEach(item => {
            const div = document.createElement('div');
            div.className = 'slide';
            const img = document.createElement('img');
            img.src = item.image;
            img.alt = item.title;
            div.appendChild(img);
            sliderEl.appendChild(div);
        });
        currentIndex = 0;
        updateSliderPosition();
        startAutoSlide();
    }

    function updateSliderPosition() {
        sliderEl.style.transform = `translateX(-${currentIndex * 100}%)`;
    }

    function startAutoSlide() {
        clearInterval(slideInterval);
        slideInterval = setInterval(() => {
            currentIndex = (currentIndex + 1) % Math.min(6, products.length);
            updateSliderPosition();
        }, 3000);
    }

    prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + Math.min(6, products.length)) % Math.min(6, products.length);
        updateSliderPosition();
        startAutoSlide();
    });

    nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % Math.min(6, products.length);
        updateSliderPosition();
        startAutoSlide();
    });

    function renderCategories(items) {
        const cats = Array.from(new Set(items.map(p => p.category)));
        categoryFilters.innerHTML = '';
        cats.forEach(cat => {
            const label = document.createElement('label');
            label.innerHTML = `<input type="checkbox" value="${cat}"> ${cat}`;
            categoryFilters.appendChild(label);
        });
    }

    function applyFilters() {
        const checkedCats = Array.from(categoryFilters.querySelectorAll('input[type=checkbox]:checked')).map(i => i.value);
        const checkedSizes = Array.from(sizeFilters.querySelectorAll('input[type=checkbox]:checked')).map(i => i.value);
        const minPrice = parseFloat(minPriceInput.value) || 0;
        const maxPrice = parseFloat(maxPriceInput.value) || Number.POSITIVE_INFINITY;

        filtered = products.filter(p => {
            if (checkedCats.length && !checkedCats.includes(p.category)) return false;
            if (checkedSizes.length && !checkedSizes.includes(p.size)) return false;
            if (p.price < minPrice || p.price > maxPrice) return false;
            return true;
        });
        renderProducts(filtered);
    }

    function renderProducts(list) {
        const arr = list || products;
        productGrid.innerHTML = '';
        arr.forEach(p => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <img src="${p.image}" alt="${p.title}" />
                <div class="product-title">${p.title}</div>
                <div class="product-price">$${p.price.toFixed(2)}</div>
                <div class="product-meta">Category: ${p.category} • Size: ${p.size}</div>
            `;
      
            card.setAttribute('data-id', p.id);
            card.style.cursor = 'pointer';
            card.addEventListener('click', () => {
                window.location.href = `product.html?id=${p.id}`;
            });
            productGrid.appendChild(card);
        });
    }

    function clearFilters() {
        categoryFilters.querySelectorAll('input[type=checkbox]').forEach(cb => cb.checked = false);
        sizeFilters.querySelectorAll('input[type=checkbox]').forEach(cb => cb.checked = false);
        minPriceInput.value = '';
        maxPriceInput.value = '';
        filtered = [];
        renderProducts(products);
    }

 
   

    function updateCartCount() {
        try {
            const raw = localStorage.getItem('cart');
            const cart = raw ? JSON.parse(raw) : [];
            if (cartCountEl) cartCountEl.textContent = cart.length || 0;
        } catch (err) {
            if (cartCountEl) cartCountEl.textContent = '0';
        }
    }



    toTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  
    categoryFilters.addEventListener('change', applyFilters);
    sizeFilters.addEventListener('change', applyFilters);
    applyPriceBtn.addEventListener('click', applyFilters);
    clearFiltersBtn.addEventListener('click', clearFilters);


    fetchProducts()
        .then(data => {
            products = data;
            renderSlider(products);
            renderCategories(products);
            renderProducts(products);
            greetUser();
            setupLogout();
            updateCartCount();
        })
        .catch(err => {
            productGrid.innerHTML = '<p>Could not load products. Try again later.</p>';
            console.error(err);
        });

});
