// Core App Logic

// --- AUTHENTICATION UTILITIES ---
function getUserInfo() {
    const userInfo = localStorage.getItem('userInfo');
    return userInfo ? JSON.parse(userInfo) : null;
}

function isLoggedIn() {
    return getUserInfo() !== null;
}

function isAdmin() {
    const user = getUserInfo();
    return user && user.isAdmin;
}

function getToken() {
    const user = getUserInfo();
    return user ? user.token : null;
}

function logout() {
    localStorage.removeItem('userInfo');
    window.location.href = 'login.html';
}

function requireAuth(redirectUrl = 'login.html') {
    if (!isLoggedIn()) {
        window.location.href = redirectUrl + '?redirect=' + encodeURIComponent(window.location.pathname);
    }
}

function requireAdmin() {
    if (!isAdmin()) {
        window.location.href = 'index.html'; // Or show an unauthorized page
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Navbar scroll effect - stay dark but add shadow
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                navbar.classList.add('shadow-xl');
            } else {
                navbar.classList.remove('shadow-xl');
            }
        });
    }

    // Update Cart Count
    updateCartCount();

    // Dynamic Navbar UI based on Auth (Amazon Style)
    const navGreeting = document.getElementById('nav-greeting');
    const navAuthBtn = document.getElementById('nav-auth-btn');

    if (navGreeting && navAuthBtn) {
        if (isLoggedIn()) {
            const user = getUserInfo();
            navGreeting.textContent = `Hello, ${user.name.split(' ')[0]}`;

            // If user is admin, change Account & Lists to Admin Panel link
            const subText = navAuthBtn.querySelector('span:last-child');
            if (user.isAdmin) {
                if (subText) subText.innerHTML = 'Admin Panel <i class="fa-solid fa-caret-down text-gray-400 text-[10px] ml-0.5"></i>';
                navAuthBtn.href = 'admin.html';
            } else {
                if (subText) subText.innerHTML = 'Account & Lists <i class="fa-solid fa-caret-down text-gray-400 text-[10px] ml-0.5"></i>';
                navAuthBtn.href = 'dashboard.html';
            }

            // Create a Logout button next to it if it doesn't exist
            if (!document.getElementById('nav-logout-btn')) {
                const logoutBtn = document.createElement('a');
                logoutBtn.id = 'nav-logout-btn';
                logoutBtn.href = '#';
                logoutBtn.onclick = (e) => { e.preventDefault(); logout(); };
                logoutBtn.className = 'flex flex-col justify-center hover:outline outline-1 outline-white p-2 rounded-sm h-[50px] border border-transparent transition-all';
                logoutBtn.innerHTML = '<span class="text-xs text-gray-400 font-normal">Action</span><span class="text-sm font-bold">Sign Out</span>';
                navAuthBtn.parentNode.insertBefore(logoutBtn, navAuthBtn.nextSibling);
            }
        } else {
            navGreeting.textContent = 'Hello, sign in';
            navAuthBtn.href = 'login.html';
        }
    }

    // Real products from database
    const featuredProductsContainer = document.getElementById('featured-products');
    const priceFilter = document.getElementById('price-filter');
    let allProducts = [];

    async function fetchProducts() {
        try {
            const res = await fetch('http://localhost:3000/api/products');
            allProducts = await res.json();
            renderProducts(allProducts);
            renderTrendingHero(allProducts);
        } catch (err) {
            console.error('Error fetching products:', err);
        }
    }

    function renderTrendingHero(products) {
        const trendingProduct = products.find(p => p.isTrending);
        if (!trendingProduct) return;

        const img = document.getElementById('trending-hero-img');
        const name = document.getElementById('trending-hero-name');
        const desc = document.getElementById('trending-hero-desc');
        const price = document.getElementById('trending-hero-price');
        const btn = document.getElementById('trending-hero-btn');

        if (img) img.src = trendingProduct.image;
        if (name) name.innerHTML = trendingProduct.name;
        if (desc) desc.innerHTML = `<p>${trendingProduct.description || 'Exclusive trending design from KeyNova collection.'}</p>`;
        if (price) price.textContent = `₹${trendingProduct.price}`;
        if (btn) {
            btn.onclick = () => addToCart(trendingProduct._id, trendingProduct.name, trendingProduct.price, trendingProduct.image);
        }
    }

    function renderProducts(products) {
        if (!featuredProductsContainer) return;
        if (products.length === 0) {
            featuredProductsContainer.innerHTML = '<p class="col-span-full text-center text-gray-500 py-10">No products found matching your criteria.</p>';
            return;
        }
        featuredProductsContainer.innerHTML = products.map(p => `
            <div class="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden group border border-gray-100 cursor-pointer" onclick="window.location.href='product.html?id=${p._id}'">
                <div class="relative overflow-hidden h-64">
                    <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                    <div class="absolute top-4 right-4 bg-white/90 backdrop-blur rounded-full px-2 py-1 text-sm font-semibold text-gray-700 shadow flex items-center gap-1">
                        <i class="fa-solid fa-star text-yellow-500 text-xs"></i> 4.8
                    </div>
                </div>
                <div class="p-6">
                    <h3 class="font-semibold text-lg text-gray-800 mb-1 line-clamp-1">${p.name}</h3>
                    <p class="text-xs text-gray-500 mb-3 line-clamp-2">${p.description || 'Premium KeyNova Collection'}</p>
                    <div class="flex justify-between items-center mt-auto">
                        <span class="text-xl font-bold text-primary">₹${p.price}</span>
                        <button onclick="addToCart('${p._id}', '${p.name}', ${p.price}, '${p.image}')" class="bg-primary/10 hover:bg-primary text-primary hover:text-white rounded-full w-10 h-10 flex items-center justify-center transition-colors shadow-sm">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    if (featuredProductsContainer) {
        fetchProducts();

        if (priceFilter) {
            priceFilter.addEventListener('change', (e) => {
                const range = e.target.value;
                let filtered = allProducts;
                if (range === '0-200') filtered = allProducts.filter(p => p.price <= 200);
                else if (range === '200-400') filtered = allProducts.filter(p => p.price > 200 && p.price <= 400);
                else if (range === '400+') filtered = allProducts.filter(p => p.price > 400);
                renderProducts(filtered);
            });
        }
    }
});

function addToCart(id, name, price, image) {
    if (!isLoggedIn()) {
        window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.pathname);
        return;
    }
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemIndex = cart.findIndex(item => item.product === id);
    if (itemIndex > -1) {
        cart[itemIndex].qty += 1;
    } else {
        cart.push({ product: id, name, price, image, qty: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();

    // Optional: show a toast notification
    alert(`${name} added to cart!`);
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const count = cart.reduce((acc, item) => acc + item.qty, 0);
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
        cartCountEl.textContent = count;
        if (count > 0) {
            cartCountEl.classList.add('animate-bounce');
            setTimeout(() => cartCountEl.classList.remove('animate-bounce'), 1000);
        }
    }
}
let orderMap = null;

async function trackOrder() {
    const orderIdInput = document.getElementById('track-order-id');
    const resultContainer = document.getElementById('tracking-result');
    const placeholder = document.getElementById('tracking-placeholder');
    const loading = document.getElementById('tracking-loading');
    const trackBtn = document.getElementById('track-btn');
    const mapContainer = document.getElementById('order-map-container');
    const trackingContent = document.getElementById('tracking-content');

    let orderId = orderIdInput.value.trim();
    if (!orderId) {
        alert('Please enter an Order ID');
        return;
    }

    // Strip '#' if common
    if (orderId.startsWith('#')) orderId = orderId.substring(1);

    // Initial UI cleanup
    placeholder.classList.add('hidden');
    resultContainer.classList.remove('hidden');
    loading.classList.remove('hidden');
    if (mapContainer) mapContainer.classList.add('hidden');
    if (trackingContent) trackingContent.innerHTML = '';
    
    // Clear previous map instance
    if (orderMap) {
        orderMap.remove();
        orderMap = null;
    }

    trackBtn.disabled = true;
    trackBtn.classList.add('opacity-50', 'cursor-not-allowed');

    try {
        const res = await fetch(`http://localhost:3000/api/orders/status-tracking/${encodeURIComponent(orderId)}`);
        const data = await res.json();

        loading.classList.add('hidden');

        if (res.ok) {
            const date = new Date(data.createdAt).toLocaleDateString();
            const statusColor = data.status === 'Delivered' ? 'text-green-500' : (data.status === 'Processing' ? 'text-blue-500' : 'text-yellow-500');
            const statusIcon = data.status === 'Delivered' ? 'fa-check-circle' : (data.status === 'Processing' ? 'fa-box-open' : 'fa-clock');

            // Render text content
            trackingContent.innerHTML = `
                <div class="space-y-6 animate-fade-in">
                    <div class="flex justify-between items-start">
                        <div>
                            <p class="text-xs text-gray-500 uppercase font-bold tracking-widest mb-1">Order Status</p>
                            <h3 class="text-2xl font-bold ${statusColor} flex items-center gap-2">
                                <i class="fa-solid ${statusIcon}"></i> ${data.status}
                            </h3>
                        </div>
                        <div class="text-right">
                            <p class="text-xs text-gray-500 uppercase font-bold tracking-widest mb-1">Order Date</p>
                            <p class="text-white font-semibold">${date}</p>
                        </div>
                    </div>
                    
                    <div class="border-t border-gray-700 pt-4">
                        <p class="text-xs text-gray-500 uppercase font-bold tracking-widest mb-3">Items Ordered</p>
                        <div class="space-y-2">
                            ${data.items.map(item => `
                                <div class="flex justify-between text-gray-300 text-sm">
                                    <span>${item.name}</span>
                                    <span class="font-bold">x${item.qty}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="border-t border-gray-700 pt-4 flex justify-between items-center text-white">
                        <span class="font-bold text-lg">Total Amount</span>
                        <span class="font-bold text-lg text-primary">₹${data.totalPrice}</span>
                    </div>

                    ${data.isReturnRequested ? `
                        <div class="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 mt-4">
                            <div class="flex items-center justify-between">
                                <p class="text-orange-500 text-sm">
                                    <i class="fa-solid fa-rotate-left mr-2"></i> <strong>Return Status:</strong> ${data.returnStatus}
                                </p>
                                <p class="text-xs text-gray-500 italic">requested on ${new Date(data.returnRequestedAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                    ` : ''}

                    ${data.isDelivered ? `
                        <div class="bg-green-500/10 border border-green-500/20 rounded-xl p-4 mt-4">
                            <p class="text-green-500 text-sm text-center">
                                <i class="fa-solid fa-circle-check mr-2"></i> Delivered on ${new Date(data.deliveredAt).toLocaleDateString()}
                            </p>
                        </div>
                    ` : `
                        <div class="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mt-4">
                            <p class="text-blue-500 text-sm text-center">
                                <i class="fa-solid fa-truck-fast mr-2"></i> Your keychain is getting ready for delivery!
                            </p>
                        </div>
                    `}
                </div>
            `;

            // MAP LOGIC
            if (data.shippingCity) {
                mapContainer.classList.remove('hidden');
                // KeyNova Hub Coordinates (Mumbai Example)
                const hubCoords = [19.0760, 72.8777];
                
                orderMap = L.map('order-map', { zoomControl: false }).setView(hubCoords, 5);
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '&copy; OSM'
                }).addTo(orderMap);

                // Add Hub Marker
                const hubIcon = L.divIcon({
                    html: '<div class="bg-primary p-2 rounded-full shadow-lg border-2 border-white"><i class="fa-solid fa-warehouse text-white text-[10px]"></i></div>',
                    className: 'custom-hub-icon',
                    iconSize: [24, 24]
                });
                L.marker(hubCoords, { icon: hubIcon }).addTo(orderMap).bindPopup('KeyNova Hub (Mumbai)');

                // Geocode Shipping City
                try {
                    const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(data.shippingCity)}`);
                    const geoData = await geoRes.json();
                    if (geoData && geoData.length > 0) {
                        const destCoords = [parseFloat(geoData[0].lat), parseFloat(geoData[0].lon)];
                        
                        const destIcon = L.divIcon({
                            html: '<div class="bg-red-500 p-2 rounded-full shadow-lg border-2 border-white"><i class="fa-solid fa-location-dot text-white text-[10px]"></i></div>',
                            className: 'custom-dest-icon',
                            iconSize: [24, 24]
                        });
                        L.marker(destCoords, { icon: destIcon }).addTo(orderMap).bindPopup(`Destination: ${data.shippingCity}`);

                        // Draw Path
                        L.polyline([hubCoords, destCoords], {
                            color: '#3B82F6',
                            weight: 3,
                            dashArray: '10, 10',
                            opacity: 0.6
                        }).addTo(orderMap);

                        orderMap.fitBounds([hubCoords, destCoords], { padding: [40, 40] });
                    }
                } catch (err) {
                    console.error('Geocoding error:', err);
                }
            }
        } else {
            trackingContent.innerHTML = `
                <div class="text-center py-10 space-y-4">
                    <i class="fa-solid fa-circle-exclamation text-4xl text-red-500 opacity-50"></i>
                    <p class="text-white font-semibold">${data.message || 'Order not found'}</p>
                    <p class="text-gray-500 text-sm">Please double-check your Order ID and try again.</p>
                </div>
            `;
        }
    } catch (err) {
        console.error(err);
        trackingContent.innerHTML = `<p class="text-red-500 text-center py-10">Error connecting to server.</p>`;
    } finally {
        trackBtn.disabled = false;
        trackBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }
}
