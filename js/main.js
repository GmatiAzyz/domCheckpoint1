
        // ── Data ──
        const products = [
            {
                id: 1,
                name: "Baskets",
                price: 100,
                description: "Handcrafted premium baskets with sustainable materials. Perfect for everyday elegance.",
                image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=400&fit=crop&q=80",
                badge: "Best Seller",
                badgeType: "",
                liked: false,
                catalogueQty: 1,
                cartQty: 0,
                inCart: false
            },
            {
                id: 2,
                name: "Socks",
                price: 20,
                description: "Merino wool blend socks designed for all-day comfort and timeless style.",
                image: "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=400&h=400&fit=crop&q=80",
                badge: "",
                badgeType: "",
                liked: false,
                catalogueQty: 1,
                cartQty: 0,
                inCart: false
            },
            {
                id: 3,
                name: "Bag",
                price: 50,
                description: "Minimalist leather bag with brass hardware. A versatile companion for any occasion.",
                image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&h=400&fit=crop&q=80",
                badge: "New",
                badgeType: "accent",
                liked: false,
                catalogueQty: 1,
                cartQty: 0,
                inCart: false
            }
        ];

        // ── DOM Refs ──
        const productsContainer = document.getElementById('products-container');
        const cartOverlay = document.getElementById('cart-overlay');
        const cartPanel = document.getElementById('cart-panel');
        const cartToggleBtn = document.getElementById('cart-toggle-btn');
        const closeCartBtn = document.getElementById('close-cart-btn');
        const continueShoppingBtn = document.getElementById('continue-shopping');
        const cartBadge = document.getElementById('cart-badge');
        const cartItemCount = document.getElementById('cart-item-count');
        const cartItemsList = document.getElementById('cart-items-list');
        const cartEmpty = document.getElementById('cart-empty');
        const cartSubtotalEl = document.getElementById('cart-subtotal');
        const cartTotalEl = document.getElementById('cart-total');
        const cartFooter = document.getElementById('cart-footer');
        const toastContainer = document.getElementById('toast-container');

        // ── Helpers ──
        const formatPrice = (n) => n.toLocaleString('en-US');

        function showToast(message, icon = 'fa-info-circle') {
            const toast = document.createElement('div');
            toast.className = 'toast';
            toast.innerHTML = `<i class="fas ${icon}"></i><span>${message}</span>`;
            toastContainer.appendChild(toast);
            setTimeout(() => {
                toast.classList.add('removing');
                toast.addEventListener('animationend', () => toast.remove());
            }, 2800);
        }

        // ── Render Catalogue ──
        function renderCatalogue() {
            productsContainer.innerHTML = products.map(p => `
                <article class="product-card" data-id="${p.id}">
                    <div class="card-image">
                        <img src="${p.image}" alt="${p.name}" loading="lazy">
                        ${p.badge ? `<span class="card-badge ${p.badgeType}">${p.badge}</span>` : ''}
                        <button class="card-like-btn ${p.liked ? 'liked' : ''}" data-id="${p.id}" aria-label="Toggle favorite">
                            <i class="fas fa-heart"></i>
                        </button>
                    </div>
                    <div class="card-content">
                        <div class="card-meta">
                            <h5 class="card-title">${p.name}</h5>
                            <span class="card-price">${p.price} $</span>
                        </div>
                        <p class="card-description">${p.description}</p>
                        <div class="catalogue-actions">
                            <div class="quantity-control">
                                <button class="qty-btn cat-minus" data-id="${p.id}" aria-label="Decrease quantity" ${p.catalogueQty <= 1 ? 'disabled' : ''}>
                                    <i class="fas fa-minus"></i>
                                </button>
                                <span class="quantity" id="cat-qty-${p.id}">${p.catalogueQty}</span>
                                <button class="qty-btn cat-plus" data-id="${p.id}" aria-label="Increase quantity">
                                    <i class="fas fa-plus"></i>
                                </button>
                            </div>
                            <button class="add-to-cart-btn ${p.inCart ? 'added' : ''}" data-id="${p.id}">
                                <i class="fas ${p.inCart ? 'fa-check' : 'fa-shopping-bag'}"></i>
                                ${p.inCart ? 'In Cart' : 'Add to Cart'}
                            </button>
                        </div>
                    </div>
                </article>
            `).join('');
        }

        // ── Render Cart ──
        function renderCart() {
            const cartProducts = products.filter(p => p.inCart && p.cartQty > 0);

            if (cartProducts.length === 0) {
                cartEmpty.classList.add('active');
                cartItemsList.innerHTML = '';
                cartFooter.style.display = 'none';
                cartItemCount.textContent = '(0 items)';
                return;
            }

            cartEmpty.classList.remove('active');
            cartFooter.style.display = 'block';

            const totalItems = cartProducts.reduce((s, p) => s + p.cartQty, 0);
            cartItemCount.textContent = `(${totalItems} item${totalItems !== 1 ? 's' : ''})`;

            cartItemsList.innerHTML = cartProducts.map(p => `
                <div class="cart-item" data-cart-id="${p.id}">
                    <img src="${p.image}" alt="${p.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <div class="cart-item-top">
                            <span class="cart-item-name">${p.name}</span>
                            <button class="cart-item-remove" data-id="${p.id}" aria-label="Remove from cart">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </div>
                        <div class="cart-item-bottom">
                            <div class="cart-item-qty-control">
                                <button class="qty-btn cart-minus" data-id="${p.id}" aria-label="Decrease quantity" ${p.cartQty <= 1 ? 'disabled' : ''}>
                                    <i class="fas fa-minus"></i>
                                </button>
                                <span class="quantity" id="cart-qty-${p.id}">${p.cartQty}</span>
                                <button class="qty-btn cart-plus" data-id="${p.id}" aria-label="Increase quantity">
                                    <i class="fas fa-plus"></i>
                                </button>
                            </div>
                            <span class="cart-item-subtotal" id="cart-sub-${p.id}">${formatPrice(p.price * p.cartQty)} $</span>
                        </div>
                    </div>
                </div>
            `).join('');

            updateCartTotals();
            updateBadge();
        }

        // ── Update Totals ──
        function updateCartTotals() {
            const subtotal = products.reduce((s, p) => s + (p.inCart ? p.price * p.cartQty : 0), 0);
            cartSubtotalEl.textContent = `${formatPrice(subtotal)} $`;
            cartTotalEl.textContent = `${formatPrice(subtotal)} $`;
        }

        function updateBadge() {
            const totalItems = products.reduce((s, p) => s + (p.inCart ? p.cartQty : 0), 0);
            cartBadge.textContent = totalItems;
            cartBadge.classList.toggle('visible', totalItems > 0);
        }

        // ── Cart Panel Toggle ──
        function openCart() {
            renderCart();
            cartOverlay.classList.add('open');
            cartPanel.classList.add('open');
            document.body.style.overflow = 'hidden';
        }

        function closeCart() {
            cartOverlay.classList.remove('open');
            cartPanel.classList.remove('open');
            document.body.style.overflow = '';
        }

        cartToggleBtn.addEventListener('click', openCart);
        closeCartBtn.addEventListener('click', closeCart);
        continueShoppingBtn.addEventListener('click', closeCart);
        cartOverlay.addEventListener('click', closeCart);

        // ── Catalogue Interactions ──
        productsContainer.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;

            const id = parseInt(btn.dataset.id);
            const product = products.find(p => p.id === id);

            // Like
            if (btn.classList.contains('card-like-btn')) {
                product.liked = !product.liked;
                btn.classList.toggle('liked', product.liked);
                showToast(product.liked ? 'Saved to favorites' : 'Removed from favorites', 'fa-heart');
                return;
            }

            // Catalogue Minus
            if (btn.classList.contains('cat-minus')) {
                if (product.catalogueQty > 1) {
                    product.catalogueQty--;
                    document.getElementById(`cat-qty-${id}`).textContent = product.catalogueQty;
                    if (product.catalogueQty === 1) btn.disabled = true;
                }
                return;
            }

            // Catalogue Plus
            if (btn.classList.contains('cat-plus')) {
                product.catalogueQty++;
                document.getElementById(`cat-qty-${id}`).textContent = product.catalogueQty;
                const minusBtn = btn.parentElement.querySelector('.cat-minus');
                minusBtn.disabled = false;
                return;
            }

            // Add to Cart
            if (btn.classList.contains('add-to-cart-btn')) {
                if (!product.inCart) {
                    product.inCart = true;
                    product.cartQty = product.catalogueQty;
                } else {
                    product.cartQty += product.catalogueQty;
                }
                btn.classList.add('added');
                btn.innerHTML = `<i class="fas fa-check"></i> In Cart`;
                updateBadge();
                showToast(`${product.name} added to cart`, 'fa-cart-plus');
                return;
            }
        });

        // ── Cart Interactions ──
        cartItemsList.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;

            const id = parseInt(btn.dataset.id);
            const product = products.find(p => p.id === id);

            // Remove from cart
            if (btn.classList.contains('cart-item-remove')) {
                const itemEl = btn.closest('.cart-item');
                itemEl.classList.add('removing');
                product.inCart = false;
                product.cartQty = 0;
                product.catalogueQty = 1; // reset catalogue qty

                // Update catalogue button
                const catBtn = productsContainer.querySelector(`.add-to-cart-btn[data-id="${id}"]`);
                if (catBtn) {
                    catBtn.classList.remove('added');
                    catBtn.innerHTML = `<i class="fas fa-shopping-bag"></i> Add to Cart`;
                }
                const catQty = document.getElementById(`cat-qty-${id}`);
                if (catQty) catQty.textContent = '1';
                const catMinus = productsContainer.querySelector(`.cat-minus[data-id="${id}"]`);
                if (catMinus) catMinus.disabled = true;

                updateBadge();
                showToast(`${product.name} removed from cart`, 'fa-trash-alt');

                setTimeout(() => {
                    renderCart();
                }, 350);
                return;
            }

            // Cart Minus
            if (btn.classList.contains('cart-minus')) {
                if (product.cartQty > 1) {
                    product.cartQty--;
                    document.getElementById(`cart-qty-${id}`).textContent = product.cartQty;
                    document.getElementById(`cart-sub-${id}`).textContent = `${formatPrice(product.price * product.cartQty)} $`;
                    if (product.cartQty === 1) btn.disabled = true;
                    updateCartTotals();
                    updateBadge();
                    cartItemCount.textContent = `(${products.reduce((s,p)=>s+(p.inCart?p.cartQty:0),0)} item${products.reduce((s,p)=>s+(p.inCart?p.cartQty:0),0)!==1?'s':''})`;
                }
                return;
            }

            // Cart Plus
            if (btn.classList.contains('cart-plus')) {
                product.cartQty++;
                document.getElementById(`cart-qty-${id}`).textContent = product.cartQty;
                document.getElementById(`cart-sub-${id}`).textContent = `${formatPrice(product.price * product.cartQty)} $`;
                const minusBtn = btn.parentElement.querySelector('.cart-minus');
                minusBtn.disabled = false;
                updateCartTotals();
                updateBadge();
                cartItemCount.textContent = `(${products.reduce((s,p)=>s+(p.inCart?p.cartQty:0),0)} item${products.reduce((s,p)=>s+(p.inCart?p.cartQty:0),0)!==1?'s':''})`;
                return;
            }
        });

        // ── Init ──
        renderCatalogue();
        updateBadge();
    