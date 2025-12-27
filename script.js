// Data Storage Keys
const STORAGE_KEYS = {
    MENU: 'restaurantMenu',
    CART: 'currentCart',
    SALES: 'salesHistory'
};

// State Management
let currentView = 'billing';
let editingItemId = null;

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    // Initialize default menu if empty
    if (!localStorage.getItem(STORAGE_KEYS.MENU)) {
        initMenu();
    }
    
    // Load and display menu
    displayMenu();
    displayMenuList();
    
    // Load cart if exists
    loadCart();
    
    // Setup event listeners
    setupEventListeners();
    
    // Set default month filter to current month
    const now = new Date();
    const monthString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    document.getElementById('month-filter').value = monthString;
}

// Initialize Default Menu
function initMenu() {
    // HOW TO USE GOOGLE IMAGES:
    // 1. Go to https://images.google.com
    // 2. Search for the food item (e.g., "idly food", "dosa food")
    // 3. Click on an image to view it
    // 4. Right-click on the image > "Copy image address" or "Open image in new tab"
    // 5. Copy the URL (it will look like: https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9Gc...)
    // 6. Replace the image URLs below with your copied Google Images URLs
    //
    // Currently using working food image URLs - replace with your Google Images URLs
    const defaultMenu = [
        { id: generateId(), name: 'Idly', price: 30, image: 'images/idly.svg' },
        { id: generateId(), name: 'Vada', price: 25, image: 'images/vada.svg' },
        { id: generateId(), name: 'Dosai', price: 50, image: 'images/dosa.svg' },
        { id: generateId(), name: 'Poori', price: 40, image: 'images/poori.svg' },
        { id: generateId(), name: 'Pongal', price: 45, image: 'images/pongal.svg' },
        { id: generateId(), name: 'Tea', price: 15, image: 'images/idly.svg' },
        { id: generateId(), name: 'Palam poori', price: 60, image: 'images/poori.svg' },
        { id: generateId(), name: 'Paroota', price: 35, image: 'images/dosa.svg' },
        { id: generateId(), name: 'Noodles', price: 70, image: 'images/vada.svg' },
        { id: generateId(), name: 'Putu', price: 40, image: 'images/pongal.svg' }
    ];
    saveMenu(defaultMenu);
}

// Data Management Functions
function saveMenu(menu) {
    try {
        localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menu));
    } catch (e) {
        console.error('Error saving menu:', e);
        alert('Error saving menu. Storage may be full.');
    }
}

function loadMenu() {
    try {
        const menu = localStorage.getItem(STORAGE_KEYS.MENU);
        return menu ? JSON.parse(menu) : [];
    } catch (e) {
        console.error('Error loading menu:', e);
        return [];
    }
}

function saveCart(cart) {
    try {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch (e) {
        console.error('Error saving cart:', e);
        alert('Error saving cart. Storage may be full.');
    }
}

function loadCart() {
    try {
        const cart = localStorage.getItem(STORAGE_KEYS.CART);
        const cartData = cart ? JSON.parse(cart) : [];
        updateCart(cartData);
        return cartData;
    } catch (e) {
        console.error('Error loading cart:', e);
        return [];
    }
}

function saveTransaction(transaction) {
    try {
        const sales = loadSales();
        sales.push(transaction);
        localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
    } catch (e) {
        console.error('Error saving transaction:', e);
        alert('Error saving transaction. Storage may be full.');
    }
}

function loadSales() {
    try {
        const sales = localStorage.getItem(STORAGE_KEYS.SALES);
        return sales ? JSON.parse(sales) : [];
    } catch (e) {
        console.error('Error loading sales:', e);
        return [];
    }
}

// Menu Operations
function displayMenu() {
    const menu = loadMenu();
    const menuGrid = document.getElementById('menu-grid');
    
    if (menu.length === 0) {
        menuGrid.innerHTML = '<p class="empty-message">No menu items available</p>';
        return;
    }
    
    menuGrid.innerHTML = menu.map(item => {
        const fallbackImage = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="160"><defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:#667eea;stop-opacity:1" /><stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" /></linearGradient></defs><rect width="200" height="160" fill="url(#grad)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="white">${item.name}</text></svg>`)}`;
        const imageUrl = item.image && item.image.trim() ? item.image : fallbackImage;
        return `
        <div class="menu-item" onclick="addToCart('${item.id}')">
            <img src="${imageUrl}" 
                 alt="${item.name}" 
                 class="menu-item-image"
                 loading="lazy"
                 onerror="this.onerror=null; this.src='${fallbackImage}'">
            <div class="menu-item-name">${item.name}</div>
            <div class="menu-item-price">₹${item.price.toFixed(2)}</div>
        </div>
    `;
    }).join('');
}

function displayMenuList() {
    const menu = loadMenu();
    const menuList = document.getElementById('menu-list');
    
    if (menu.length === 0) {
        menuList.innerHTML = '<p class="empty-message">No menu items. Click "Add New Item" to get started.</p>';
        return;
    }
    
    menuList.innerHTML = menu.map(item => `
        <div class="menu-list-item">
            <div class="menu-list-item-info">
                <div class="menu-list-item-name">${item.name}</div>
                <div class="menu-list-item-price">₹${item.price.toFixed(2)}</div>
            </div>
            <div class="menu-list-item-actions">
                <button class="btn-edit" onclick="editMenuItem('${item.id}')">Edit</button>
                <button class="btn-delete" onclick="deleteMenuItem('${item.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

function addMenuItem(name, price, image) {
    const menu = loadMenu();
    const newItem = {
        id: generateId(),
        name: name.trim(),
        price: parseFloat(price),
        image: image.trim() || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop`
    };
    menu.push(newItem);
    saveMenu(menu);
    displayMenu();
    displayMenuList();
    closeMenuModal();
}

function editMenuItem(id) {
    const menu = loadMenu();
    const item = menu.find(i => i.id === id);
    if (!item) return;
    
    editingItemId = id;
    document.getElementById('item-id').value = id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-price').value = item.price;
    document.getElementById('item-image').value = item.image || '';
    // show preview when editing
    const preview = document.getElementById('item-image-preview');
    if (item.image) {
        preview.src = item.image;
        preview.style.display = 'block';
    } else {
        preview.src = '';
        preview.style.display = 'none';
    }
    document.getElementById('modal-title').textContent = 'Edit Menu Item';
    document.getElementById('menu-item-modal').classList.add('active');
}

function updateMenuItem(id, name, price, image) {
    const menu = loadMenu();
    const itemIndex = menu.findIndex(i => i.id === id);
    if (itemIndex === -1) return;
    
    menu[itemIndex] = {
        id: id,
        name: name.trim(),
        price: parseFloat(price),
        image: image.trim() || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop`
    };
    saveMenu(menu);
    displayMenu();
    displayMenuList();
    closeMenuModal();
    editingItemId = null;
}

function deleteMenuItem(id) {
    if (confirm('Are you sure you want to delete this menu item?')) {
        const menu = loadMenu();
        const filteredMenu = menu.filter(item => item.id !== id);
        saveMenu(filteredMenu);
        displayMenu();
        displayMenuList();
        
        // Also remove from cart if present
        const cart = loadCart();
        const filteredCart = cart.filter(item => item.id !== id);
        saveCart(filteredCart);
        updateCart(filteredCart);
    }
}

// Cart Operations
function addToCart(itemId) {
    const menu = loadMenu();
    const item = menu.find(i => i.id === itemId);
    if (!item) return;
    
    const cart = loadCart();
    const existingItem = cart.find(i => i.id === itemId);
    
    if (existingItem) {
        existingItem.quantity += 1;
        existingItem.subtotal = existingItem.price * existingItem.quantity;
        // ensure image is preserved on cart item
        existingItem.image = item.image || existingItem.image || '';
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            image: item.image || '',
            price: item.price,
            quantity: 1,
            subtotal: item.price
        });
    }
    
    saveCart(cart);
    updateCart(cart);
}

function updateCart(cart) {
    const cartItems = document.getElementById('cart-items');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-message">Cart is empty</p>';
        updateCartTotals(0, 0, 0);
        document.getElementById('pay-now-btn').disabled = true;
        document.getElementById('print-bill-btn').disabled = true;
        const placeBtn = document.getElementById('place-order-btn');
        if (placeBtn) placeBtn.disabled = true;
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price.toFixed(2)} × ${item.quantity}</div>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
                    <span class="quantity-value">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
                </div>
                <button class="remove-item-btn" onclick="removeFromCart('${item.id}')">Remove</button>
            </div>
            <div class="cart-item-total">₹${item.subtotal.toFixed(2)}</div>
        </div>
    `).join('');
    
    const totals = calculateTotal(cart);
    updateCartTotals(totals.subtotal, totals.tax, totals.grandTotal);
    document.getElementById('pay-now-btn').disabled = false;
    document.getElementById('print-bill-btn').disabled = false;
    const placeBtn = document.getElementById('place-order-btn');
    if (placeBtn) placeBtn.disabled = false;
}

function updateQuantity(itemId, change) {
    const cart = loadCart();
    const item = cart.find(i => i.id === itemId);
    if (!item) return;
    
    item.quantity += change;
    if (item.quantity <= 0) {
        removeFromCart(itemId);
        return;
    }
    
    item.subtotal = item.price * item.quantity;
    saveCart(cart);
    updateCart(cart);
}

function removeFromCart(itemId) {
    const cart = loadCart();
    const filteredCart = cart.filter(item => item.id !== itemId);
    saveCart(filteredCart);
    updateCart(filteredCart);
}

function clearCart() {
    if (confirm('Are you sure you want to clear the cart?')) {
        saveCart([]);
        updateCart([]);
    }
}

function calculateTotal(cart) {
    const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
    const tax = subtotal * 0.05; // 5% tax
    const grandTotal = subtotal + tax;
    return { subtotal, tax, grandTotal };
}

function updateCartTotals(subtotal, tax, grandTotal) {
    document.getElementById('subtotal').textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById('tax').textContent = `₹${tax.toFixed(2)}`;
    document.getElementById('grand-total').textContent = `₹${grandTotal.toFixed(2)}`;
}

// Try to read an image URL from clipboard and use it for preview and optionally convert to dataURL
async function pasteImageFromClipboard() {
    try {
        // Prefer reading clipboard items (images) when available
        if (navigator.clipboard && navigator.clipboard.read) {
            try {
                const items = await navigator.clipboard.read();
                for (const item of items) {
                    for (const type of item.types) {
                        if (type.startsWith('image/')) {
                            const blob = await item.getType(type);
                            const reader = new FileReader();
                            reader.onload = function(evt) {
                                const dataUrl = evt.target.result;
                                const previewImg = document.getElementById('item-image-preview');
                                const imageInput = document.getElementById('item-image');
                                if (previewImg) { previewImg.src = dataUrl; previewImg.style.display = 'block'; }
                                if (imageInput) imageInput.value = dataUrl;
                            };
                            reader.readAsDataURL(blob);
                            return;
                        }
                    }
                }
            } catch (readErr) {
                // fall back to text read
                console.warn('clipboard.read failed, falling back to readText', readErr);
            }
        }

        const text = await navigator.clipboard.readText();
        if (!text) return alert('Clipboard is empty or does not contain a URL.');

        // If it's a Google images page URL, try to extract any direct image URL (basic heuristic)
        let url = text.trim();
        // If it contains 'imgres?imgurl=' try to parse
        try {
            const u = new URL(url);
            if (u.searchParams && u.searchParams.get('imgurl')) {
                url = u.searchParams.get('imgurl');
            }
        } catch (e) {
            // not a valid URL object
        }

        const imageInput = document.getElementById('item-image');
        const previewImg = document.getElementById('item-image-preview');
        if (imageInput) imageInput.value = url;

        // Try to fetch image and convert to data URL (may fail due to CORS). If it fails, fall back to using the URL for preview.
        try {
            const resp = await fetch(url);
            if (!resp.ok) throw new Error('Fetch failed');
            const blob = await resp.blob();
            const reader = new FileReader();
            reader.onload = function(evt) {
                const dataUrl = evt.target.result;
                previewImg.src = dataUrl;
                previewImg.style.display = 'block';
                // set the input value to data URL so saved item will embed image
                if (imageInput) imageInput.value = dataUrl;
            };
            reader.readAsDataURL(blob);
        } catch (e) {
            // Fallback: set preview src to URL (may still display if allowed)
            previewImg.src = url;
            previewImg.style.display = 'block';
        }
    } catch (err) {
        console.error('Clipboard read failed', err);
        alert('Unable to read clipboard. Your browser may restrict clipboard access (try pasting the URL manually).');
    }
}

// Payment & Billing
function showPaymentModal() {
    const cart = loadCart();
    if (cart.length === 0) return;
    
    const totals = calculateTotal(cart);
    document.getElementById('payment-total').textContent = `₹${totals.grandTotal.toFixed(2)}`;
    
    // Render order summary inside modal
    renderOrderSummary(cart, totals);

    // Update QR code with payment amount
    const qrData = `Payment Amount: ₹${totals.grandTotal.toFixed(2)}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`;
    document.getElementById('qr-code-img').src = qrUrl;

    // show/hide QR based on selected method
    updateQrVisibility();

    document.getElementById('payment-modal').classList.add('active');
}

function renderOrderSummary(cart, totals) {
    const summary = document.getElementById('order-summary');
    summary.innerHTML = `
        <div style="max-height:200px; overflow:auto; margin-top:8px;">
            ${cart.map(i => `<div style="display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px dashed #eee;"><div>${i.name} × ${i.quantity}</div><div>₹${i.subtotal.toFixed(2)}</div></div>`).join('')}
        </div>
        <div style="margin-top:8px; font-weight:700; display:flex; justify-content:space-between;"><div>Subtotal:</div><div>₹${totals.subtotal.toFixed(2)}</div></div>
        <div style="display:flex; justify-content:space-between;"><div>Tax (5%):</div><div>₹${totals.tax.toFixed(2)}</div></div>
        <div style="margin-top:6px; font-weight:900; color:#667eea; display:flex; justify-content:space-between;"><div>Total:</div><div>₹${totals.grandTotal.toFixed(2)}</div></div>
    `;
}

function updateQrVisibility() {
    const selected = document.querySelector('input[name="payment-method"]:checked');
    const qrContainer = document.getElementById('qr-container');
    if (!selected) return;
    if (selected.value === 'QR') qrContainer.style.display = 'block';
    else qrContainer.style.display = 'none';
}

function processPayment() {
    const cart = loadCart();
    if (cart.length === 0) return;

    const totals = calculateTotal(cart);
    const selected = document.querySelector('input[name="payment-method"]:checked');
    const method = selected ? selected.value : 'QR';

    // If method is QR, we assume payment done after scanning; for Cash/Card we just confirm
    const transaction = {
        id: generateId(),
        date: new Date().toISOString(),
        items: [...cart],
        total: totals.grandTotal,
        paymentMethod: method
    };

    saveTransaction(transaction);

    // clear cart and close payment modal
    clearCart();
    closePaymentModal();

    // Show order confirmation modal with transaction details (includes images)
    showOrderConfirmation(transaction);

    // Refresh reports if on reports view
    if (currentView === 'reports') showSalesReport();
}

function showOrderConfirmation(transaction) {
    const modal = document.getElementById('order-confirmation-modal');
    const content = document.getElementById('order-confirmation-content');
    if (!modal || !content) return;

    content.innerHTML = `
        <div style="font-weight:700; margin-bottom:8px;">Order ID: ${transaction.id}</div>
        <div style="color:#666; margin-bottom:8px;">Date: ${new Date(transaction.date).toLocaleString()}</div>
        <div style="margin-bottom:8px;">Payment Method: <strong>${transaction.paymentMethod}</strong></div>
        <div style="max-height:300px; overflow:auto; border-top:1px solid #f0f0f0; padding-top:8px;">
            ${transaction.items.map(i => {
                const img = i.image || '';
                const imgTag = img ? `<img src="${img}" style="width:80px; height:60px; object-fit:cover; border-radius:6px; margin-right:10px;">` : '';
                return `<div style="display:flex; align-items:center; gap:10px; padding:8px 0; border-bottom:1px dashed #eee;"><div>${imgTag}</div><div style="flex:1;"><div style="font-weight:700">${i.name}</div><div>Qty: ${i.quantity} × ₹${i.price.toFixed(2)}</div></div><div style="font-weight:700">₹${i.subtotal.toFixed(2)}</div></div>`;
            }).join('')}
        </div>
        <div style="margin-top:10px; display:flex; justify-content:space-between; font-weight:700;">
            <div>Total:</div>
            <div>₹${transaction.total.toFixed(2)}</div>
        </div>
    `;

    modal.classList.add('active');

    // Wire close/print buttons (ensure idempotent)
    document.getElementById('close-order-confirmation').onclick = () => { modal.classList.remove('active'); };
    document.getElementById('close-order-btn').onclick = () => { modal.classList.remove('active'); };
    document.getElementById('print-order-btn').onclick = () => { printTransaction(transaction); };
}

function printTransaction(transaction) {
    const w = window.open('', '_blank');
    if (!w) return alert('Unable to open print window.');
    const html = `
    <html><head><title>Order ${transaction.id}</title></head><body>
    <h1>Order Receipt</h1>
    <div>Order ID: ${transaction.id}</div>
    <div>Date: ${new Date(transaction.date).toLocaleString()}</div>
    <div>Payment: ${transaction.paymentMethod}</div>
    <hr>
    ${transaction.items.map(i => `<div style="display:flex; justify-content:space-between; margin:8px 0;"><div>${i.name} × ${i.quantity}</div><div>₹${i.subtotal.toFixed(2)}</div></div>`).join('')}
    <hr>
    <div style="font-weight:700;">Total: ₹${transaction.total.toFixed(2)}</div>
    </body></html>`;
    w.document.write(html);
    w.document.close();
    w.print();
    setTimeout(() => w.close(), 500);
}

function printBill() {
    const cart = loadCart();
    if (cart.length === 0) {
        alert('Cart is empty. Add items to cart before printing.');
        return;
    }
    
    const totals = calculateTotal(cart);
    const billDate = new Date().toLocaleString('en-IN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const printBillDiv = document.getElementById('print-bill');
    document.getElementById('bill-date').textContent = billDate;
    
    const billItems = document.getElementById('bill-items');
    billItems.innerHTML = cart.map(item => `
        <div class="bill-item">
            <div class="bill-item-details">
                <strong>${item.name}</strong>
                <span class="bill-item-qty">${item.quantity} × ₹${item.price.toFixed(2)}</span>
            </div>
            <div class="bill-item-total">₹${item.subtotal.toFixed(2)}</div>
        </div>
    `).join('');
    
    document.getElementById('bill-subtotal').textContent = `₹${totals.subtotal.toFixed(2)}`;
    document.getElementById('bill-tax').textContent = `₹${totals.tax.toFixed(2)}`;
    document.getElementById('bill-grand-total').textContent = `₹${totals.grandTotal.toFixed(2)}`;
    
    // Show print bill div temporarily
    printBillDiv.style.display = 'block';
    
    // Trigger print
    setTimeout(() => {
        window.print();
        // Hide after print
        setTimeout(() => {
            printBillDiv.style.display = 'none';
        }, 100);
    }, 100);
}

// Reports
function showSalesReport() {
    const monthFilter = document.getElementById('month-filter').value;
    const sales = loadSales();
    
    let filteredSales = sales;
    if (monthFilter) {
        const [year, month] = monthFilter.split('-');
        filteredSales = sales.filter(sale => {
            const saleDate = new Date(sale.date);
            return saleDate.getFullYear() == year && 
                   (saleDate.getMonth() + 1) == month;
        });
    }
    
    displayReport(filteredSales, monthFilter);
}

function showAllTimeReport() {
    const sales = loadSales();
    document.getElementById('month-filter').value = '';
    displayReport(sales, '');
}

function displayReport(sales, filter) {
    const reportContent = document.getElementById('report-content');
    
    if (sales.length === 0) {
        reportContent.innerHTML = '<p class="empty-message">No sales data available</p>';
        return;
    }
    
    const summary = calculateMonthlySales(sales);
    const period = filter ? `for ${new Date(filter + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}` : 'All Time';
    
    reportContent.innerHTML = `
        <div class="report-summary">
            <div class="report-card">
                <div class="report-card-title">Total Revenue ${period}</div>
                <div class="report-card-value">₹${summary.totalRevenue.toFixed(2)}</div>
            </div>
            <div class="report-card">
                <div class="report-card-title">Total Orders</div>
                <div class="report-card-value">${summary.totalOrders}</div>
            </div>
            <div class="report-card">
                <div class="report-card-title">Average Order Value</div>
                <div class="report-card-value">₹${summary.averageOrderValue.toFixed(2)}</div>
            </div>
        </div>
        <table class="report-table">
            <thead>
                <tr>
                    <th>Date & Time</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment Method</th>
                </tr>
            </thead>
            <tbody>
                ${sales.map(sale => `
                    <tr>
                        <td>${new Date(sale.date).toLocaleString()}</td>
                        <td>${sale.items.map(i => `${i.name} (${i.quantity})`).join(', ')}</td>
                        <td>₹${sale.total.toFixed(2)}</td>
                        <td>${sale.paymentMethod}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function calculateMonthlySales(sales) {
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
    const totalOrders = sales.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    return {
        totalRevenue,
        totalOrders,
        averageOrderValue
    };
}

// View Management
function showBillingView() {
    currentView = 'billing';
    switchView('billing');
    displayMenu();
    loadCart();
}

function showManageMenuView() {
    currentView = 'manage-menu';
    switchView('manage-menu');
    displayMenuList();
}

function showReportsView() {
    currentView = 'reports';
    switchView('reports');
    showSalesReport();
}

function switchView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    
    // Show selected view
    document.getElementById(`${viewName}-view`).classList.add('active');
    
    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.view === viewName) {
            btn.classList.add('active');
        }
    });
}

// Modal Management
function closePaymentModal() {
    document.getElementById('payment-modal').classList.remove('active');
}

function closeMenuModal() {
    document.getElementById('menu-item-modal').classList.remove('active');
    document.getElementById('menu-item-form').reset();
    document.getElementById('item-id').value = '';
    document.getElementById('modal-title').textContent = 'Add Menu Item';
    editingItemId = null;

    // reset image preview
    const preview = document.getElementById('item-image-preview');
    if (preview) {
        preview.src = '';
        preview.style.display = 'none';
    }
}

// Utility Functions
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Event Listeners Setup
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const view = e.target.dataset.view;
            if (view === 'billing') showBillingView();
            else if (view === 'manage-menu') showManageMenuView();
            else if (view === 'reports') showReportsView();
        });
    });
    
    // Cart actions
    document.getElementById('clear-cart-btn').addEventListener('click', clearCart);
    document.getElementById('pay-now-btn').addEventListener('click', showPaymentModal);
    document.getElementById('print-bill-btn').addEventListener('click', printBill);
    
    // Payment modal
    document.getElementById('confirm-payment-btn').addEventListener('click', processPayment);
    document.getElementById('cancel-payment-btn').addEventListener('click', closePaymentModal);
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (e.target.closest('#payment-modal')) closePaymentModal();
            if (e.target.closest('#menu-item-modal')) closeMenuModal();
        });
    });
    
    // Close modal on outside click
    window.addEventListener('click', (e) => {
        const paymentModal = document.getElementById('payment-modal');
        const menuModal = document.getElementById('menu-item-modal');
        if (e.target === paymentModal) closePaymentModal();
        if (e.target === menuModal) closeMenuModal();
    });
    
    // Menu management
    document.getElementById('add-item-btn').addEventListener('click', () => {
        editingItemId = null;
        document.getElementById('menu-item-form').reset();
        document.getElementById('item-id').value = '';
        document.getElementById('modal-title').textContent = 'Add Menu Item';
        document.getElementById('menu-item-modal').classList.add('active');
    });
    
    document.getElementById('cancel-form-btn').addEventListener('click', closeMenuModal);
    
    document.getElementById('menu-item-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('item-id').value;
        const name = document.getElementById('item-name').value;
        const price = document.getElementById('item-price').value;
        const imageInput = document.getElementById('item-image');
        const fileInput = document.getElementById('item-image-file');

        // If a file was uploaded, read it as data URL and then add/update
        if (fileInput && fileInput.files && fileInput.files.length > 0) {
            const file = fileInput.files[0];
            const reader = new FileReader();
            reader.onload = function(evt) {
                const dataUrl = evt.target.result;
                if (id && editingItemId) updateMenuItem(id, name, price, dataUrl);
                else addMenuItem(name, price, dataUrl);
            };
            reader.readAsDataURL(file);
        } else {
            const image = imageInput.value;
            if (id && editingItemId) updateMenuItem(id, name, price, image);
            else addMenuItem(name, price, image);
        }
    });

    // Image preview handlers for URL input and file input
    const imageUrlInput = document.getElementById('item-image');
    const imageFileInput = document.getElementById('item-image-file');
    const previewImg = document.getElementById('item-image-preview');

    if (imageUrlInput) {
        imageUrlInput.addEventListener('input', (e) => {
            const url = e.target.value.trim();
            if (url) {
                previewImg.src = url;
                previewImg.style.display = 'block';
            } else if (previewImg && (!imageFileInput || !imageFileInput.files || imageFileInput.files.length === 0)) {
                previewImg.src = '';
                previewImg.style.display = 'none';
            }
        });
    }

    if (imageFileInput) {
        imageFileInput.addEventListener('change', (e) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                const reader = new FileReader();
                reader.onload = function(evt) {
                    previewImg.src = evt.target.result;
                    previewImg.style.display = 'block';
                };
                reader.readAsDataURL(files[0]);
            } else {
                if (imageUrlInput && imageUrlInput.value.trim()) {
                    previewImg.src = imageUrlInput.value.trim();
                    previewImg.style.display = 'block';
                } else {
                    previewImg.src = '';
                    previewImg.style.display = 'none';
                }
            }
        });
    }
    
    // Reports
    document.getElementById('filter-btn').addEventListener('click', showSalesReport);
    document.getElementById('all-time-btn').addEventListener('click', showAllTimeReport);

    // Place Order button
    const placeBtn = document.getElementById('place-order-btn');
    if (placeBtn) placeBtn.addEventListener('click', showPaymentModal);

    // When payment method changes, toggle QR
    document.querySelectorAll('input[name="payment-method"]').forEach(r => r.addEventListener('change', updateQrVisibility));

    // Paste image from clipboard
    const pasteBtn = document.getElementById('paste-image-btn');
    if (pasteBtn) pasteBtn.addEventListener('click', pasteImageFromClipboard);
}

