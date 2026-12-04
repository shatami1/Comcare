const ADMIN_COPY_EMAIL = 'accentGV@gmail.com';

function buildAdminMailto(subject, body) {
    const params = new URLSearchParams({
        cc: ADMIN_COPY_EMAIL,
        subject,
        body
    });

    return `mailto:admin@comcare.store?${params.toString()}`;
}

// Payment page: Link Complete Information to cart info section
document.addEventListener('DOMContentLoaded', function() {
    var completeInfoBtn = document.getElementById('completeInfoBtn');
    if (completeInfoBtn && window.location.pathname.endsWith('payment.html')) {
        completeInfoBtn.addEventListener('click', function(e) {
            // Go to cart page and scroll to customer info section
            window.location.href = 'pricing.html#customerSection';
            e.preventDefault();
        });
    }
});
// Customer Info Alert: Scroll and reveal customer info section
document.addEventListener('DOMContentLoaded', function() {
    var completeInfoBtn = document.getElementById('completeInfoBtn');
    var customerSection = document.getElementById('customerSection');
    var emailSection = document.getElementById('emailSection');
    var checkoutBtn = document.getElementById('checkoutBtn');
    var alertBox = document.getElementById('customerInfoAlert');
    if (completeInfoBtn && customerSection) {
        completeInfoBtn.addEventListener('click', function() {
            customerSection.style.display = '';
            if (emailSection) emailSection.style.display = '';
            if (checkoutBtn) checkoutBtn.style.display = '';
            if (alertBox) alertBox.style.display = 'none';
            customerSection.scrollIntoView({behavior: 'smooth', block: 'center'});
        });
    }
});
// Show customer info, delivery address, and email section when user selects to pay
document.addEventListener('DOMContentLoaded', function() {
    var showEmailBtn = document.getElementById('showEmailBtn');
    var customerSection = document.getElementById('customerSection');
    var emailSection = document.getElementById('emailSection');
    var checkoutBtn = document.getElementById('checkoutBtn');
    if (showEmailBtn && customerSection && emailSection && checkoutBtn) {
        showEmailBtn.addEventListener('click', function() {
            customerSection.style.display = '';
            emailSection.style.display = '';
            checkoutBtn.style.display = '';
            showEmailBtn.style.display = 'none';
            // Make email required only when visible
            var emailInput = document.getElementById('cartEmail');
            if (emailInput) emailInput.required = true;
        });
    }
});
// Email Cart for Discount
function generateCartEmailLink() {
    const cartItems = getStoredCart();
    const lines = ['Discount Request for MOON LIGHTING INC. DBA Comfort Care Cart:', ''];
    if (!cartItems.length) {
        lines.push('No items in cart.');
    } else {
        cartItems.forEach(item => {
            lines.push(`Item: ${item.name || item.equipment || ''}, Model: ${item.model || ''}, Rate: ${item.rateType || item.rate || ''}, Quantity: ${item.quantity || 1}, Price: $${item.unitPrice || item.price || 0}`);
        });
        lines.push('', `Total: $${getStoredCheckoutTotal()}`);
    }
    const subject = 'MOON LIGHTING INC. DBA Comfort Care Cart Discount Request';
    const mailto = buildAdminMailto(subject, lines.join('\n'));
    const links = document.querySelectorAll('#cartEmailLink');
    links.forEach(link => link.setAttribute('href', mailto));
}

document.addEventListener('DOMContentLoaded', generateCartEmailLink);
window.addEventListener('storage', generateCartEmailLink);
// Update email link after cart changes
function patchCartEmailLinkUpdates() {
    [
        'add-to-cart',
        'cart-remove',
        'floating-cart-remove',
        'cartCheckoutForm',
        'checkoutBtn',
        'showEmailBtn'
    ].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('click', () => setTimeout(generateCartEmailLink, 100));
        }
    });
}
document.addEventListener('DOMContentLoaded', patchCartEmailLinkUpdates);
// ============================================
// COMFORTCARE - JAVASCRIPT FUNCTIONALITY
// Mobility Equipment Rental Website
// ============================================

function showCheckoutReturnNotice() {
    const params = new URLSearchParams(window.location.search);
    const checkoutStatus = params.get('checkout');
    const isSubscriptionSuccess = checkoutStatus === 'subscription-success';
    if (checkoutStatus !== 'success' && !isSubscriptionSuccess) {
        return;
    }

    localStorage.removeItem('pricingCartItems');
    localStorage.removeItem('comfortCareSelectedOffer');
    localStorage.removeItem('checkoutSnapshotTotal');

    const heroContainer = document.querySelector('.hero .container') || document.querySelector('main') || document.body;
    const notice = document.createElement('div');
    notice.className = 'checkout-return-banner';
    if (isSubscriptionSuccess) {
        localStorage.removeItem('comfortCareRecoveryPackage');
        notice.innerHTML = `
            <strong>Monthly recovery package started.</strong>
            <span>Square will email a receipt and manage the recurring monthly billing. Comfort Care will contact you to confirm package details and delivery needs.</span>
        `;
    } else {
        notice.innerHTML = `
            <strong>Payment received.</strong>
            <span>Square will send a receipt to the email used at checkout. Comfort Care will contact you to confirm delivery and setup.</span>
        `;
    }
    heroContainer.prepend(notice);

    if (typeof updateHeaderCart === 'function') {
        updateHeaderCart();
    }
}

document.addEventListener('DOMContentLoaded', showCheckoutReturnNotice);

function getStoredCart() {
    try {
        const stored = JSON.parse(localStorage.getItem('pricingCartItems'));
        return Array.isArray(stored) ? stored : [];
    } catch (error) {
        return [];
    }
}

function getCartSummary(cartItems = getStoredCart()) {
    return cartItems.reduce(
        (acc, item) => {
            const quantity = Number(item.quantity || 0);
            const unitPrice = Number(item.unitPrice || 0);
            acc.count += quantity;
            acc.total += unitPrice * quantity;
            return acc;
        },
        { count: 0, total: 0 }
    );
}

const FIRST_WEEK_BED_DELIVERY_INSTALLATION_FEE = 149;
// Old package links must never open a payable or empty Economy cart.
function retireEconomyHomeSetupOffer() {
    const isRetiredItem = item => item.offerCode === 'ECONOMY_HOME_SETUP_PACKAGE'
        || item.name === 'ComCare Economy Home Setup Package';
    const cart = getStoredCart();
    const remaining = cart.filter(item => !isRetiredItem(item));
    if (remaining.length !== cart.length) {
        localStorage.setItem('pricingCartItems', JSON.stringify(remaining));
        localStorage.removeItem('checkoutSnapshotTotal');
        localStorage.removeItem('comfortCareSelectedOffer');
    }
    if (new URLSearchParams(window.location.search).get('offer') === 'economy-home-setup') {
        window.location.replace('one-touch-solution.html');
        return true;
    }
    return false;
}

function isPausedMedlineBed(item) {
    const name = String(item?.name || item?.equipment || '').trim().replace(/\s+/g, ' ').toLowerCase();
    return ["medline medlite homecare bed rental","medline bariatric homecare bed rental"].includes(name);
}

function removePausedMedlineBedsFromCart() {
    const cart = getStoredCart();
    const remaining = cart.filter(item => !isPausedMedlineBed(item));
    if (remaining.length === cart.length) return;
    localStorage.setItem('pricingCartItems', JSON.stringify(remaining));
    localStorage.removeItem('checkoutSnapshotTotal');
    saveCheckoutSnapshot(remaining);
}

// Run before cart rendering and checkout listeners.
removePausedMedlineBedsFromCart();
retireEconomyHomeSetupOffer();

function initAutomatedOrderRequest() {
    const form = document.getElementById('automatedOrderForm');
    if (!form) {
        return;
    }

    const message = document.getElementById('automatedOrderMessage');
    const submitButton = form.querySelector('button[type="submit"]');

    function setMessage(text, type) {
        if (!message) {
            return;
        }
        message.textContent = text || '';
        message.classList.remove('success', 'error');
        if (type) {
            message.classList.add(type);
        }
    }

    function splitAddress(address) {
        const parts = String(address || '').split(',').map(part => part.trim()).filter(Boolean);
        return {
            address: parts[0] || String(address || '').trim(),
            city: parts[1] || '',
            state: parts[2] || 'GA'
        };
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const cart = getStoredCart();
        if (!cart.length) {
            setMessage('Please add at least one rental item to the cart first.', 'error');
            return;
        }

        const rawAddress = document.getElementById('autoOrderAddress')?.value.trim() || '';
        const addressParts = splitAddress(rawAddress);
        const customer = {
            name: document.getElementById('autoOrderName')?.value.trim(),
            phone: document.getElementById('autoOrderPhone')?.value.trim(),
            email: document.getElementById('autoOrderEmail')?.value.trim(),
            zip: document.getElementById('autoOrderZip')?.value.trim(),
            address: addressParts.address,
            city: addressParts.city,
            state: addressParts.state,
            startDate: document.getElementById('autoOrderStartDate')?.value || '',
            endDate: document.getElementById('autoOrderEndDate')?.value || '',
            notes: document.getElementById('autoOrderNotes')?.value.trim()
        };

        if (!customer.name || !customer.phone || !customer.zip) {
            setMessage('Name, phone, and ZIP are required.', 'error');
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = 'Sending request...';
        setMessage('Preparing your order summary...', 'success');

        try {
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ customer, items: cart })
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data.message || data.error || 'Order request could not be saved.');
            }

            localStorage.setItem('customerInfo', JSON.stringify(customer));
            localStorage.setItem('lastComcareOrderId', data.order?.id || '');
            setMessage('Order request received. ComCare will confirm availability and payment/delivery next steps.', 'success');
            form.reset();
        } catch (error) {
            setMessage(error.message, 'error');
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Submit Order Request';
        }
    });
}

document.addEventListener('DOMContentLoaded', initAutomatedOrderRequest);

function createFirstWeekBedOfferCart(bedName, bedModel, afterWeekPrice) {
    return [
        {
            name: bedName,
            model: bedModel,
            rateType: 'Weekly rate - first week free',
            unitPrice: 0,
            quantity: 1,
            offerCode: 'FIRST_WEEK_FREE_HOSPITAL_BED',
            afterWeekPrice: Number(afterWeekPrice || 0)
        },
        {
            name: 'Delivery + Installation',
            model: 'Hospital bed special offer',
            rateType: 'One-time fee',
            unitPrice: FIRST_WEEK_BED_DELIVERY_INSTALLATION_FEE,
            quantity: 1,
            offerCode: 'FIRST_WEEK_FREE_HOSPITAL_BED'
        }
    ];
}

function initHospitalBedOfferChooser() {
    const buttons = document.querySelectorAll('.offer-bed-select');
    if (!buttons.length) {
        return;
    }

    buttons.forEach(button => {
        button.addEventListener('click', function() {
            const bedName = this.dataset.bedName || 'Hospital Bed';
            const bedModel = this.dataset.bedModel || 'Standard';
            const afterWeekPrice = this.dataset.afterWeekPrice || '0';
            const cart = createFirstWeekBedOfferCart(bedName, bedModel, afterWeekPrice);

            localStorage.setItem('pricingCartItems', JSON.stringify(cart));
            saveCheckoutSnapshot(cart);
            localStorage.setItem('comfortCareSelectedOffer', JSON.stringify({
                code: 'FIRST_WEEK_FREE_HOSPITAL_BED',
                bedName,
                bedModel,
                afterWeekPrice,
                deliveryInstallationFee: FIRST_WEEK_BED_DELIVERY_INSTALLATION_FEE
            }));

            updateHeaderCart();
            updateCartEmailLink();
            window.location.href = 'payment.html';
        });
    });
}

function saveCheckoutSnapshot(cartItems = getStoredCart()) {
    const summary = getCartSummary(cartItems);
    localStorage.setItem('pricingCartTotal', summary.total.toFixed(2));
    localStorage.setItem('pricingCartCount', String(summary.count));
}

function getStoredCheckoutTotal() {
    const urlTotal = Number(new URLSearchParams(window.location.search).get('total'));
    if (Number.isFinite(urlTotal) && urlTotal > 0) {
        return urlTotal;
    }

    const savedTotal = Number(localStorage.getItem('pricingCartTotal'));
    if (Number.isFinite(savedTotal) && savedTotal > 0) {
        return savedTotal;
    }

    return 0;
}

function getCheckoutSessionEndpoint() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        return `${window.location.origin}/create-checkout-session`;
    }

    // Local file previews need the Node checkout server running.
    return 'http://localhost:3000/create-checkout-session';
}

function getCheckoutHealthEndpoint() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        return `${window.location.origin}/checkout-health`;
    }

    // Local file previews need the Node checkout server running.
    return 'http://localhost:3000/checkout-health';
}

function setCheckoutStatusBadge(message, state) {
    const badge = document.getElementById('checkoutStatusBadge');
    if (!badge) {
        return;
    }

    badge.textContent = message;
    badge.classList.remove('checkout-status-info', 'checkout-status-success', 'checkout-status-error');

    if (state === 'success') {
        badge.classList.add('checkout-status-success');
        return;
    }

    if (state === 'error') {
        badge.classList.add('checkout-status-error');
        return;
    }

    badge.classList.add('checkout-status-info');
}

function setCheckoutStatusRetryState(isBusy) {
    const retryBtn = document.getElementById('checkoutStatusRetry');
    if (!retryBtn) {
        return;
    }

    retryBtn.disabled = isBusy;
    retryBtn.textContent = isBusy ? 'Checking...' : 'Retry';
}

function bindCheckoutStatusRetry() {
    const retryBtn = document.getElementById('checkoutStatusRetry');
    if (!retryBtn || retryBtn.dataset.bound === 'true') {
        return;
    }

    retryBtn.dataset.bound = 'true';
    retryBtn.addEventListener('click', function() {
        updateCheckoutStatusBadge();
    });
}

async function updateCheckoutStatusBadge() {
    const badge = document.getElementById('checkoutStatusBadge');
    if (!badge) {
        return;
    }

    setCheckoutStatusRetryState(true);
    setCheckoutStatusBadge('Checking checkout connection...', 'info');

    try {
        const response = await fetch(getCheckoutHealthEndpoint(), {
            method: 'GET',
            headers: {
                'Cache-Control': 'no-cache'
            }
        });

        if (!response.ok) {
            throw new Error('Checkout server not reachable.');
        }

        const payload = await response.json();
        if (payload?.status === 'ok') {
            setCheckoutStatusBadge('Checkout connected: Square is ready.', 'success');
            setCheckoutStatusRetryState(false);
            return;
        }

        const reason = payload?.message || 'Square configuration issue.';
        setCheckoutStatusBadge(`Checkout issue: ${reason}`, 'error');
        setCheckoutStatusRetryState(false);
    } catch (error) {
        setCheckoutStatusBadge('Checkout status is temporarily unavailable. You can still try Square checkout, or email admin@comcare.store for help.', 'info');
        setCheckoutStatusRetryState(false);
    }
}

function buildStripeItemsFromCart(cart) {
    return cart
        .map(item => ({
            name: item.name,
            model: item.model,
            rate: item.rateType,
            price: Number(item.unitPrice),
            quantity: Number(item.quantity)
        }))
        .filter(item => item.name && item.price > 0 && item.quantity > 0);
}

function bindDynamicStripeCheckout(button) {
    if (!button || button.dataset.checkoutBound === 'true') {
        return;
    }

    button.dataset.checkoutBound = 'true';

    button.addEventListener('click', async function() {
        const cart = getStoredCart();
        const stripeItems = buildStripeItemsFromCart(cart);

        if (stripeItems.length === 0) {
            alert('Your cart is empty. Add items before checkout.');
            return;
        }

        const originalText = button.textContent;
        button.disabled = true;
        button.textContent = 'Processing...';

        try {
            const response = await fetch(getCheckoutSessionEndpoint(), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ items: stripeItems })
            });

            if (!response.ok) {
                let serverMessage = `Checkout server returned ${response.status}.`;
                const responseText = await response.text();
                try {
                    const errorPayload = JSON.parse(responseText);
                    serverMessage = errorPayload?.error || errorPayload?.message || serverMessage;
                } catch (parseError) {
                    if (responseText.trim()) {
                        serverMessage = responseText.trim().slice(0, 240);
                    }
                }
                throw new Error(serverMessage);
            }

            const data = await response.json();
            if (!data?.url) {
                throw new Error(data?.error || 'No checkout URL returned.');
            }

            window.location.href = data.url;
        } catch (error) {
            console.error('Square checkout failed:', error);
            const message = error?.message || 'Unable to start secure checkout.';
            const liveChargeBlocked = message.toLowerCase().includes('square checkout is not active') || message.toLowerCase().includes('cannot currently make live charges');
            button.disabled = false;
            button.textContent = originalText;
            if (window.location.protocol === 'file:' && message.toLowerCase().includes('failed to fetch')) {
                alert('Local checkout server is not running. Open PowerShell in the website folder, run npm start, then open http://localhost:3000/pricing.html to test payment.');
            } else if (message.toLowerCase().includes('could not be authorized') || message.toLowerCase().includes('unauthorized')) {
                alert('Square checkout is connected, but Square rejected the access token. Update SQUARE_ACCESS_TOKEN and SQUARE_LOCATION_ID in Vercel, or in the local .env file for testing.');
            } else if (liveChargeBlocked) {
                alert('Payment is not ready yet. Please email admin@comcare.store or call 678-242-9309 to complete this order while Square checkout is being configured.');
            } else {
                alert(`Unable to start secure checkout: ${message}`);
            }
        }
    });
}

const RECOVERY_PACKAGE_CART_ITEMS = {
    essential: {
        name: 'Essential Recovery',
        price: 49
    },
    comfort: {
        name: 'Comfort Recovery',
        price: 149
    },
    extend: {
        name: 'Comfort Extend',
        price: 249
    },
    plus: {
        name: 'Comfort Plus',
        price: 399
    }
};

function setRecoveryPackageCheckoutMessage(message, state = 'info') {
    const messageEl = document.getElementById('recoveryPackageCheckoutMessage');
    if (!messageEl) {
        return;
    }

    messageEl.textContent = message;
    messageEl.classList.remove('is-visible', 'is-info', 'is-error');

    if (message) {
        messageEl.classList.add('is-visible', state === 'error' ? 'is-error' : 'is-info');
    }
}

function createRecoveryPackageCartItem(packageCode, packageInfo) {
    return {
        name: `${packageInfo.name} Support Package`,
        model: 'Recovery support package - first month charge',
        rateType: 'One-time package charge',
        unitPrice: packageInfo.price,
        quantity: 1,
        offerCode: 'RECOVERY_SUPPORT_PACKAGE',
        packageCode,
        manualRenewal: true
    };
}

function bindRecoveryPackageCheckoutButtons() {
    const packageButtons = document.querySelectorAll('.recovery-package-checkout[data-package-code]');
    if (!packageButtons.length) {
        return;
    }

    packageButtons.forEach(button => {
        if (button.dataset.packageCartBound === 'true') {
            return;
        }

        button.dataset.packageCartBound = 'true';
        button.addEventListener('click', function(event) {
            event.preventDefault();

            const packageCode = String(this.dataset.packageCode || '').trim().toLowerCase();
            const packageInfo = RECOVERY_PACKAGE_CART_ITEMS[packageCode];

            if (!packageInfo) {
                window.location.href = this.href;
                return;
            }

            const currentCart = getStoredCart();
            const cartWithoutRecoveryPackages = currentCart.filter(item => item.offerCode !== 'RECOVERY_SUPPORT_PACKAGE');
            const nextCart = [
                ...cartWithoutRecoveryPackages,
                createRecoveryPackageCartItem(packageCode, packageInfo)
            ];

            localStorage.setItem('pricingCartItems', JSON.stringify(nextCart));
            saveCheckoutSnapshot(nextCart);
            localStorage.setItem('comfortCareRecoveryPackage', JSON.stringify({
                packageCode,
                name: packageInfo.name,
                price: packageInfo.price,
                cadence: 'monthly',
                billingMode: 'manual-renewal'
            }));

            updateHeaderCart();
            updateCartEmailLink();
            this.textContent = 'Added - opening cart...';
            setRecoveryPackageCheckoutMessage(`${packageInfo.name} was added to the cart as a first-month package charge. Future monthly renewals can be handled manually by Comfort Care.`, 'info');
            window.setTimeout(() => {
                window.location.href = 'pricing.html';
            }, 450);
        });
    });
}

document.addEventListener('DOMContentLoaded', bindRecoveryPackageCheckoutButtons);

function updateHeaderCart() {
    const countEl = document.getElementById('headerCartCount');
    const totalEl = document.getElementById('headerCartTotal');
    if (!countEl || !totalEl) {
        return;
    }

    const cart = getStoredCart();
    const summary = getCartSummary(cart);

    countEl.textContent = `${summary.count} ${summary.count === 1 ? 'item' : 'items'}`;
    totalEl.textContent = `$${summary.total.toFixed(2)}`;
    saveCheckoutSnapshot(cart);
}

function updateCartEmailLink() {
    const link = document.getElementById('cartEmailLink');
    if (!link) {
        return;
    }

    const cart = getStoredCart();
    if (cart.length === 0) {
        link.href = buildAdminMailto('MOON LIGHTING INC. DBA Comfort Care Discount Request', 'My cart is currently empty.');
        return;
    }

    let total = 0;
    const lines = cart.map((item, index) => {
        const quantity = Number(item.quantity || 0);
        const unitPrice = Number(item.unitPrice || 0);
        const itemTotal = unitPrice * quantity;
        total += itemTotal;
        return `${index + 1}. ${item.name} ${item.model} | ${item.rateType} | Qty ${quantity} | $${itemTotal.toFixed(2)}`;
    });

    const subject = 'MOON LIGHTING INC. DBA Comfort Care Discount Request';
    const body = [
        'Hello MOON LIGHTING INC. DBA Comfort Care,',
        '',
        'Please review my cart for available discounts:',
        ...lines,
        '',
        `Total: $${total.toFixed(2)}`,
        '',
        'Name:',
        'Phone:',
        'Email:'
    ].join('\n');

    link.href = buildAdminMailto(subject, body);
}

// Mobile Navigation Toggle
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }

    // Close menu when a link is clicked
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            if (hamburger) {
                hamburger.classList.remove('active');
            }
        });
    });

    // Contact form submits directly to FormSubmit.co (no JavaScript handler)

    // Booking form submits directly to FormSubmit.co (no JavaScript handler)

    // Initialize pricing cart (pricing + order pages)
    if (
        document.querySelector('.pricing-item')
        || document.getElementById('cartCheckoutForm')
        || document.getElementById('cartItems')
    ) {
        initPricingCart();
    }

    updateHeaderCart();
    updateCartEmailLink();

    initMobileNavCartTabs();
    initHospitalBedOfferChooser();

    window.addEventListener('storage', function(event) {
        if (event.key === 'pricingCartItems') {
            updateHeaderCart();
            updateCartEmailLink();
        }
    });

    // Handle Edit Cart buttons - on mobile, open floating cart instead of navigating
    const editCartButtons = document.querySelectorAll('a[href="order.html"]');
    editCartButtons.forEach(button => {
        if (button.textContent.includes('Edit Cart')) {
            button.addEventListener('click', function(e) {
                // On mobile, show floating cart instead of navigating
                if (window.innerWidth <= 900) {
                    e.preventDefault();
                    const floatingCart = document.getElementById('floatingCart');
                    const showBtn = document.getElementById('showFloatingCart');
                    
                    if (floatingCart) {
                        floatingCart.style.display = 'flex';
                        if (showBtn) showBtn.style.display = 'none';
                    }
                }
                // On desktop, allow normal navigation to order.html
            });
        }
    });

    // Set minimum date to today
    const startDateInput = document.getElementById('startDate');
    const deliveryDateInput = document.getElementById('deliveryDate');
    if (startDateInput || deliveryDateInput) {
        const today = new Date().toISOString().split('T')[0];
        if (startDateInput) startDateInput.setAttribute('min', today);
        if (deliveryDateInput) deliveryDateInput.setAttribute('min', today);
    }

    // Sync rental days when changing dates
    const rentalDaysInput = document.getElementById('rentalDays');
    const startDate = document.getElementById('startDate');
    const endDate = document.getElementById('deliveryDate');

    if (rentalDaysInput && startDate) {
        rentalDaysInput.addEventListener('change', function() {
            if (startDate.value) {
                const start = new Date(startDate.value);
                const end = new Date(start);
                end.setDate(end.getDate() + parseInt(this.value));
                if (endDate) {
                    endDate.value = end.toISOString().split('T')[0];
                }
            }
        });
    }
});

function initMobileNavCartTabs() {
    const navCart = document.querySelector('.nav-cart');
    if (!navCart || window.innerWidth > 900) return;
    if (navCart.dataset.mobileTabsReady === 'true') return;

    const cartBox = navCart.querySelector('.cart-box');
    const navCartMain = navCart.querySelector('.nav-cart-main');
    const emailLink = navCart.querySelector('#cartEmailLink');
    if (!cartBox || !navCartMain) return;

    const editBtn = navCartMain.querySelector('a.btn-secondary');
    const payBtn = navCartMain.querySelector('a.btn-primary');

    const tabs = document.createElement('div');
    tabs.className = 'nav-cart-tabs';

    const tabCart = document.createElement('button');
    tabCart.type = 'button';
    tabCart.className = 'nav-cart-tab is-active';
    tabCart.textContent = 'Cart Summary';

    const tabPay = document.createElement('button');
    tabPay.type = 'button';
    tabPay.className = 'nav-cart-tab';
    tabPay.textContent = 'Pay Options';

    const panelCart = document.createElement('div');
    panelCart.className = 'nav-cart-panel is-active';

    const panelPay = document.createElement('div');
    panelPay.className = 'nav-cart-panel';

    panelCart.appendChild(cartBox);
    if (editBtn) panelCart.appendChild(editBtn);
    if (payBtn) panelPay.appendChild(payBtn);
    if (emailLink) panelPay.appendChild(emailLink);

    navCartMain.remove();

    tabs.appendChild(tabCart);
    tabs.appendChild(tabPay);

    navCart.prepend(panelPay);
    navCart.prepend(panelCart);
    navCart.prepend(tabs);

    function setActiveTab(active) {
        const isCart = active === 'cart';
        tabCart.classList.toggle('is-active', isCart);
        tabPay.classList.toggle('is-active', !isCart);
        panelCart.classList.toggle('is-active', isCart);
        panelPay.classList.toggle('is-active', !isCart);
    }

    tabCart.addEventListener('click', function() {
        setActiveTab('cart');
    });

    tabPay.addEventListener('click', function() {
        setActiveTab('pay');
    });

    navCart.dataset.mobileTabsReady = 'true';
}

// ============================================
// CONTACT FORM - Submits directly to FormSubmit.co
// No JavaScript handler needed
// ============================================

// ============================================
// BOOKING FORM - Submits directly to FormSubmit.co
// No JavaScript handler needed
// ============================================

// ============================================
// FORM VALIDATION
// ============================================

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePhone(phone) {
    const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
    return phoneRegex.test(phone.replace(/\D/g, '').length >= 10 ? phone : '');
}

function validateZipCode(zipCode) {
    const zipRegex = /^\d{5}(-\d{4})?$/;
    return zipRegex.test(zipCode);
}

// ============================================
// PRICING CART + STRIPE CHECKOUT
// ============================================

function initPricingCart() {
    const cartItemsEl = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    const cartForm = document.getElementById('cartCheckoutForm');
    const cartMessageEl = document.getElementById('cartMessage');
    const pricingMessageEl = document.getElementById('cartAddMessage');
    const cart = loadCart();
    const rateLabels = {
        daily: 'Daily',
        weekly: 'Weekly',
        monthly: 'Monthly'
    };
    const stripePaymentLink = 'https://buy.stripe.com/6oU28t7f16xQdW12QP24001';

    const itemRows = document.querySelectorAll('.pricing-item');
    itemRows.forEach(row => {
        const addButton = row.querySelector('.add-to-cart');
        if (!addButton) {
            return;
        }

        addButton.addEventListener('click', () => {
            const rateSelect = row.querySelector('.rate-select');
            const qtyInput = row.querySelector('.qty-input');
            const rateType = rateSelect ? rateSelect.value : 'daily';
            const quantity = Math.max(parseInt(qtyInput?.value, 10) || 1, 1);

            const prices = {
                daily: parseFloat(row.dataset.daily || '0'),
                weekly: parseFloat(row.dataset.weekly || '0'),
                monthly: parseFloat(row.dataset.monthly || '0')
            };

            const unitPrice = prices[rateType] || 0;
            const name = row.dataset.name || 'Item';
            const model = row.dataset.model || '';
            const rateLabel = row.dataset.rateLabel || rateType;

            const existing = cart.find(item => item.name === name && item.model === model && item.rateType === rateLabel);
            if (existing) {
                existing.quantity += quantity;
            } else {
                cart.push({
                    name,
                    model,
                    rateType: rateLabel,
                    unitPrice,
                    quantity
                });
            }

            if (qtyInput) {
                qtyInput.value = '1';
            }

            saveCart(cart);
            renderCart();
            // Update Square button if present
            if (typeof updateStripeButton === 'function') {
                updateStripeButton();
            }
            showPricingMessage('Item added to cart. Use Go to Pay Page when ready.', 'success');
        });
    });

    if (cartItemsEl && cartTotalEl) {
        renderCart();
    }

    if (!cartForm) {
        return;
    }

    cartForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (cart.length === 0) {
            showCartMessage('Add at least one item before checking out.', 'error');
            return;
        }

        const customer = {
            name: document.getElementById('cartName')?.value.trim(),
            email: document.getElementById('cartEmail')?.value.trim(),
            phone: document.getElementById('cartPhone')?.value.trim(),
            address: document.getElementById('cartAddress')?.value.trim(),
            city: document.getElementById('cartCity')?.value.trim(),
            state: document.getElementById('cartState')?.value.trim(),
            zip: document.getElementById('cartZip')?.value.trim(),
            startDate: document.getElementById('cartStartDate')?.value,
            endDate: document.getElementById('cartEndDate')?.value,
            notes: document.getElementById('cartNotes')?.value.trim()
        };

        if (!customer.name || !customer.email || !customer.phone || !customer.address || 
            !customer.city || !customer.state || !customer.zip || !customer.startDate || !customer.endDate) {
            showCartMessage('Please complete all required fields.', 'error');
            return;
        }

        // Save customer information to localStorage
        localStorage.setItem('customerInfo', JSON.stringify(customer));

        showCartMessage('Information saved! Redirecting to payment...', 'success');
        // Redirect to payment page instead
        setTimeout(() => {
            window.location.href = 'payment.html';
        }, 1000);

    });

    function renderCart() {
        if (!cartItemsEl || !cartTotalEl) {
            return;
        }

        cartItemsEl.innerHTML = '';

        if (cart.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'cart-empty';
            empty.textContent = 'No items added yet.';
            cartItemsEl.appendChild(empty);
            cartTotalEl.textContent = '$0.00';
            updateHeaderCart();
            updateCartEmailLink();
            return;
        }

        let total = 0;
        cart.forEach((item, index) => {
            const itemTotal = item.unitPrice * item.quantity;
            total += itemTotal;

            const card = document.createElement('div');
            card.className = 'cart-item';

            const header = document.createElement('div');
            header.className = 'cart-item-header';

            const title = document.createElement('div');
            title.className = 'cart-item-name';
            title.textContent = item.name;

            const price = document.createElement('div');
            price.className = 'cart-item-name';
            price.textContent = `$${itemTotal.toFixed(2)}`;

            header.appendChild(title);
            header.appendChild(price);

            const meta = document.createElement('div');
            meta.className = 'cart-item-meta';
            const displayRate = rateLabels[item.rateType] || item.rateType || 'Item';
            meta.textContent = `${item.model} | ${displayRate} | Qty ${item.quantity}`;

            const actions = document.createElement('div');
            actions.className = 'cart-item-actions';

            const unit = document.createElement('span');
            unit.textContent = `$${item.unitPrice.toFixed(2)} each`;

            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'cart-remove';
            remove.textContent = '🗑️ Remove';
            remove.addEventListener('click', () => {
                cart.splice(index, 1);
                saveCart(cart);
                renderCart();
                // Update Square button if present
                if (typeof updateStripeButton === 'function') {
                    updateStripeButton();
                }
            });

            actions.appendChild(unit);
            actions.appendChild(remove);

            card.appendChild(header);
            card.appendChild(meta);
            card.appendChild(actions);

            cartItemsEl.appendChild(card);
        });

        cartTotalEl.textContent = `$${total.toFixed(2)}`;
        updateHeaderCart();
        updateCartEmailLink();
    }

    function showCartMessage(message, type) {
        if (!cartMessageEl) {
            return;
        }

        cartMessageEl.textContent = message;
        cartMessageEl.classList.remove('success', 'error');
        if (type) {
            cartMessageEl.classList.add(type);
        }
    }

    function showPricingMessage(message, type) {
        if (!pricingMessageEl) {
            return;
        }

        pricingMessageEl.textContent = message;
        pricingMessageEl.classList.remove('success', 'error');
        if (type) {
            pricingMessageEl.classList.add(type);
        }
    }

    function loadCart() {
        try {
            const stored = JSON.parse(localStorage.getItem('pricingCartItems'));
            return Array.isArray(stored) ? stored : [];
        } catch (error) {
            return [];
        }
    }

    function saveCart(items) {
        localStorage.setItem('pricingCartItems', JSON.stringify(items));
        saveCheckoutSnapshot(items);
    }

    // Load existing customer information if available
    const savedCustomerInfo = localStorage.getItem('customerInfo');
    if (savedCustomerInfo) {
        try {
            const customerData = JSON.parse(savedCustomerInfo);
            if (document.getElementById('cartName')) document.getElementById('cartName').value = customerData.name || '';
            if (document.getElementById('cartEmail')) document.getElementById('cartEmail').value = customerData.email || '';
            if (document.getElementById('cartPhone')) document.getElementById('cartPhone').value = customerData.phone || '';
            if (document.getElementById('cartAddress')) document.getElementById('cartAddress').value = customerData.address || '';
            if (document.getElementById('cartCity')) document.getElementById('cartCity').value = customerData.city || '';
            if (document.getElementById('cartState')) document.getElementById('cartState').value = customerData.state || '';
            if (document.getElementById('cartZip')) document.getElementById('cartZip').value = customerData.zip || '';
            if (document.getElementById('cartStartDate')) document.getElementById('cartStartDate').value = customerData.startDate || '';
            if (document.getElementById('cartEndDate')) document.getElementById('cartEndDate').value = customerData.endDate || '';
            if (document.getElementById('cartNotes')) document.getElementById('cartNotes').value = customerData.notes || '';
        } catch (e) {
            console.error('Error loading customer info:', e);
        }
    }
}

// ============================================
// MESSAGE DISPLAY FUNCTIONS
// ============================================

function showFormMessage(message, type) {
    const messageDiv = document.getElementById('formMessage');
    if (messageDiv) {
        messageDiv.textContent = message;
        messageDiv.className = `form-message ${type}`;
        messageDiv.style.display = 'block';
        
        // Scroll to message
        messageDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        // Hide after 5 seconds if success
        if (type === 'success') {
            setTimeout(() => {
                messageDiv.style.display = 'none';
            }, 5000);
        }
    }
}

function showBookingMessage(message, type) {
    const messageDiv = document.getElementById('formMessage');
    if (messageDiv) {
        messageDiv.textContent = message;
        messageDiv.className = `form-message ${type}`;
        messageDiv.style.display = 'block';
        
        // Scroll to message
        messageDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        // Hide after 5 seconds if success
        if (type === 'success') {
            setTimeout(() => {
                messageDiv.style.display = 'none';
            }, 5000);
        }
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Add active class to current page navigation
document.addEventListener('DOMContentLoaded', function() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
});

// ============================================
// ANALYTICS & TRACKING
// ============================================

// Log page views
function logPageView() {
    const pageData = {
        page: window.location.pathname,
        title: document.title,
        timestamp: new Date().toLocaleString(),
        userAgent: navigator.userAgent
    };
    console.log('Page View:', pageData);
    
    // Save to localStorage
    let pageViews = JSON.parse(localStorage.getItem('pageViews')) || [];
    pageViews.push(pageData);
    localStorage.setItem('pageViews', JSON.stringify(pageViews));
}

// Track link clicks
document.addEventListener('click', function(e) {
    const link = e.target.closest('a');
    if (link && (link.href.startsWith('http') || link.href.includes('@'))) {
        const clickData = {
            link: link.href,
            pageTitle: document.title,
            timestamp: new Date().toLocaleString()
        };
        console.log('External Link Click:', clickData);
    }
});

// Log page view on load
logPageView();

// ============================================
// FORM AUTO-FILL FROM PREVIOUS VISIT
// ============================================

function autoFillFormFromLocalStorage() {
    const savedData = localStorage.getItem('userInfo');
    if (savedData) {
        const data = JSON.parse(savedData);
        const nameField = document.getElementById('name') || document.getElementById('fullName');
        const emailField = document.getElementById('email');
        const phoneField = document.getElementById('phone');
        
        if (nameField) nameField.value = data.name || '';
        if (emailField) emailField.value = data.email || '';
        if (phoneField) phoneField.value = data.phone || '';
    }
}

// Save form data on blur (auto-save)
document.addEventListener('blur', function(e) {
    if (e.target.matches('input[type="text"], input[type="email"], input[type="tel"]')) {
        const nameField = document.getElementById('name') || document.getElementById('fullName');
        const emailField = document.getElementById('email');
        const phoneField = document.getElementById('phone');
        
        if (nameField && emailField && phoneField) {
            localStorage.setItem('userInfo', JSON.stringify({
                name: nameField.value,
                email: emailField.value,
                phone: phoneField.value
            }));
        }
    }
}, true);

// Auto-fill on page load
document.addEventListener('DOMContentLoaded', autoFillFormFromLocalStorage);

// ============================================
// EQUIPMENT PRICE CALCULATOR
// ============================================

function calculateRentalPrice() {
    const equipmentSelect = document.getElementById('equipmentType');
    const rentalDaysInput = document.getElementById('rentalDays');
    
    if (!equipmentSelect || !rentalDaysInput) return;
    
    const equipmentPrices = {
        'hospital-bed': 45,
        'wheelchair': 20,
        'walker': 10,
        'rollator': 18,
        'knee-scooter': 18,
        'cane': 8,
        'transport-chair': 20,
        'mobility': 15
    };
    
    equipmentSelect.addEventListener('change', updatePrice);
    rentalDaysInput.addEventListener('change', updatePrice);
    
    function updatePrice() {
        const equipment = equipmentSelect.value;
        const days = parseInt(rentalDaysInput.value) || 0;
        
        if (equipment && days > 0) {
            const basePrice = equipmentPrices[equipment] || 0;
            const estimatedCost = basePrice * days;
            
            console.log(`Estimated cost: ${formatCurrency(estimatedCost)}`);
        }
    }
}

// ============================================
// FLOATING CART FUNCTIONALITY
// ============================================

function initFloatingCart() {
    const floatingCart = document.getElementById('floatingCart');
    const floatingCartItems = document.getElementById('floatingCartItems');
    const floatingCartTotal = document.getElementById('floatingCartTotal');
    const closeBtn = document.getElementById('closeFloatingCart');
    const toggleBtn = document.getElementById('toggleFloatingCart');
    const showBtn = document.getElementById('showFloatingCart');

    if (!floatingCart) return;

    function updateFloatingCart() {
        const cart = getStoredCart();

        if (cart.length === 0) {
            floatingCartItems.innerHTML = '<div class="floating-cart-empty">Your cart is empty</div>';
            if (floatingCartTotal) floatingCartTotal.textContent = '$0.00';
            return;
        }

        let total = 0;
        floatingCartItems.innerHTML = cart.map((item, index) => {
            const quantity = Number(item.quantity || 0);
            const unitPrice = Number(item.unitPrice || 0);
            const itemTotal = unitPrice * quantity;
            total += itemTotal;

            return `
                <div class="floating-cart-item">
                    <div class="floating-cart-item-details">
                        <div class="floating-cart-item-name">${item.name}</div>
                        <div class="floating-cart-item-meta">${item.model}</div>
                        <div class="floating-cart-item-qty">Qty: ${quantity} × $${unitPrice.toFixed(2)}</div>
                    </div>
                    <div class="floating-cart-item-right">
                        <div class="floating-cart-item-price">$${itemTotal.toFixed(2)}</div>
                        <button class="floating-cart-remove" data-index="${index}">×</button>
                    </div>
                </div>
            `;
        }).join('');

        if (floatingCartTotal) floatingCartTotal.textContent = `$${total.toFixed(2)}`;

        // Add remove button listeners
        const removeButtons = floatingCartItems.querySelectorAll('.floating-cart-remove');
        removeButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                cart.splice(index, 1);
                localStorage.setItem('pricingCartItems', JSON.stringify(cart));
                updateFloatingCart();
                updateHeaderCart();
                // Update Square button if present
                if (typeof updateStripeButton === 'function') {
                    updateStripeButton();
                }
                // Trigger storage event for other components
                window.dispatchEvent(new Event('storage'));
            });
        });
    }

    // Close button
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            floatingCart.style.display = 'none';
            if (showBtn) showBtn.style.display = 'inline-block';
        });
    }

    // Toggle button
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            floatingCart.style.display = 'none';
            if (showBtn) showBtn.style.display = 'inline-block';
        });
    }

    // Show button (for mobile when hidden)
    if (showBtn) {
        showBtn.addEventListener('click', function() {
            floatingCart.style.display = 'flex';
            showBtn.style.display = 'none';
        });
    }

    // Initial render
    updateFloatingCart();

    // Hide cart by default on mobile to avoid covering actions
    if (window.innerWidth <= 900) {
        floatingCart.style.display = 'none';
        if (showBtn) showBtn.style.display = 'inline-block';
    }

    // Update when storage changes
    window.addEventListener('storage', function(event) {
        if (event.key === 'pricingCartItems') {
            updateFloatingCart();
        }
    });

    // Make floating cart draggable (desktop only)
    if (window.innerWidth > 900) {
        makeElementDraggable(floatingCart);
    }

    // Close cart on backdrop click (mobile)
    floatingCart.addEventListener('click', function(e) {
        // Only close if clicking the backdrop (the cart itself, not its children)
        if (e.target === floatingCart && window.innerWidth <= 900) {
            floatingCart.style.display = 'none';
            if (showBtn) showBtn.style.display = 'inline-block';
        }
    });

    // Swipe down to close on mobile
    let touchStartY = 0;
    let touchEndY = 0;
    
    const cartHeader = floatingCart.querySelector('.floating-cart-header');
    if (cartHeader) {
        cartHeader.addEventListener('touchstart', function(e) {
            touchStartY = e.touches[0].clientY;
        });

        cartHeader.addEventListener('touchmove', function(e) {
            touchEndY = e.touches[0].clientY;
            const diff = touchEndY - touchStartY;
            
            // Allow dragging down only
            if (diff > 0 && window.innerWidth <= 900) {
                floatingCart.style.transform = `translateY(${diff}px)`;
                floatingCart.style.transition = 'none';
            }
        });

        cartHeader.addEventListener('touchend', function() {
            const diff = touchEndY - touchStartY;
            floatingCart.style.transition = 'transform 0.3s ease-out';
            
            // Close if dragged down more than 100px
            if (diff > 100 && window.innerWidth <= 900) {
                floatingCart.style.transform = 'translateY(100%)';
                setTimeout(() => {
                    floatingCart.style.display = 'none';
                    floatingCart.style.transform = '';
                    if (showBtn) showBtn.style.display = 'inline-block';
                }, 300);
            } else {
                floatingCart.style.transform = '';
            }
            
            touchStartY = 0;
            touchEndY = 0;
        });
    }
}

// Make elements draggable
function makeElementDraggable(element) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

    const header = element.querySelector('.floating-cart-header');
    if (header) {
        header.addEventListener('mousedown', dragMouseDown);
    } else {
        element.addEventListener('mousedown', dragMouseDown);
    }

    function dragMouseDown(e) {
        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.addEventListener('mouseup', closeDragElement);
        document.addEventListener('mousemove', elementDrag);
    }

    function elementDrag(e) {
        e.preventDefault();
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        element.style.top = (element.offsetTop - pos2) + 'px';
        element.style.left = (element.offsetLeft - pos1) + 'px';
    }

    function closeDragElement() {
        document.removeEventListener('mouseup', closeDragElement);
        document.removeEventListener('mousemove', elementDrag);
    }
}

// ============================================
// CHECKOUT PAGE FUNCTIONALITY
// ============================================

function initCheckoutPage() {
    const checkoutCartItems = document.getElementById('checkoutCartItems');
    const checkoutEmptyCart = document.getElementById('checkoutEmptyCart');
    const checkoutSummary = document.getElementById('checkoutSummary');
    const checkoutSubtotal = document.getElementById('checkoutSubtotal');
    const checkoutTotal = document.getElementById('checkoutTotal');
    const proceedToStripe = document.getElementById('proceedToStripe') || document.getElementById('stripeCheckoutBtn');
    const checkoutEmailLink = document.getElementById('checkoutEmailLink');

    if (!checkoutCartItems) return;

    const cart = getStoredCart();
    const storedOnlyTotal = getStoredCheckoutTotal();

    // Check if customer information is complete
    const customerInfo = localStorage.getItem('customerInfo');
    const isFirstWeekBedOfferCart = cart.some(item => item.offerCode === 'FIRST_WEEK_FREE_HOSPITAL_BED');
    const hasCustomerInfo = Boolean(customerInfo) || isFirstWeekBedOfferCart;
    const customerInfoAlert = document.getElementById('customerInfoAlert');
    if (customerInfoAlert) {
        customerInfoAlert.style.display = hasCustomerInfo ? 'none' : 'block';
    }
    if (false && !customerInfo) {
        // Show message to complete customer information
        checkoutCartItems.innerHTML = `
            <div class="cart-item" style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 20px;">
                <h4 style="color: #856404; margin-bottom: 10px;">⚠️ Customer Information Required</h4>
                <p style="margin-bottom: 15px;">Please complete your customer information and delivery details before proceeding to payment.</p>
                <a href="order.html" class="btn btn-primary">Complete Information</a>
            </div>
        `;
        if (proceedToStripe) proceedToStripe.style.display = 'none';
        if (checkoutSummary) checkoutSummary.style.display = 'none';
        return;
    }

    // Show empty state or cart items
    if (cart.length === 0) {
        checkoutEmptyCart.style.display = 'block';
        if (checkoutSummary && storedOnlyTotal > 0) {
            if (checkoutSubtotal) checkoutSubtotal.textContent = `$${storedOnlyTotal.toFixed(2)}`;
            if (checkoutTotal) checkoutTotal.textContent = `$${storedOnlyTotal.toFixed(2)}`;
            checkoutSummary.style.display = 'block';
        } else if (checkoutSummary) {
            checkoutSummary.style.display = 'none';
        }
        if (proceedToStripe) proceedToStripe.style.display = 'none';
        return;
    }

    // Hide empty state
    checkoutEmptyCart.style.display = 'none';

    // Render cart items
    let total = 0;
    checkoutCartItems.innerHTML = cart.map((item, index) => {
        const quantity = Number(item.quantity || 0);
        const unitPrice = Number(item.unitPrice || 0);
        const itemTotal = unitPrice * quantity;
        const isFreeWeekBed = item.offerCode === 'FIRST_WEEK_FREE_HOSPITAL_BED' && unitPrice === 0;
        const priceLine = isFreeWeekBed ? '$0 weekly rate' : `$${unitPrice.toFixed(2)} × ${quantity}`;
        const totalLine = isFreeWeekBed ? '$0' : `$${itemTotal.toFixed(2)}`;
        total += itemTotal;

        return `
            <div class="cart-item">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p class="cart-item-meta">${item.model} • ${item.rateType}</p>
                    <p class="cart-item-price">${priceLine}</p>
                </div>
                <div class="cart-item-total">
                    <strong>${totalLine}</strong>
                    <button class="cart-remove" data-index="${index}">🗑️ Remove</button>
                </div>
            </div>
        `;
    }).join('');

    // Add remove button listeners
    const removeButtons = checkoutCartItems.querySelectorAll('.cart-remove');
    removeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            cart.splice(index, 1);
            localStorage.setItem('pricingCartItems', JSON.stringify(cart));
            initCheckoutPage(); // Re-render
            updateHeaderCart();
            // Update Square button if present
            if (typeof updateStripeButton === 'function') {
                updateStripeButton();
            }
        });
    });

    // Update totals
    if (checkoutSubtotal) checkoutSubtotal.textContent = `$${total.toFixed(2)}`;
    if (checkoutTotal) checkoutTotal.textContent = `$${total.toFixed(2)}`;
    if (checkoutSummary) checkoutSummary.style.display = 'block';
    saveCheckoutSnapshot(cart);
    if (proceedToStripe) proceedToStripe.style.display = hasCustomerInfo ? 'inline-flex' : 'none';

    // Update email link
    if (checkoutEmailLink) {
        const lines = cart.map((item, index) => {
            const quantity = Number(item.quantity || 0);
            const unitPrice = Number(item.unitPrice || 0);
            const itemTotal = unitPrice * quantity;
            return `${index + 1}. ${item.name} ${item.model} | ${item.rateType} | Qty ${quantity} | $${itemTotal.toFixed(2)}`;
        });

        const subject = 'MOON LIGHTING INC. DBA Comfort Care Discount Request';
        const body = [
            'Hello MOON LIGHTING INC. DBA Comfort Care,',
            '',
            'Please review my cart for available discounts:',
            ...lines,
            '',
            `Total: $${total.toFixed(2)}`,
            '',
            'Name:',
            'Phone:',
            'Email:'
        ].join('\n');

        checkoutEmailLink.href = buildAdminMailto(subject, body);
    }

    if (proceedToStripe) {
        bindDynamicStripeCheckout(proceedToStripe);
    }
}

// ============================================
// FLOATING STRIPE PANEL
// ============================================

function initFloatingStripePanel() {
    const stripePanel = document.getElementById('floatingStripePanel');
    const stripeBtn = document.getElementById('stripeCheckoutBtn');
    const closeBtn = document.getElementById('closeStripePanel');
    const stripeIframe = document.getElementById('stripeIframe');

    if (!stripePanel || !stripeBtn) return;

    bindDynamicStripeCheckout(stripeBtn);

    // Close Stripe panel
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            stripePanel.style.display = 'none';
            stripeIframe.src = ''; // Stop loading
        });
    }

    // Make panel draggable
    makeElementDraggable(stripePanel);

    // Close on ESC key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && stripePanel.style.display === 'flex') {
            stripePanel.style.display = 'none';
            stripeIframe.src = '';
        }
    });
}

// ============================================
// STRIPE BUTTON DISPLAY
// ============================================

function updateStripeButton() {
    const stripeBtn = document.getElementById('stripeCheckoutBtn');
    const stripeNotice = document.getElementById('stripeCartNotice');
    
    if (!stripeBtn) return;
    
    const cart = getStoredCart();
    const checkoutPageNeedsInfo = Boolean(document.getElementById('checkoutCartItems'))
        && !localStorage.getItem('customerInfo')
        && !cart.some(item => item.offerCode === 'FIRST_WEEK_FREE_HOSPITAL_BED');
    if (checkoutPageNeedsInfo) {
        stripeBtn.style.display = 'none';
        if (stripeNotice) {
            stripeNotice.style.display = 'block';
            stripeNotice.textContent = 'Complete customer information before payment.';
        }
        return;
    }
    
    if (cart.length === 0) {
        const storedOnlyTotal = getStoredCheckoutTotal();
        if (storedOnlyTotal > 0) {
            stripeBtn.style.display = 'block';
            stripeBtn.textContent = `💳 Proceed to Payment ($${storedOnlyTotal.toFixed(2)})`;
            if (stripeNotice) stripeNotice.style.display = 'none';
            return;
        }
        stripeBtn.style.display = 'none';
        if (stripeNotice) stripeNotice.style.display = 'block';
        return;
    }
    
    let total = 0;
    cart.forEach(item => {
        const quantity = Number(item.quantity || 0);
        const unitPrice = Number(item.unitPrice || 0);
        total += unitPrice * quantity;
    });

    saveCheckoutSnapshot(cart);
    
    stripeBtn.style.display = 'block';
    stripeBtn.textContent = `💳 Proceed to Payment ($${total.toFixed(2)})`;
    if (stripeNotice) stripeNotice.style.display = 'none';
}

// ============================================
// PAYMENT POPUP FUNCTIONALITY
// ============================================
// Removed - Pay buttons now link directly to pricing.html


// Initialize checkout page on load
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('checkoutCartItems')) {
        bindCheckoutStatusRetry();
        initCheckoutPage();
        updateCheckoutStatusBadge();
    }
    if (document.getElementById('floatingCart')) {
        initFloatingCart();
    }
    if (document.getElementById('floatingStripePanel')) {
        initFloatingStripePanel();
    }
    // Update Square button based on cart
    if (document.getElementById('stripeCheckoutBtn')) {
        updateStripeButton();
        // Update when cart changes
        window.addEventListener('storage', function(event) {
            if (event.key === 'pricingCartItems') {
                updateStripeButton();
            }
        });
    }
});
