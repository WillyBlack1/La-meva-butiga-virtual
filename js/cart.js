(() => {
    const storageKey = 'bitforge-cart';
    const startingCart = [
        { id: 'cpu-8700', name: 'Ryzen-X 7 8700 · 8 nuclis', brand: 'NovaCore', price: 289, quantity: 1, type: 'CPU' },
        { id: 'memory-ddr5-32', name: 'DDR5 32 GB (2x16) 6000 MHz', brand: 'MemoPro', price: 119, quantity: 1, type: 'RAM' },
        { id: 'ssd-nvme-1tb', name: 'SSD NVMe 1 TB · 7000 MB/s', brand: 'FlashDrive', price: 79, quantity: 2, type: 'SSD' }
    ];

    function loadCart() {
        try {
            const savedCart = localStorage.getItem(storageKey);
            if (savedCart) {
                const parsedCart = JSON.parse(savedCart);
                if (Array.isArray(parsedCart)) return parsedCart;
            }
            localStorage.setItem(storageKey, JSON.stringify(startingCart));
        } catch {
            return [...startingCart];
        }
        return [...startingCart];
    }

    let cart = loadCart();

    function saveCart() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(cart));
        } catch {
            // The cart remains usable for the current page if storage is unavailable.
        }
    }

    function formatPrice(price) {
        return new Intl.NumberFormat('ca-ES', { maximumFractionDigits: 2 }).format(price) + ' €';
    }

    function updateCart() {
        const quantityTotal = cart.reduce((total, item) => total + item.quantity, 0);
        const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
        const shipping = subtotal === 0 || subtotal >= 50 ? 0 : 5.95;

        document.querySelectorAll('.cart-link').forEach((link) => {
            link.textContent = 'Cistell (' + quantityTotal + ')';
        });

        const cartIntro = document.querySelector('.cart-intro');
        if (cartIntro) {
            cartIntro.textContent = quantityTotal === 1
                ? 'Tens 1 producte al cistell.'
                : 'Tens ' + quantityTotal + ' productes al cistell.';
        }

        const subtotalElement = document.querySelector('[data-cart-subtotal]');
        if (subtotalElement) subtotalElement.textContent = formatPrice(subtotal);

        const totalElement = document.querySelector('[data-cart-total]');
        if (totalElement) totalElement.textContent = formatPrice(subtotal + shipping);

        const shippingElement = document.querySelector('[data-cart-shipping]');
        if (shippingElement) shippingElement.textContent = shipping === 0 ? 'Gratís' : formatPrice(shipping);

        const itemsElement = document.querySelector('.cart-items');
        if (itemsElement) renderItems(itemsElement);
    }

    function renderItems(container) {
        container.replaceChildren();

        if (cart.length === 0) {
            const emptyMessage = document.createElement('p');
            emptyMessage.className = 'cart-empty';
            emptyMessage.textContent = 'El cistell és buit.';
            container.append(emptyMessage);
            return;
        }

        cart.forEach((item) => {
            const article = document.createElement('article');
            article.className = 'cart-item';

            const thumbnail = document.createElement('div');
            thumbnail.className = 'item-thumbnail';
            thumbnail.textContent = item.type;

            const details = document.createElement('div');
            details.className = 'item-details';

            const brand = document.createElement('span');
            brand.className = 'item-brand';
            brand.textContent = item.brand;

            const name = document.createElement('h2');
            name.textContent = item.name;

            const removeButton = document.createElement('button');
            removeButton.className = 'item-remove-button';
            removeButton.type = 'button';
            removeButton.textContent = 'Elimina';
            removeButton.setAttribute('aria-label', 'Elimina ' + item.name + ' del cistell');
            removeButton.addEventListener('click', () => {
                cart = cart.filter((cartItem) => cartItem.id !== item.id);
                saveCart();
                updateCart();
            });

            details.append(brand, name, removeButton);

            const quantity = document.createElement('input');
            quantity.className = 'item-quantity';
            quantity.type = 'number';
            quantity.min = '1';
            quantity.value = String(item.quantity);
            quantity.setAttribute('aria-label', 'Quantitat de ' + item.name);
            quantity.addEventListener('change', () => {
                item.quantity = Math.max(1, Number.parseInt(quantity.value, 10) || 1);
                saveCart();
                updateCart();
            });

            const price = document.createElement('strong');
            price.className = 'item-price';
            price.textContent = formatPrice(item.price * item.quantity);

            article.append(thumbnail, details, quantity, price);
            container.append(article);
        });
    }

    document.querySelectorAll('.processor-add-button').forEach((button) => {
        button.addEventListener('click', () => {
            const product = {
                id: button.dataset.productId,
                name: button.dataset.productName,
                brand: button.dataset.productBrand,
                price: Number(button.dataset.productPrice),
                quantity: 1,
                type: 'CPU'
            };
            const existingItem = cart.find((item) => item.id === product.id);

            if (existingItem) existingItem.quantity += 1;
            else cart.push(product);

            saveCart();
            updateCart();
            button.textContent = 'Afegit al cistell';
            window.setTimeout(() => {
                button.textContent = 'Afegeix al cistell';
            }, 1200);
        });
    });

    updateCart();
})();