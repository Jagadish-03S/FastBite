const fs = require('fs');
const path = require('path');

const htmlContent = `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>FastBite — Smart Canteen & Kitchen Management</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        brand: {
                            50: '#fff7ed',
                            100: '#ffedd5',
                            200: '#fed7aa',
                            500: '#f97316',
                            600: '#ea580c',
                            700: '#c2410c',
                            900: '#7c2d12',
                        }
                    }
                }
            }
        }
    </script>
    <style>
        body {
            font-family: 'Inter', sans-serif;
            background-color: #f8fafc;
            color: #0f172a;
            overflow-x: hidden;
        }

        .no-scrollbar::-webkit-scrollbar {
            display: none;
        }

        .no-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }

        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }

        @keyframes fadeUp {
            from {
                transform: translateY(12px);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }

        .animate-slide-right {
            animation: slideInRight 0.25s ease-out forwards;
        }

        .animate-fade-up {
            animation: fadeUp 0.25s ease-out forwards;
        }

        .glass-card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(12px);
        }
    </style>
</head>

<body class="min-h-screen flex flex-col antialiased selection:bg-orange-500 selection:text-white bg-slate-50 text-slate-900">

    <!-- Global Notification Toast Stack -->
    <div id="toast-container" class="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"></div>

    <!-- Main Navigation Bar -->
    <header id="main-header" class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs"></header>

    <!-- Main Root App Container -->
    <main id="app" class="flex-1 flex flex-col"></main>

    <!-- Global Modal Root Container -->
    <div id="modal-root"></div>

    <script>
        /*************************************************************************
         * FASTBITE CANTEEN SYSTEM — STATE, AUDIO ENGINE & PERSISTENCE
         *************************************************************************/

        const STORAGE_KEY = 'fastbite_canteen_state_v2';

        function getLogoSVG(sizeClass = "w-9 h-9") {
            return \`
            <div class="\${sizeClass} rounded-xl bg-gradient-to-br from-orange-500 via-amber-500 to-red-600 flex items-center justify-center shadow-md shadow-orange-500/25 shrink-0 relative overflow-hidden">
                <svg viewBox="0 0 36 36" fill="none" class="w-3/4 h-3/4 text-white" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20.5 3L9 19.5H17.5L15.5 33L27 16.5H18.5L20.5 3Z" fill="currentColor" stroke="white" stroke-width="1.5" stroke-linejoin="round"/>
                    <circle cx="28" cy="8" r="2.5" fill="#FEF08A"/>
                </svg>
            </div>
            \`;
        }

        const DEFAULT_MENU = [
            // BREAKFAST
            {
                id: 'm1',
                name: 'Masala Dosa & Sambar',
                category: 'Breakfast',
                price: 65,
                available: true,
                rating: 4.8,
                ratingCount: 142,
                popular: true,
                comboTag: 'Morning Bestseller',
                prepTime: '8 mins',
                image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80',
                desc: 'Crispy golden fermented crepe stuffed with spiced potato masala, coconut chutney & hot sambar.'
            },
            {
                id: 'm2',
                name: 'Steamed Idli Vada Combo',
                category: 'Breakfast',
                price: 50,
                available: true,
                rating: 4.6,
                ratingCount: 98,
                popular: false,
                comboTag: 'Light & Healthy',
                prepTime: '5 mins',
                image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
                desc: 'Two fluffy steamed rice cakes paired with crispy medu vada and trio of chutneys.'
            },
            {
                id: 'm3',
                name: 'Aloo Paratha with Curd',
                category: 'Breakfast',
                price: 60,
                available: true,
                rating: 4.7,
                ratingCount: 84,
                popular: true,
                comboTag: 'Chef Special',
                prepTime: '10 mins',
                image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=600&q=80',
                desc: 'Whole wheat flatbread stuffed with seasoned potatoes, served with chilled curd & pickle.'
            },
            {
                id: 'm4',
                name: 'Filter Coffee & Poha',
                category: 'Breakfast',
                price: 45,
                available: true,
                rating: 4.5,
                ratingCount: 64,
                popular: false,
                comboTag: 'Quick Bite',
                prepTime: '4 mins',
                image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
                desc: 'Flattened rice tempered with mustard, peanuts & curry leaves alongside authentic frothy filter coffee.'
            },
            // LUNCH
            {
                id: 'm5',
                name: 'Executive Veg Thali',
                category: 'Lunch',
                price: 110,
                available: true,
                rating: 4.9,
                ratingCount: 215,
                popular: true,
                comboTag: 'AI Top Pick • Full Meal',
                prepTime: '12 mins',
                image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
                desc: 'Paneer butter masala, dal tadka, seasonal veg, 3 chapatis, jeera rice, salad & gulab jamun.'
            },
            {
                id: 'm6',
                name: 'Hyderabadi Paneer Biryani',
                category: 'Lunch',
                price: 120,
                available: true,
                rating: 4.8,
                ratingCount: 178,
                popular: true,
                comboTag: 'Trending Now',
                prepTime: '10 mins',
                image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
                desc: 'Aromatic basmati rice slow-cooked with marinated cottage cheese, saffron, mint & cooling raita.'
            },
            {
                id: 'm7',
                name: 'Rajma Chawal Bowl',
                category: 'Lunch',
                price: 85,
                available: true,
                rating: 4.6,
                ratingCount: 112,
                popular: false,
                comboTag: 'Comfort Classic',
                prepTime: '7 mins',
                image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
                desc: 'Slow-simmered red kidney beans in rich onion-tomato gravy served over steamed basmati rice.'
            },
            {
                id: 'm8',
                name: 'Curd Rice & Pickle',
                category: 'Lunch',
                price: 55,
                available: false,
                rating: 4.4,
                ratingCount: 51,
                popular: false,
                comboTag: 'Cooling Meal',
                prepTime: '5 mins',
                image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80',
                desc: 'Creamy tempered yogurt rice garnished with pomegranate seeds, curry leaves and mango pickle.'
            },
            // SNACKS
            {
                id: 'm9',
                name: 'Punjabi Samosa (2 Pcs)',
                category: 'Snacks',
                price: 35,
                available: true,
                rating: 4.9,
                ratingCount: 260,
                popular: true,
                comboTag: 'Evening Favorite',
                prepTime: '4 mins',
                image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
                desc: 'Crispy flaky pastry triangles filled with spiced potatoes & peas, served with sweet tamarind & mint chutney.'
            },
            {
                id: 'm10',
                name: 'Grilled Cheese Sandwich',
                category: 'Snacks',
                price: 70,
                available: true,
                rating: 4.7,
                ratingCount: 134,
                popular: true,
                comboTag: 'Combo Deal',
                prepTime: '8 mins',
                image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80',
                desc: 'Triple-layer toasted bread loaded with melted mozzarella, sweet corn, bell peppers & mint spread.'
            },
            {
                id: 'm11',
                name: 'Vada Pav & Masala Chai',
                category: 'Snacks',
                price: 45,
                available: true,
                rating: 4.8,
                ratingCount: 190,
                popular: false,
                comboTag: 'Student Saver',
                prepTime: '5 mins',
                image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=600&q=80',
                desc: 'Mumbai street-style spiced potato fritter slider with garlic chutney and hot ginger cardamom tea.'
            },
            {
                id: 'm12',
                name: 'Crispy Veg Hakka Noodles',
                category: 'Snacks',
                price: 80,
                available: true,
                rating: 4.5,
                ratingCount: 89,
                popular: false,
                comboTag: 'Spicy Pick',
                prepTime: '9 mins',
                image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80',
                desc: 'Wok-tossed noodles with crunchy julienned vegetables, soy-garlic glaze and spring onions.'
            }
        ];

        const DEFAULT_WEEKLY_PLAN = {
            Monday: ['m1', 'm5', 'm9', 'm11'],
            Tuesday: ['m2', 'm6', 'm10', 'm12'],
            Wednesday: ['m3', 'm5', 'm7', 'm9'],
            Thursday: ['m1', 'm6', 'm8', 'm10'],
            Friday: ['m4', 'm5', 'm6', 'm11'],
            Saturday: ['m2', 'm7', 'm9', 'm12'],
            Sunday: ['m3', 'm6', 'm10', 'm11']
        };

        const INITIAL_ORDERS = [
            {
                id: 'ORD-9041',
                tokenCode: 'PERM-FB-8821',
                tokenType: 'Permanent',
                customerName: 'Aarav Sharma',
                customerContact: 'aarav.sharma@gmail.com',
                loginMethod: 'google',
                items: [
                    { id: 'm5', name: 'Executive Veg Thali', price: 110, qty: 1 },
                    { id: 'm9', name: 'Punjabi Samosa (2 Pcs)', price: 35, qty: 1 }
                ],
                totalAmount: 145,
                paymentMethod: 'Google Pay',
                paymentMode: 'Online',
                pickupTime: '1:15 PM',
                status: 'Ready',
                createdAt: 'Today, 12:48 PM',
                rated: false,
                penaltyDeducted: 0,
                refundAmount: 0
            },
            {
                id: 'ORD-9040',
                tokenCode: 'TEMP-FB-4410',
                tokenType: 'Temporary',
                customerName: 'Priya Nair',
                customerContact: '+91 98765 43210',
                loginMethod: 'phone',
                items: [
                    { id: 'm1', name: 'Masala Dosa & Sambar', price: 65, qty: 2 }
                ],
                totalAmount: 130,
                paymentMethod: 'Cash on Delivery',
                paymentMode: 'COD',
                pickupTime: '1:30 PM',
                status: 'Preparing',
                createdAt: 'Today, 12:55 PM',
                rated: false,
                penaltyDeducted: 0,
                refundAmount: 0
            },
            {
                id: 'ORD-9035',
                tokenCode: 'PERM-FB-7719',
                tokenType: 'Permanent',
                customerName: 'Rohan Verma',
                customerContact: 'rohan.v@gmail.com',
                loginMethod: 'google',
                items: [
                    { id: 'm6', name: 'Hyderabadi Paneer Biryani', price: 120, qty: 1 }
                ],
                totalAmount: 120,
                paymentMethod: 'PhonePe',
                paymentMode: 'Online',
                pickupTime: '12:30 PM',
                status: 'Completed',
                createdAt: 'Yesterday, 12:10 PM',
                rated: true,
                ratingGiven: 5,
                penaltyDeducted: 0,
                refundAmount: 0
            }
        ];

        const DEFAULT_STATE = {
            view: 'landing', // 'landing' | 'customer-login' | 'staff-login' | 'customer-app' | 'staff-app'
            customerUser: { name: 'Aarav Sharma', contact: 'aarav.sharma@campus.edu', method: 'google', id: 'STD-8821' },
            staffUser: null,
            ownerUnlocked: false,
            ownerBank: {
                accountHolder: 'FastBite Hospitality Pvt Ltd',
                bankName: 'HDFC Bank Ltd',
                accountNumber: '50200084920144',
                ifsc: 'HDFC0001204',
                upiId: 'fastbite.settlement@okhdfcbank'
            },
            penaltyPercent: 15,
            soundEnabled: true,
            searchQuery: '',
            menu: DEFAULT_MENU,
            weeklyPlan: DEFAULT_WEEKLY_PLAN,
            orders: INITIAL_ORDERS,
            wastageLogs: [
                { id: 'w1', dishName: 'Curd Rice & Pickle', qty: 3, cost: 165, date: 'Today', reason: 'Late afternoon surplus' },
                { id: 'w2', dishName: 'Steamed Idli Vada Combo', qty: 2, cost: 100, date: 'Yesterday', reason: 'Breakfast batch over-prep' }
            ],
            feedbacks: [
                { id: 'f1', user: 'Rohan Verma', type: 'Compliment', message: 'Hyderabadi Paneer Biryani was super fresh and hot!', time: 'Yesterday' }
            ],
            ui: {
                activeCategory: 'All', // 'All' | 'Breakfast' | 'Lunch' | 'Snacks'
                selectedDishId: null,
                cart: [
                    { id: 'm5', name: 'Executive Veg Thali', price: 110, qty: 1, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80' }
                ],
                scheduledTime: '1:15 PM',
                tokenPreference: 'Permanent', // 'Permanent' | 'Temporary'
                selectedPayment: 'Google Pay',
                customerTab: 'menu', // 'menu' | 'history' | 'calendar'
                customerModal: null, // null | 'cart' | 'token-detail' | 'rate-modal' | 'profile'
                viewingOrderId: null,
                ratingOrderId: null,
                ratingStars: 5,
                ratingComment: '',
                selectedCalendarDay: 'Wednesday',
                staffTab: 'orders', // 'orders' | 'menu' | 'weekly' | 'payments' | 'wastage' | 'bank'
                staffSelectedDay: 'Wednesday',
                orderFilter: 'All'
            }
        };

        function loadState() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
                const parsed = JSON.parse(raw);
                return {
                    ...JSON.parse(JSON.stringify(DEFAULT_STATE)),
                    ...parsed,
                    ui: {
                        ...DEFAULT_STATE.ui,
                        ...(parsed.ui || {}),
                        customerModal: null
                    }
                };
            } catch (e) {
                return JSON.parse(JSON.stringify(DEFAULT_STATE));
            }
        }

        let state = loadState();

        function saveState() {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            } catch (e) {
                console.warn('Storage save skipped', e);
            }
        }

        // Cross-tab storage sync
        window.addEventListener('storage', (e) => {
            if (e.key === STORAGE_KEY && e.newValue) {
                const incoming = JSON.parse(e.newValue);
                const oldOrderCount = state.orders.length;
                state.menu = incoming.menu || state.menu;
                state.weeklyPlan = incoming.weeklyPlan || state.weeklyPlan;
                state.orders = incoming.orders || state.orders;
                state.wastageLogs = incoming.wastageLogs || state.wastageLogs;
                state.penaltyPercent = incoming.penaltyPercent ?? state.penaltyPercent;
                if (state.view === 'staff-app' && state.orders.length > oldOrderCount) {
                    playNotificationChime('order');
                    showToast('New Customer Order Placed!', 'Check Live Order Queue for prep.', 'orange', 'KDS');
                }
                render();
            }
        });

        /*************************************************************************
         * WEB AUDIO API — SYNTHESIZED NOTIFICATION CHIMES
         *************************************************************************/
        function playNotificationChime(type = 'order') {
            if (!state.soundEnabled) return;
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                const ctx = new AudioCtx();
                const now = ctx.currentTime;

                const notes = type === 'order' 
                    ? [587.33, 880, 1174.66] 
                    : type === 'ready' 
                    ? [523.25, 659.25, 783.99, 1046.5] 
                    : [440, 370, 311];

                notes.forEach((freq, idx) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.11);
                    gain.gain.setValueAtTime(0.001, now + idx * 0.11);
                    gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.11 + 0.03);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.35);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now + idx * 0.11);
                    osc.stop(now + idx * 0.11 + 0.38);
                });
            } catch (err) {
                // Autoplay policy fallback
            }
        }

        /*************************************************************************
         * TOAST ENGINE & SMART NOTIFICATIONS
         *************************************************************************/
        function showToast(title, message, tone = 'slate', channelBadge = '') {
            const container = document.getElementById('toast-container');
            if (!container) return;

            const colorMap = {
                orange: 'border-orange-500 bg-white text-slate-900',
                green: 'border-emerald-500 bg-white text-slate-900',
                whatsapp: 'border-emerald-600 bg-emerald-50 text-emerald-950',
                gmail: 'border-red-500 bg-red-50 text-red-950',
                amber: 'border-amber-500 bg-amber-50 text-amber-950',
                slate: 'border-slate-800 bg-slate-900 text-white'
            };

            const toast = document.createElement('div');
            toast.className = \`pointer-events-auto border-l-4 \${colorMap[tone] || colorMap.slate} rounded-xl shadow-xl p-3.5 flex items-start gap-3 animate-slide-right transition-all\`;
            toast.innerHTML = \`
                <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                        <p class="text-sm font-bold leading-tight">\${title}</p>
                        \${channelBadge ? \`<span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/10">\${channelBadge}</span>\` : ''}
                    </div>
                    <p class="text-xs opacity-85 mt-1 leading-relaxed">\${message}</p>
                </div>
                <button onclick="this.parentElement.remove()" class="text-xs opacity-60 hover:opacity-100 p-1">✕</button>
            \`;
            container.appendChild(toast);
            setTimeout(() => {
                if (toast.parentElement) toast.remove();
            }, 5500);
        }

        function dispatchCustomerReadyAlert(order) {
            playNotificationChime('ready');
            showToast(
                \`Order \${order.id} is READY! 🎉\`,
                \`Token \${order.tokenCode} • Please collect your meal from FastBite Counter #1.\`,
                'green',
                'In-App Push'
            );

            setTimeout(() => {
                showToast(
                    'WhatsApp Pickup Alert 📱',
                    \`Sent to \${order.customerContact}: "Your hot meal (Token #\${order.tokenCode}) is ready at Counter #1!"\`,
                    'whatsapp',
                    'WhatsApp Bot'
                );
            }, 1200);

            setTimeout(() => {
                showToast(
                    'Email Token Ready Notification 📧',
                    \`Sent to \${order.customerContact}: Collection QR & e-Invoice generated.\`,
                    'gmail',
                    'FastBite Mail'
                );
            }, 2400);
        }

        /*************************************************************************
         * GLOBAL ACTIONS & LOGIC
         *************************************************************************/
        function navigate(viewName) {
            state.view = viewName;
            state.ui.customerModal = null;
            saveState();
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function toggleSound() {
            state.soundEnabled = !state.soundEnabled;
            saveState();
            renderHeader();
            showToast(
                state.soundEnabled ? 'Sound Unmuted 🔊' : 'Sound Muted 🔇',
                state.soundEnabled ? 'Kitchen and order audio chimes are now active.' : 'Audio chime alerts muted.',
                'slate'
            );
        }

        // Cart Actions
        function addToCart(dishId) {
            const dish = state.menu.find(m => m.id === dishId);
            if (!dish || !dish.available) {
                showToast('Item Unavailable', 'This dish is currently sold out.', 'amber');
                return;
            }
            const existing = state.ui.cart.find(item => item.id === dishId);
            if (existing) {
                existing.qty += 1;
            } else {
                state.ui.cart.push({
                    id: dish.id,
                    name: dish.name,
                    price: dish.price,
                    qty: 1,
                    image: dish.image
                });
            }
            playNotificationChime('order');
            saveState();
            render();
            showToast('Added to Tray 🛒', \`\${dish.name} added to your meal tray.\`, 'orange');
        }

        function updateCartQty(dishId, delta) {
            const item = state.ui.cart.find(i => i.id === dishId);
            if (!item) return;
            item.qty += delta;
            if (item.qty <= 0) {
                state.ui.cart = state.ui.cart.filter(i => i.id !== dishId);
            }
            saveState();
            render();
        }

        function clearCart() {
            state.ui.cart = [];
            saveState();
            render();
        }

        // Customer Order Placement
        function confirmPlaceOrder() {
            if (state.ui.cart.length === 0) {
                showToast('Cart is Empty', 'Please select at least one dish.', 'amber');
                return;
            }

            const subtotal = state.ui.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
            const total = subtotal;
            const orderNum = Math.floor(1000 + Math.random() * 9000);
            const isPerm = state.ui.tokenPreference === 'Permanent';
            const tokenCode = isPerm ? \`PERM-FB-\${orderNum}\` : \`TEMP-FB-\${orderNum}\`;
            const orderId = \`ORD-\${orderNum}\`;

            const newOrder = {
                id: orderId,
                tokenCode: tokenCode,
                tokenType: isPerm ? 'Permanent' : 'Temporary',
                customerName: state.customerUser?.name || 'FastBite Diner',
                customerContact: state.customerUser?.contact || '+91 98765 00000',
                loginMethod: state.customerUser?.method || 'guest',
                items: JSON.parse(JSON.stringify(state.ui.cart)),
                totalAmount: total,
                paymentMethod: state.ui.selectedPayment,
                paymentMode: state.ui.selectedPayment === 'Cash on Delivery' ? 'COD' : 'Online',
                pickupTime: state.ui.scheduledTime,
                status: 'Placed',
                createdAt: 'Just now',
                rated: false,
                penaltyDeducted: 0,
                refundAmount: 0
            };

            state.orders.unshift(newOrder);
            state.ui.cart = [];
            state.ui.viewingOrderId = orderId;
            state.ui.customerModal = 'token-detail';
            playNotificationChime('order');
            saveState();
            render();

            showToast(
                'Order Placed Successfully! ⚡',
                \`Token \${tokenCode} registered. Kitchen is preparing your meal.\`,
                'green'
            );

            setTimeout(() => {
                showToast(
                    'WhatsApp Order Confirmation 📲',
                    \`Token #\${tokenCode} details and pickup QR sent to \${newOrder.customerContact}.\`,
                    'whatsapp',
                    'WhatsApp'
                );
            }, 1000);
        }

        // Order Cancellation with 15% Wastage Penalty
        function cancelOrder(orderId) {
            const order = state.orders.find(o => o.id === orderId);
            if (!order) return;
            if (order.status !== 'Placed' && order.status !== 'Preparing') {
                showToast('Cannot Cancel', 'Meals that are already Ready cannot be cancelled.', 'amber');
                return;
            }

            const penaltyRate = (state.penaltyPercent || 15) / 100;
            const penalty = Math.round(order.totalAmount * penaltyRate);
            const refund = order.paymentMode === 'Online' ? (order.totalAmount - penalty) : 0;

            const confirmMsg = order.paymentMode === 'Online'
                ? \`Cancel Order \${order.id}?\\n\\nA \${state.penaltyPercent}% kitchen prep & wastage fee (₹\${penalty}) will be deducted.\\nRefund to original payment: ₹\${refund}.\`
                : \`Cancel Order \${order.id}?\\n\\nA \${state.penaltyPercent}% kitchen prep & wastage fee (₹\${penalty}) will be billed to your campus account.\`;

            if (!confirm(confirmMsg)) return;

            order.status = 'Cancelled';
            order.penaltyDeducted = penalty;
            order.refundAmount = refund;

            // Log automatic wastage / cancellation report
            state.wastageLogs.unshift({
                id: 'w' + Date.now(),
                dishName: order.items.map(i => i.name).join(', '),
                qty: order.items.reduce((s, i) => s + i.qty, 0),
                cost: penalty,
                date: 'Just now',
                reason: \`Customer cancelled order \${order.id}\`
            });

            playNotificationChime('cancel');
            saveState();
            render();

            showToast(
                'Order Cancelled',
                \`Order \${order.id} cancelled. Kitchen compensation fee ₹\${penalty} logged.\`,
                'amber'
            );
        }

        // Staff Workflow Actions
        function updateOrderStatus(orderId, nextStatus) {
            const order = state.orders.find(o => o.id === orderId);
            if (!order) return;

            order.status = nextStatus;
            saveState();

            if (nextStatus === 'Ready') {
                dispatchCustomerReadyAlert(order);
            } else if (nextStatus === 'Completed') {
                showToast(\`Order \${order.id} Delivered\`, \`Token \${order.tokenCode} handed over to diner.\`, 'green');
            } else {
                showToast(\`Status Updated\`, \`Order \${order.id} is now \${nextStatus}.\`, 'orange');
            }

            render();
        }

        // Staff Menu Management
        function toggleDishAvailability(dishId) {
            const dish = state.menu.find(d => d.id === dishId);
            if (!dish) return;
            dish.available = !dish.available;
            saveState();
            render();
            showToast(
                dish.available ? 'Dish Restocked' : 'Dish Marked Sold Out',
                \`\${dish.name} availability updated.\`,
                dish.available ? 'green' : 'amber'
            );
        }

        function updateDishPrice(dishId, newPrice) {
            const p = parseFloat(newPrice);
            if (isNaN(p) || p <= 0) return;
            const dish = state.menu.find(d => d.id === dishId);
            if (dish) {
                dish.price = p;
                saveState();
                render();
                showToast('Price Updated', \`\${dish.name} price set to ₹\${p}.\`, 'slate');
            }
        }

        function addNewDish(dishData) {
            const newId = 'm' + (state.menu.length + 1);
            state.menu.push({
                id: newId,
                name: dishData.name,
                category: dishData.category,
                price: parseFloat(dishData.price) || 60,
                available: true,
                rating: 5.0,
                ratingCount: 1,
                popular: false,
                comboTag: 'New Special',
                prepTime: dishData.prepTime || '8 mins',
                image: dishData.image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
                desc: dishData.desc || 'Freshly prepared daily special.'
            });
            saveState();
            render();
            showToast('New Dish Added!', \`\${dishData.name} added to canteen menu.\`, 'green');
        }

        // Wastage Tracker Action
        function recordWastage(dishName, qty, cost, reason) {
            if (!dishName || !qty) return;
            state.wastageLogs.unshift({
                id: 'w' + Date.now(),
                dishName,
                qty: parseInt(qty) || 1,
                cost: parseFloat(cost) || 0,
                date: 'Today',
                reason: reason || 'End of day surplus'
            });
            saveState();
            render();
            showToast('Wastage Recorded', \`Logged \${qty} units of \${dishName}.\`, 'slate');
        }

        // Owner Bank PIN Unlock
        function unlockOwnerPortal() {
            const pin = prompt('Enter 4-Digit Owner Security PIN (Demo PIN: 7788):');
            if (pin === '7788') {
                state.ownerUnlocked = true;
                saveState();
                render();
                showToast('Owner Access Granted 🔓', 'Bank account and settlement configurations unlocked.', 'green');
            } else if (pin !== null) {
                alert('Incorrect PIN. Please use 7788 for demo access.');
            }
        }

        function saveBankSettings(formData) {
            state.ownerBank = {
                accountHolder: formData.accountHolder,
                bankName: formData.bankName,
                accountNumber: formData.accountNumber,
                ifsc: formData.ifsc,
                upiId: formData.upiId
            };
            state.penaltyPercent = parseInt(formData.penaltyPercent) || 15;
            saveState();
            render();
            showToast('Bank Settings Saved', 'Settlement bank and penalty % updated successfully.', 'green');
        }

        // Rate meal action
        function submitMealRating(orderId, stars, comment) {
            const order = state.orders.find(o => o.id === orderId);
            if (order) {
                order.rated = true;
                order.ratingGiven = stars;
                state.feedbacks.unshift({
                    id: 'f' + Date.now(),
                    user: order.customerName,
                    type: stars >= 4 ? 'Compliment' : 'Feedback',
                    message: comment || \`Rated \${stars} Stars for \${order.items.map(i => i.name).join(', ')}\`,
                    time: 'Just now'
                });
                state.ui.customerModal = null;
                saveState();
                render();
                showToast('Thank You for Feedback! ⭐', 'Your review helps our chefs improve meal quality.', 'green');
            }
        }

        /*************************************************************************
         * RENDER FUNCTIONS & TEMPLATES
         *************************************************************************/

        function renderHeader() {
            const header = document.getElementById('main-header');
            if (!header) return;

            const isCustomer = state.view === 'customer-app';
            const isStaff = state.view === 'staff-app';
            const cartCount = state.ui.cart.reduce((sum, i) => sum + i.qty, 0);

            header.innerHTML = \`
                <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                    <!-- Brand Logo -->
                    <div class="flex items-center gap-3 cursor-pointer select-none" onclick="navigate('landing')">
                        \${getLogoSVG('w-9 h-9')}
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="font-extrabold text-lg tracking-tight bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">FastBite</span>
                                <span class="text-[10px] font-bold uppercase tracking-wider bg-orange-100 text-orange-800 px-2 py-0.5 rounded-md">Smart Canteen</span>
                            </div>
                            <p class="text-[11px] text-slate-500 font-medium hidden sm:block">Campus & Kitchen Express Operations</p>
                        </div>
                    </div>

                    <!-- Center Navigation Pills -->
                    <div class="flex items-center gap-1.5 sm:gap-2">
                        \${isCustomer ? \`
                            <button onclick="state.ui.customerTab='menu'; render();" class="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all \${state.ui.customerTab === 'menu' ? 'bg-orange-500 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}">
                                🍛 Food Menu
                            </button>
                            <button onclick="state.ui.customerTab='history'; render();" class="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all \${state.ui.customerTab === 'history' ? 'bg-orange-500 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}">
                                🎫 My Tokens
                            </button>
                            <button onclick="state.ui.customerTab='calendar'; render();" class="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all \${state.ui.customerTab === 'calendar' ? 'bg-orange-500 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}">
                                📅 Weekly Plan
                            </button>
                        \` : ''}

                        \${isStaff ? \`
                            <div class="flex items-center gap-1 overflow-x-auto no-scrollbar py-1">
                                <button onclick="state.ui.staffTab='orders'; render();" class="px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap \${state.ui.staffTab === 'orders' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}">
                                    👨‍🍳 Live Queue
                                </button>
                                <button onclick="state.ui.staffTab='menu'; render();" class="px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap \${state.ui.staffTab === 'menu' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}">
                                    📋 Stock & Menu
                                </button>
                                <button onclick="state.ui.staffTab='weekly'; render();" class="px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap \${state.ui.staffTab === 'weekly' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}">
                                    🗓️ Weekly Planner
                                </button>
                                <button onclick="state.ui.staffTab='payments'; render();" class="px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap \${state.ui.staffTab === 'payments' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}">
                                    💰 Financials
                                </button>
                                <button onclick="state.ui.staffTab='wastage'; render();" class="px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap \${state.ui.staffTab === 'wastage' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}">
                                    🌱 Wastage
                                </button>
                                <button onclick="state.ui.staffTab='bank'; render();" class="px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap \${state.ui.staffTab === 'bank' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}">
                                    🏦 Owner Bank
                                </button>
                            </div>
                        \` : ''}
                    </div>

                    <!-- Right Quick Actions -->
                    <div class="flex items-center gap-2">
                        <!-- Sound Toggle Button -->
                        <button onclick="toggleSound()" title="Toggle Sound Chimes" class="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all text-sm border border-slate-200">
                            \${state.soundEnabled ? '🔊' : '🔇'}
                        </button>

                        \${isCustomer ? \`
                            <!-- Cart Tray Button -->
                            <button onclick="state.ui.customerModal='cart'; render();" class="relative flex items-center gap-2 px-3.5 py-1.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs rounded-xl shadow-xs transition-all">
                                <span>🛒 Tray</span>
                                \${cartCount > 0 ? \`<span class="w-5 h-5 bg-white text-orange-600 text-[11px] font-extrabold rounded-full flex items-center justify-center shadow-xs">\${cartCount}</span>\` : ''}
                            </button>
                            <button onclick="navigate('landing')" class="text-xs text-slate-500 hover:text-slate-800 font-medium px-2 py-1">Exit</button>
                        \` : ''}

                        \${isStaff ? \`
                            <button onclick="navigate('landing')" class="px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-all">
                                Exit Staff
                            </button>
                        \` : ''}

                        \${state.view === 'landing' ? \`
                            <button onclick="navigate('customer-app')" class="px-3.5 py-1.5 text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl shadow-xs transition-all">
                                Order Food
                            </button>
                            <button onclick="navigate('staff-app')" class="px-3.5 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all">
                                Staff Login
                            </button>
                        \` : ''}
                    </div>
                </div>
            \`;
        }

        // VIEW: LANDING PAGE
        function renderLanding() {
            return \`
                <div class="flex-1 flex flex-col justify-center max-w-6xl mx-auto px-4 py-8 sm:py-16">
                    <!-- Hero Section -->
                    <div class="text-center max-w-3xl mx-auto animate-fade-up">
                        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-bold mb-6 shadow-xs">
                            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            Live Smart Canteen System • Zero-Queue Ordering
                        </div>
                        <h1 class="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                            Smart Food Ordering & <br/>
                            <span class="bg-gradient-to-r from-orange-500 via-amber-500 to-red-600 bg-clip-text text-transparent">Kitchen Token Automation</span>
                        </h1>
                        <p class="mt-4 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
                            Eliminate chaotic cafeteria rushes. FastBite gives students & corporate employees instant pre-ordering, live kitchen token status, WhatsApp/Email ready notifications, and intelligent kitchen prep automation.
                        </p>
                    </div>

                    <!-- Role Access Dual Portals -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 max-w-4xl mx-auto w-full">
                        <!-- Customer Portal Card -->
                        <div class="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-lg hover:shadow-xl hover:border-orange-300 transition-all flex flex-col justify-between group">
                            <div>
                                <div class="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center text-2xl mb-5 group-hover:scale-105 transition-transform">
                                    🍽️
                                </div>
                                <div class="inline-block px-2.5 py-0.5 rounded-md bg-orange-50 text-orange-700 text-[11px] font-bold uppercase mb-2">Student & Diner Portal</div>
                                <h2 class="text-xl font-bold text-slate-900">Customer Food Order App</h2>
                                <p class="text-sm text-slate-600 mt-2 leading-relaxed">
                                    Explore fresh meals, customize trays, select immediate or scheduled pickup time slots, pay via UPI/COD, and monitor your live kitchen token.
                                </p>
                                <ul class="mt-4 space-y-2 text-xs text-slate-600">
                                    <li class="flex items-center gap-2">✅ Permanent ID & Temporary Guest Tokens</li>
                                    <li class="flex items-center gap-2">✅ Sound, In-App, WhatsApp & Email Alerts</li>
                                    <li class="flex items-center gap-2">✅ Weekly Meal Calendar & Nutritional Specs</li>
                                </ul>
                            </div>
                            <div class="mt-6 pt-5 border-t border-slate-100">
                                <button onclick="navigate('customer-app')" class="w-full py-3 px-4 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm rounded-xl shadow-md shadow-orange-500/25 transition-all flex items-center justify-center gap-2">
                                    <span>Enter Diner App</span>
                                    <span>→</span>
                                </button>
                            </div>
                        </div>

                        <!-- Staff / Kitchen Master Card -->
                        <div class="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-lg hover:shadow-xl hover:border-slate-700 transition-all flex flex-col justify-between group">
                            <div>
                                <div class="w-12 h-12 rounded-2xl bg-slate-800 text-amber-400 flex items-center justify-center text-2xl mb-5 group-hover:scale-105 transition-transform">
                                    👨‍🍳
                                </div>
                                <div class="inline-block px-2.5 py-0.5 rounded-md bg-slate-800 text-amber-400 text-[11px] font-bold uppercase mb-2">Kitchen Display & Admin</div>
                                <h2 class="text-xl font-bold text-white">Kitchen & Staff Operations</h2>
                                <p class="text-sm text-slate-300 mt-2 leading-relaxed">
                                    Real-time Kitchen Display System (KDS). Advance order preparation tokens, trigger ready alarms, toggle menu stock, manage weekly rosters, and audit daily revenue.
                                </p>
                                <ul class="mt-4 space-y-2 text-xs text-slate-400">
                                    <li class="flex items-center gap-2">⚡ 1-Click Status Progression (Placed ➔ Prep ➔ Ready)</li>
                                    <li class="flex items-center gap-2">📊 Wastage Logging & 15% Fair Cancellation Fee</li>
                                    <li class="flex items-center gap-2">🔒 Owner Bank Settlement & Revenue Reports</li>
                                </ul>
                            </div>
                            <div class="mt-6 pt-5 border-t border-slate-800">
                                <button onclick="navigate('staff-app')" class="w-full py-3 px-4 bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2">
                                    <span>Open Kitchen Dashboard</span>
                                    <span>→</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Campus Canteen Live Statistics Bar -->
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12 max-w-4xl mx-auto w-full">
                        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 text-center shadow-xs">
                            <p class="text-2xl font-extrabold text-orange-600">\${state.orders.length + 42}</p>
                            <p class="text-xs text-slate-500 font-medium mt-0.5">Orders Processed Today</p>
                        </div>
                        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 text-center shadow-xs">
                            <p class="text-2xl font-extrabold text-emerald-600">6.8 mins</p>
                            <p class="text-xs text-slate-500 font-medium mt-0.5">Avg Kitchen Prep Time</p>
                        </div>
                        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 text-center shadow-xs">
                            <p class="text-2xl font-extrabold text-slate-800">100%</p>
                            <p class="text-xs text-slate-500 font-medium mt-0.5">Contactless Pickups</p>
                        </div>
                        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 text-center shadow-xs">
                            <p class="text-2xl font-extrabold text-amber-600">4.8 ★</p>
                            <p class="text-xs text-slate-500 font-medium mt-0.5">Student Quality Rating</p>
                        </div>
                    </div>
                </div>
            \`;
        }

        // VIEW: CUSTOMER APP
        function renderCustomerApp() {
            const activeTab = state.ui.customerTab || 'menu';

            return \`
                <div class="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex flex-col">
                    <!-- User Greeting Banner -->
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                        <div>
                            <div class="flex items-center gap-2">
                                <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                                    Hello, \${state.customerUser?.name || 'FastBite Diner'}! 👋
                                </h1>
                                <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">Campus Canteen Live</span>
                            </div>
                            <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
                                Select your favorite meal, schedule pickup, and skip the counter queue.
                            </p>
                        </div>

                        <!-- Active Live Token Banner if any order is active -->
                        \${(() => {
                            const activeOrder = state.orders.find(o => o.status === 'Placed' || o.status === 'Preparing' || o.status === 'Ready');
                            if (!activeOrder) return '';
                            return \`
                                <div onclick="state.ui.viewingOrderId='\${activeOrder.id}'; state.ui.customerModal='token-detail'; render();" class="cursor-pointer bg-gradient-to-r from-orange-500 to-amber-500 text-white p-3 rounded-2xl shadow-md flex items-center justify-between gap-4 hover:scale-[1.01] transition-transform">
                                    <div class="flex items-center gap-3">
                                        <div class="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center font-bold text-sm">
                                            🎫
                                        </div>
                                        <div>
                                            <p class="text-xs font-bold leading-tight">Active Token: \${activeOrder.tokenCode}</p>
                                            <p class="text-[11px] text-white/90">Status: \${activeOrder.status} • Pickup: \${activeOrder.pickupTime}</p>
                                        </div>
                                    </div>
                                    <span class="text-xs font-bold bg-white text-orange-600 px-2.5 py-1 rounded-xl shadow-xs">View Status →</span>
                                </div>
                            \`;
                        })()}
                    </div>

                    <!-- Tab Switcher -->
                    \${activeTab === 'menu' ? renderCustomerMenuTab() : ''}
                    \${activeTab === 'history' ? renderCustomerHistoryTab() : ''}
                    \${activeTab === 'calendar' ? renderCustomerCalendarTab() : ''}
                </div>
            \`;
        }

        function renderCustomerMenuTab() {
            const categories = ['All', 'Breakfast', 'Lunch', 'Snacks'];
            const activeCategory = state.ui.activeCategory || 'All';
            const query = (state.searchQuery || '').toLowerCase();

            const filteredDishes = state.menu.filter(dish => {
                const matchCategory = activeCategory === 'All' || dish.category === activeCategory;
                const matchSearch = dish.name.toLowerCase().includes(query) || dish.desc.toLowerCase().includes(query);
                return matchCategory && matchSearch;
            });

            return \`
                <div class="py-6 flex flex-col gap-6">
                    <!-- Filters and Search Bar -->
                    <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                        <!-- Category Pills -->
                        <div class="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                            \${categories.map(cat => \`
                                <button onclick="state.ui.activeCategory='\${cat}'; render();" class="px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all \${activeCategory === cat ? 'bg-orange-500 text-white shadow-xs shadow-orange-500/30' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'}">
                                    \${cat === 'All' ? '🍽️ All Dishes' : cat === 'Breakfast' ? '🥞 Breakfast' : cat === 'Lunch' ? '🍛 Lunch Thalis' : '🥪 Evening Snacks'}
                                </button>
                            \`).join('')}
                        </div>

                        <!-- Search Bar Input -->
                        <div class="relative w-full sm:w-72">
                            <input 
                                type="text" 
                                placeholder="Search dishes (e.g. Dosa, Thali)..." 
                                value="\${state.searchQuery || ''}" 
                                oninput="state.searchQuery = this.value; render();"
                                class="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-white border border-slate-200 focus:outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                            />
                            <span class="absolute left-3 top-2.5 text-slate-400 text-xs">🔍</span>
                        </div>
                    </div>

                    <!-- Food Items Grid -->
                    \${filteredDishes.length === 0 ? \`
                        <div class="text-center py-16 bg-white rounded-3xl border border-slate-200">
                            <p class="text-3xl">🔍</p>
                            <p class="text-sm font-bold text-slate-800 mt-2">No matching dishes found</p>
                            <p class="text-xs text-slate-500 mt-1">Try another category or clear the search query.</p>
                            <button onclick="state.searchQuery=''; state.ui.activeCategory='All'; render();" class="mt-4 px-4 py-1.5 text-xs font-bold text-orange-600 bg-orange-50 rounded-xl">Reset Filter</button>
                        </div>
                    \` : \`
                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            \${filteredDishes.map(dish => {
                                const cartItem = state.ui.cart.find(i => i.id === dish.id);
                                return \`
                                    <div class="bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group">
                                        <div>
                                            <!-- Food Image Frame -->
                                            <div class="relative h-44 w-full bg-slate-100 overflow-hidden">
                                                <img src="\${dish.image}" alt="\${dish.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                                                <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-white/95 text-slate-900 shadow-xs backdrop-blur-xs">
                                                        \${dish.category}
                                                    </span>
                                                    \${dish.comboTag ? \`<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500 text-white shadow-xs">\${dish.comboTag}</span>\` : ''}
                                                </div>
                                                <div class="absolute bottom-3 right-3 bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                                                    ⏱️ \${dish.prepTime}
                                                </div>
                                                \${!dish.available ? \`
                                                    <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center">
                                                        <span class="px-3 py-1 bg-red-600 text-white text-xs font-bold uppercase rounded-lg shadow-md tracking-wider">Sold Out</span>
                                                    </div>
                                                \` : ''}
                                            </div>

                                            <!-- Content Section -->
                                            <div class="p-4">
                                                <div class="flex items-start justify-between gap-2">
                                                    <h3 class="font-bold text-slate-900 text-sm leading-snug group-hover:text-orange-600 transition-colors">
                                                        \${dish.name}
                                                    </h3>
                                                    <div class="flex items-center gap-1 text-[11px] font-bold text-amber-500 shrink-0">
                                                        <span>★</span>
                                                        <span>\${dish.rating}</span>
                                                    </div>
                                                </div>
                                                <p class="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                                    \${dish.desc}
                                                </p>
                                            </div>
                                        </div>

                                        <!-- Price and Add Button Row -->
                                        <div class="p-4 pt-0 flex items-center justify-between border-t border-slate-50 mt-2">
                                            <div>
                                                <span class="text-xs text-slate-400">Price</span>
                                                <p class="text-base font-extrabold text-slate-900">₹\${dish.price}</p>
                                            </div>

                                            \${!dish.available ? \`
                                                <span class="text-xs font-semibold text-slate-400">Unavailable</span>
                                            \` : cartItem ? \`
                                                <div class="flex items-center bg-orange-50 border border-orange-200 rounded-xl p-1 gap-2">
                                                    <button onclick="updateCartQty('\${dish.id}', -1)" class="w-6 h-6 rounded-lg bg-white text-orange-600 font-extrabold text-xs shadow-xs hover:bg-orange-100 flex items-center justify-center">−</button>
                                                    <span class="text-xs font-bold text-orange-950 w-4 text-center">\${cartItem.qty}</span>
                                                    <button onclick="updateCartQty('\${dish.id}', 1)" class="w-6 h-6 rounded-lg bg-white text-orange-600 font-extrabold text-xs shadow-xs hover:bg-orange-100 flex items-center justify-center">+</button>
                                                </div>
                                            \` : \`
                                                <button onclick="addToCart('\${dish.id}')" class="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95">
                                                    + Add to Tray
                                                </button>
                                            \`}
                                        </div>
                                    </div>
                                \`;
                            }).join('')}
                        </div>
                    \`}
                </div>
            \`;
        }

        // VIEW: CUSTOMER HISTORY TAB
        function renderCustomerHistoryTab() {
            return \`
                <div class="py-6 max-w-4xl mx-auto w-full">
                    <h2 class="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <span>🎫 My Canteen Token Orders</span>
                        <span class="text-xs font-medium text-slate-500">(\${state.orders.length} total)</span>
                    </h2>

                    \${state.orders.length === 0 ? \`
                        <div class="text-center py-16 bg-white rounded-3xl border border-slate-200">
                            <p class="text-3xl">🍽️</p>
                            <p class="text-sm font-bold text-slate-800 mt-2">No orders placed yet</p>
                            <p class="text-xs text-slate-500 mt-1">Browse our menu and order freshly cooked food in seconds!</p>
                            <button onclick="state.ui.customerTab='menu'; render();" class="mt-4 px-4 py-2 bg-orange-500 text-white text-xs font-bold rounded-xl">View Menu</button>
                        </div>
                    \` : \`
                        <div class="space-y-4">
                            \${state.orders.map(order => {
                                const statusColors = {
                                    Placed: 'bg-blue-50 text-blue-700 border-blue-200',
                                    Preparing: 'bg-amber-50 text-amber-700 border-amber-200',
                                    Ready: 'bg-emerald-50 text-emerald-700 border-emerald-300 font-extrabold animate-pulse',
                                    Completed: 'bg-slate-100 text-slate-700 border-slate-200',
                                    Cancelled: 'bg-red-50 text-red-700 border-red-200'
                                };

                                return \`
                                    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div class="flex-1">
                                            <div class="flex items-center gap-2.5 flex-wrap">
                                                <span class="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-slate-900 text-white tracking-wider">
                                                    \${order.tokenCode}
                                                </span>
                                                <span class="text-xs px-2.5 py-0.5 rounded-full border \${statusColors[order.status] || 'bg-slate-100 text-slate-700'}">
                                                    \${order.status}
                                                </span>
                                                <span class="text-xs text-slate-500">• \${order.createdAt}</span>
                                            </div>

                                            <div class="mt-2.5">
                                                <p class="text-xs font-bold text-slate-800">
                                                    \${order.items.map(i => \`\${i.qty}x \${i.name}\`).join(', ')}
                                                </p>
                                                <p class="text-[11px] text-slate-500 mt-0.5">
                                                    Pickup Time: \${order.pickupTime} • Payment: \${order.paymentMethod} (\${order.paymentMode})
                                                </p>
                                            </div>

                                            \${order.penaltyDeducted > 0 ? \`
                                                <p class="text-[11px] text-red-600 font-semibold mt-1">
                                                    ⚠️ \${state.penaltyPercent}% Prep Penalty deducted: ₹\${order.penaltyDeducted}
                                                </p>
                                            \` : ''}
                                        </div>

                                        <div class="flex items-center gap-3 shrink-0 sm:border-l sm:border-slate-100 sm:pl-4">
                                            <div class="text-right">
                                                <span class="text-[11px] text-slate-400">Total Paid</span>
                                                <p class="text-base font-extrabold text-slate-900">₹\${order.totalAmount}</p>
                                            </div>

                                            <button onclick="state.ui.viewingOrderId='\${order.id}'; state.ui.customerModal='token-detail'; render();" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all">
                                                Token Pass 🎫
                                            </button>

                                            \${(order.status === 'Placed') ? \`
                                                <button onclick="cancelOrder('\${order.id}')" class="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-xl transition-all" title="Cancel Order">
                                                    Cancel
                                                </button>
                                            \` : ''}

                                            \${(order.status === 'Completed' && !order.rated) ? \`
                                                <button onclick="state.ui.ratingOrderId='\${order.id}'; state.ui.customerModal='rate-modal'; render();" class="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold rounded-xl transition-all">
                                                    Rate Meal ★
                                                </button>
                                            \` : ''}
                                        </div>
                                    </div>
                                \`;
                            }).join('')}
                        </div>
                    \`}
                </div>
            \`;
        }

        // VIEW: CUSTOMER CALENDAR TAB
        function renderCustomerCalendarTab() {
            const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
            const selectedDay = state.ui.selectedCalendarDay || 'Wednesday';
            const scheduledDishIds = state.weeklyPlan[selectedDay] || [];
            const scheduledDishes = scheduledDishIds.map(id => state.menu.find(d => d.id === id)).filter(Boolean);

            return \`
                <div class="py-6 max-w-4xl mx-auto w-full">
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <h2 class="text-lg font-bold text-slate-900">📅 Weekly Canteen Meal Schedule</h2>
                            <p class="text-xs text-slate-500">Plan your campus lunches ahead with curated nutritional specials.</p>
                        </div>
                    </div>

                    <!-- Day Selector Pills -->
                    <div class="flex items-center gap-2 overflow-x-auto no-scrollbar py-2">
                        \${days.map(day => \`
                            <button onclick="state.ui.selectedCalendarDay='\${day}'; render();" class="px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all \${selectedDay === day ? 'bg-orange-500 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'}">
                                \${day}
                            </button>
                        \`).join('')}
                    </div>

                    <!-- Featured Day Menu Cards -->
                    <div class="mt-6 bg-white rounded-3xl border border-slate-200 p-6">
                        <div class="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 class="text-base font-extrabold text-slate-900">\${selectedDay} Special Chef Menu</h3>
                            <span class="text-xs text-orange-600 font-bold bg-orange-50 px-3 py-1 rounded-full">\${scheduledDishes.length} Featured Specials</span>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                            \${scheduledDishes.map(dish => \`
                                <div class="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                                    <img src="\${dish.image}" class="w-16 h-16 rounded-xl object-cover" />
                                    <div class="flex-1 min-w-0">
                                        <h4 class="text-xs font-bold text-slate-900 truncate">\${dish.name}</h4>
                                        <p class="text-[11px] text-slate-500 truncate">\${dish.desc}</p>
                                        <div class="flex items-center justify-between mt-1">
                                            <span class="text-xs font-extrabold text-slate-900">₹\${dish.price}</span>
                                            <button onclick="addToCart('\${dish.id}')" class="px-2.5 py-1 bg-orange-500 text-white text-[10px] font-bold rounded-lg hover:bg-orange-600">
                                                Order Now
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            \`).join('')}
                        </div>
                    </div>
                </div>
            \`;
        }

        // VIEW: STAFF APP (KDS, MENU, PLANNER, FINANCIALS, WASTAGE, BANK)
        function renderStaffApp() {
            const currentTab = state.ui.staffTab || 'orders';

            return \`
                <div class="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex flex-col">
                    <!-- Staff Header Greeting & Live Status -->
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                        <div>
                            <div class="flex items-center gap-2">
                                <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900">
                                    Kitchen Display System & Admin Hub 👨‍🍳
                                </h1>
                                <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">Counter #1 Online</span>
                            </div>
                            <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
                                Live order queue, dynamic stock switches, wastage tracking & vendor settlements.
                            </p>
                        </div>

                        <!-- Live Stats Pill Strip -->
                        <div class="flex items-center gap-2">
                            <div class="bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 text-center shadow-xs">
                                <span class="text-[10px] text-slate-400 uppercase font-bold">Queue</span>
                                <p class="text-sm font-extrabold text-orange-600">\${state.orders.filter(o => o.status === 'Placed' || o.status === 'Preparing').length} Active</p>
                            </div>
                            <div class="bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 text-center shadow-xs">
                                <span class="text-[10px] text-slate-400 uppercase font-bold">Ready</span>
                                <p class="text-sm font-extrabold text-emerald-600">\${state.orders.filter(o => o.status === 'Ready').length} at Counter</p>
                            </div>
                        </div>
                    </div>

                    <!-- Staff Dynamic Tabs Content -->
                    \${currentTab === 'orders' ? renderStaffOrdersTab() : ''}
                    \${currentTab === 'menu' ? renderStaffMenuTab() : ''}
                    \${currentTab === 'weekly' ? renderStaffWeeklyTab() : ''}
                    \${currentTab === 'payments' ? renderStaffPaymentsTab() : ''}
                    \${currentTab === 'wastage' ? renderStaffWastageTab() : ''}
                    \${currentTab === 'bank' ? renderStaffBankTab() : ''}
                </div>
            \`;
        }

        // STAFF TAB: ORDERS QUEUE (KDS)
        function renderStaffOrdersTab() {
            const filter = state.ui.orderFilter || 'All';
            const filteredOrders = state.orders.filter(o => {
                if (filter === 'All') return true;
                return o.status === filter;
            });

            return \`
                <div class="py-6 flex flex-col gap-6">
                    <!-- Filter Pills -->
                    <div class="flex items-center gap-2 overflow-x-auto no-scrollbar">
                        \${['All', 'Placed', 'Preparing', 'Ready', 'Completed'].map(f => \`
                            <button onclick="state.ui.orderFilter='\${f}'; render();" class="px-4 py-2 rounded-xl text-xs font-bold transition-all \${filter === f ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'}">
                                \${f} (\${f === 'All' ? state.orders.length : state.orders.filter(o => o.status === f).length})
                            </button>
                        \`).join('')}
                    </div>

                    <!-- Kitchen Tickets Grid -->
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        \${filteredOrders.map(order => {
                            const isReady = order.status === 'Ready';
                            const isPrep = order.status === 'Preparing';
                            const isPlaced = order.status === 'Placed';

                            return \`
                                <div class="bg-white rounded-3xl border \${isReady ? 'border-emerald-400 shadow-emerald-500/10 shadow-lg' : 'border-slate-200'} p-5 flex flex-col justify-between shadow-xs">
                                    <div>
                                        <!-- Header Row: Token & Status -->
                                        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
                                            <div>
                                                <span class="text-base font-extrabold text-slate-900">\${order.tokenCode}</span>
                                                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full \${order.tokenType === 'Permanent' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'} ml-1">
                                                    \${order.tokenType}
                                                </span>
                                            </div>
                                            <span class="text-xs font-bold px-2.5 py-0.5 rounded-full \${order.status === 'Ready' ? 'bg-emerald-100 text-emerald-800' : order.status === 'Preparing' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'}">
                                                \${order.status}
                                            </span>
                                        </div>

                                        <!-- Customer Info -->
                                        <div class="mt-3 text-xs text-slate-500 flex items-center justify-between">
                                            <span>👤 \${order.customerName}</span>
                                            <span>⏰ Pickup: <strong class="text-slate-800">\${order.pickupTime}</strong></span>
                                        </div>

                                        <!-- Dishes Checklist -->
                                        <div class="mt-4 bg-slate-50 rounded-2xl p-3 border border-slate-100 space-y-2">
                                            \${order.items.map(item => \`
                                                <div class="flex items-center justify-between text-xs">
                                                    <span class="font-bold text-slate-800">
                                                        <span class="text-orange-600 font-extrabold mr-1.5">\${item.qty}×</span> \${item.name}
                                                    </span>
                                                    <span class="text-slate-500">₹\${item.price * item.qty}</span>
                                                </div>
                                            \`).join('')}
                                        </div>

                                        <!-- Payment Row -->
                                        <div class="mt-3 flex items-center justify-between text-xs text-slate-500">
                                            <span>\${order.paymentMode === 'COD' ? '💵 Cash on Delivery' : '💳 Paid: ' + order.paymentMethod}</span>
                                            <span class="font-extrabold text-slate-900">Total: ₹\${order.totalAmount}</span>
                                        </div>
                                    </div>

                                    <!-- Action Buttons -->
                                    <div class="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
                                        \${isPlaced ? \`
                                            <button onclick="updateOrderStatus('\${order.id}', 'Preparing')" class="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-all">
                                                👨‍🍳 Start Preparing
                                            </button>
                                        \` : ''}

                                        \${isPrep ? \`
                                            <button onclick="updateOrderStatus('\${order.id}', 'Ready')" class="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all">
                                                🔔 Mark READY & Alert
                                            </button>
                                        \` : ''}

                                        \${isReady ? \`
                                            <button onclick="updateOrderStatus('\${order.id}', 'Completed')" class="flex-1 py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow-xs transition-all">
                                                ✅ Handover Completed
                                            </button>
                                        \` : ''}

                                        \${(isPlaced || isPrep) ? \`
                                            <button onclick="cancelOrder('\${order.id}')" class="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-xl" title="Cancel & apply wastage deduction">
                                                Cancel
                                            </button>
                                        \` : ''}
                                    </div>
                                </div>
                            \`;
                        }).join('')}
                    </div>
                </div>
            \`;
        }

        // STAFF TAB: MENU MANAGER
        function renderStaffMenuTab() {
            return \`
                <div class="py-6 max-w-5xl mx-auto w-full">
                    <div class="flex items-center justify-between mb-6">
                        <div>
                            <h2 class="text-lg font-bold text-slate-900">📋 Canteen Menu & Real-time Stock Manager</h2>
                            <p class="text-xs text-slate-500">Instantly mark sold-out items to prevent customer disappointment.</p>
                        </div>
                        <button onclick="document.getElementById('new-dish-form').classList.toggle('hidden')" class="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl">
                            + Add New Dish
                        </button>
                    </div>

                    <!-- Hidden Add Dish Form -->
                    <div id="new-dish-form" class="hidden mb-6 p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
                        <h3 class="text-sm font-bold text-slate-900 mb-3">Add Custom Special Dish</h3>
                        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <input id="dish-name" placeholder="Dish Name (e.g. Chole Bhature)" class="text-xs p-2.5 border rounded-xl" />
                            <select id="dish-cat" class="text-xs p-2.5 border rounded-xl">
                                <option>Breakfast</option>
                                <option>Lunch</option>
                                <option>Snacks</option>
                            </select>
                            <input id="dish-price" type="number" placeholder="Price (₹)" class="text-xs p-2.5 border rounded-xl" />
                            <input id="dish-prep" placeholder="Prep Time (e.g. 10 mins)" class="text-xs p-2.5 border rounded-xl" />
                        </div>
                        <button onclick="
                            const name = document.getElementById('dish-name').value;
                            const category = document.getElementById('dish-cat').value;
                            const price = document.getElementById('dish-price').value;
                            const prepTime = document.getElementById('dish-prep').value;
                            if (name && price) {
                                addNewDish({ name, category, price, prepTime });
                                document.getElementById('new-dish-form').classList.add('hidden');
                            } else {
                                alert('Please provide dish name and price');
                            }
                        " class="mt-3 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl">Save to Menu</button>
                    </div>

                    <!-- Menu Table -->
                    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                        <table class="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                                    <th class="p-4">Dish</th>
                                    <th class="p-4">Category</th>
                                    <th class="p-4">Price (₹)</th>
                                    <th class="p-4">Availability Switch</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100">
                                \${state.menu.map(dish => \`
                                    <tr class="hover:bg-slate-50/50">
                                        <td class="p-4 font-bold text-slate-900 flex items-center gap-3">
                                            <img src="\${dish.image}" class="w-10 h-10 rounded-lg object-cover" />
                                            <div>
                                                <p>\${dish.name}</p>
                                                <p class="text-[10px] text-slate-400 font-normal">\${dish.prepTime}</p>
                                            </div>
                                        </td>
                                        <td class="p-4 text-slate-600">\${dish.category}</td>
                                        <td class="p-4">
                                            <input 
                                                type="number" 
                                                value="\${dish.price}" 
                                                onchange="updateDishPrice('\${dish.id}', this.value)"
                                                class="w-16 p-1 border rounded-md text-xs font-bold" 
                                            />
                                        </td>
                                        <td class="p-4">
                                            <button onclick="toggleDishAvailability('\${dish.id}')" class="px-3 py-1.5 rounded-xl font-bold text-xs transition-all \${dish.available ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
                                                \${dish.available ? '🟢 In Stock' : '🔴 Sold Out'}
                                            </button>
                                        </td>
                                    </tr>
                                \`).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            \`;
        }

        // STAFF TAB: WEEKLY PLANNER
        function renderStaffWeeklyTab() {
            const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
            const activeDay = state.ui.staffSelectedDay || 'Wednesday';
            const scheduledIds = state.weeklyPlan[activeDay] || [];

            return \`
                <div class="py-6 max-w-4xl mx-auto w-full">
                    <h2 class="text-lg font-bold text-slate-900 mb-2">🗓️ Weekly Canteen Roster Planner</h2>
                    <p class="text-xs text-slate-500 mb-6">Assign scheduled daily special meals for student meal planning.</p>

                    <!-- Days Pills -->
                    <div class="flex items-center gap-2 overflow-x-auto no-scrollbar mb-6">
                        \${days.map(d => \`
                            <button onclick="state.ui.staffSelectedDay='\${d}'; render();" class="px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap \${activeDay === d ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200'}">
                                \${d}
                            </button>
                        \`).join('')}
                    </div>

                    <!-- Checklist of dishes for active day -->
                    <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
                        <h3 class="text-sm font-bold text-slate-900 mb-4">Dishes served on \${activeDay}:</h3>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            \${state.menu.map(dish => {
                                const isChecked = scheduledIds.includes(dish.id);
                                return \`
                                    <label class="flex items-center gap-3 p-3 rounded-2xl border \${isChecked ? 'border-orange-300 bg-orange-50/50' : 'border-slate-100 bg-slate-50'} cursor-pointer hover:bg-orange-50/30">
                                        <input 
                                            type="checkbox" 
                                            \${isChecked ? 'checked' : ''} 
                                            onchange="
                                                if (this.checked) {
                                                    if (!state.weeklyPlan['\${activeDay}'].includes('\${dish.id}')) state.weeklyPlan['\${activeDay}'].push('\${dish.id}');
                                                } else {
                                                    state.weeklyPlan['\${activeDay}'] = state.weeklyPlan['\${activeDay}'].filter(id => id !== '\${dish.id}');
                                                }
                                                saveState();
                                                render();
                                            "
                                            class="w-4 h-4 text-orange-600 rounded-sm"
                                        />
                                        <div>
                                            <p class="text-xs font-bold text-slate-900">\${dish.name}</p>
                                            <p class="text-[10px] text-slate-500">\${dish.category} • ₹\${dish.price}</p>
                                        </div>
                                    </label>
                                \`;
                            }).join('')}
                        </div>
                    </div>
                </div>
            \`;
        }

        // STAFF TAB: FINANCIALS & SETTLEMENTS
        function renderStaffPaymentsTab() {
            const totalRevenue = state.orders.reduce((sum, o) => o.status !== 'Cancelled' ? sum + o.totalAmount : sum, 0);
            const codRevenue = state.orders.filter(o => o.paymentMode === 'COD' && o.status !== 'Cancelled').reduce((sum, o) => sum + o.totalAmount, 0);
            const onlineRevenue = totalRevenue - codRevenue;
            const penaltyRevenue = state.orders.reduce((sum, o) => sum + (o.penaltyDeducted || 0), 0);

            return \`
                <div class="py-6 max-w-5xl mx-auto w-full">
                    <h2 class="text-lg font-bold text-slate-900 mb-4">💰 Financial Ledger & Payment Reconciliation</h2>

                    <!-- Summary Cards -->
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                            <span class="text-[11px] text-slate-400 font-bold uppercase">Total Revenue</span>
                            <p class="text-2xl font-extrabold text-slate-900 mt-1">₹\${totalRevenue}</p>
                        </div>
                        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                            <span class="text-[11px] text-slate-400 font-bold uppercase">Online UPI / Cards</span>
                            <p class="text-2xl font-extrabold text-emerald-600 mt-1">₹\${onlineRevenue}</p>
                        </div>
                        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                            <span class="text-[11px] text-slate-400 font-bold uppercase">Cash on Delivery</span>
                            <p class="text-2xl font-extrabold text-amber-600 mt-1">₹\${codRevenue}</p>
                        </div>
                        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                            <span class="text-[11px] text-slate-400 font-bold uppercase">Wastage Fees Logged</span>
                            <p class="text-2xl font-extrabold text-orange-600 mt-1">₹\${penaltyRevenue}</p>
                        </div>
                    </div>

                    <!-- Transactions Table -->
                    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                        <div class="p-4 border-b border-slate-100 font-bold text-xs text-slate-800">
                            Recent Order Settlements
                        </div>
                        <table class="w-full text-left text-xs">
                            <thead class="bg-slate-50 text-[10px] text-slate-400 uppercase font-bold border-b border-slate-200">
                                <tr>
                                    <th class="p-3.5">Order / Token</th>
                                    <th class="p-3.5">Customer</th>
                                    <th class="p-3.5">Payment Method</th>
                                    <th class="p-3.5">Amount</th>
                                    <th class="p-3.5">Status</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100">
                                \${state.orders.map(o => \`
                                    <tr>
                                        <td class="p-3.5 font-bold">\${o.id} <span class="text-slate-400 font-normal">(\${o.tokenCode})</span></td>
                                        <td class="p-3.5">\${o.customerName}</td>
                                        <td class="p-3.5">\${o.paymentMethod} (\${o.paymentMode})</td>
                                        <td class="p-3.5 font-extrabold">₹\${o.totalAmount}</td>
                                        <td class="p-3.5">
                                            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold \${o.status === 'Cancelled' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}">
                                                \${o.status}
                                            </span>
                                        </td>
                                    </tr>
                                \`).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            \`;
        }

        // STAFF TAB: WASTAGE TRACKER
        function renderStaffWastageTab() {
            const totalWastageCost = state.wastageLogs.reduce((s, w) => s + w.cost, 0);

            return \`
                <div class="py-6 max-w-4xl mx-auto w-full">
                    <div class="flex items-center justify-between mb-6">
                        <div>
                            <h2 class="text-lg font-bold text-slate-900">🌱 Food Wastage & Sustainability Audit</h2>
                            <p class="text-xs text-slate-500">Track kitchen surplus to optimize batch preparation & reduce losses.</p>
                        </div>
                        <div class="bg-red-50 text-red-700 px-3.5 py-1.5 rounded-xl text-xs font-bold">
                            Total Loss Logged: ₹\${totalWastageCost}
                        </div>
                    </div>

                    <!-- Log New Wastage Input -->
                    <div class="bg-white p-5 rounded-3xl border border-slate-200 mb-6 shadow-xs">
                        <h3 class="text-xs font-bold text-slate-800 mb-3 uppercase">Log Kitchen Surplus or Spoiled Batch</h3>
                        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <input id="w-dish" placeholder="Dish Name" class="p-2 border rounded-xl text-xs" />
                            <input id="w-qty" type="number" placeholder="Qty (portions)" class="p-2 border rounded-xl text-xs" />
                            <input id="w-cost" type="number" placeholder="Estimated Cost (₹)" class="p-2 border rounded-xl text-xs" />
                            <input id="w-reason" placeholder="Reason (e.g. over-prep)" class="p-2 border rounded-xl text-xs" />
                        </div>
                        <button onclick="
                            const dish = document.getElementById('w-dish').value;
                            const qty = document.getElementById('w-qty').value;
                            const cost = document.getElementById('w-cost').value;
                            const reason = document.getElementById('w-reason').value;
                            if (dish && qty) {
                                recordWastage(dish, qty, cost, reason);
                                document.getElementById('w-dish').value = '';
                                document.getElementById('w-qty').value = '';
                                document.getElementById('w-cost').value = '';
                                document.getElementById('w-reason').value = '';
                            }
                        " class="mt-3 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl">Record Entry</button>
                    </div>

                    <!-- Wastage Table -->
                    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                        <table class="w-full text-left text-xs">
                            <thead class="bg-slate-50 text-[10px] text-slate-400 uppercase font-bold border-b border-slate-200">
                                <tr>
                                    <th class="p-3.5">Dish / Surplus Item</th>
                                    <th class="p-3.5">Qty</th>
                                    <th class="p-3.5">Cost (₹)</th>
                                    <th class="p-3.5">Reason</th>
                                    <th class="p-3.5">Logged Date</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100">
                                \${state.wastageLogs.map(w => \`
                                    <tr>
                                        <td class="p-3.5 font-bold text-slate-800">\${w.dishName}</td>
                                        <td class="p-3.5">\${w.qty} portions</td>
                                        <td class="p-3.5 font-extrabold text-red-600">₹\${w.cost}</td>
                                        <td class="p-3.5 text-slate-500">\${w.reason}</td>
                                        <td class="p-3.5 text-slate-400">\${w.date}</td>
                                    </tr>
                                \`).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            \`;
        }

        // STAFF TAB: OWNER BANK
        function renderStaffBankTab() {
            if (!state.ownerUnlocked) {
                return \`
                    <div class="py-16 text-center max-w-md mx-auto">
                        <div class="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center text-3xl mx-auto mb-4">
                            🔒
                        </div>
                        <h2 class="text-xl font-bold text-slate-900">Protected Owner Bank Configuration</h2>
                        <p class="text-xs text-slate-500 mt-2 leading-relaxed">
                            Requires owner authorization PIN to view settlement accounts and penalty policies.
                        </p>
                        <button onclick="unlockOwnerPortal()" class="mt-6 px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl shadow-xs transition-all">
                            Unlock with PIN (Demo: 7788)
                        </button>
                    </div>
                \`;
            }

            return \`
                <div class="py-6 max-w-xl mx-auto w-full">
                    <div class="flex items-center justify-between mb-6">
                        <div>
                            <h2 class="text-lg font-bold text-slate-900">🏦 Canteen Vendor Payout & Settlement</h2>
                            <p class="text-xs text-slate-500">Configure bank accounts for automatic daily revenue transfers.</p>
                        </div>
                        <button onclick="state.ownerUnlocked=false; render();" class="text-xs text-slate-500 hover:text-slate-800 font-bold">Lock 🔒</button>
                    </div>

                    <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">Account Holder Legal Name</label>
                            <input id="bank-holder" value="\${state.ownerBank.accountHolder}" class="w-full text-xs p-2.5 border rounded-xl" />
                        </div>
                        <div class="grid grid-cols-2 gap-3">
                            <div>
                                <label class="block text-xs font-bold text-slate-700 mb-1">Bank Name</label>
                                <input id="bank-name" value="\${state.ownerBank.bankName}" class="w-full text-xs p-2.5 border rounded-xl" />
                            </div>
                            <div>
                                <label class="block text-xs font-bold text-slate-700 mb-1">IFSC Code</label>
                                <input id="bank-ifsc" value="\${state.ownerBank.ifsc}" class="w-full text-xs p-2.5 border rounded-xl" />
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">Account Number</label>
                            <input id="bank-acc" value="\${state.ownerBank.accountNumber}" class="w-full text-xs p-2.5 border rounded-xl" />
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">Vendor UPI ID</label>
                            <input id="bank-upi" value="\${state.ownerBank.upiId}" class="w-full text-xs p-2.5 border rounded-xl" />
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">
                                Kitchen Prep Cancellation Wastage Fee (%)
                            </label>
                            <input id="bank-penalty" type="number" value="\${state.penaltyPercent}" class="w-full text-xs p-2.5 border rounded-xl" />
                            <p class="text-[10px] text-slate-400 mt-1">Deducted from customer refunds if cancelled during prep.</p>
                        </div>
                        <button onclick="
                            saveBankSettings({
                                accountHolder: document.getElementById('bank-holder').value,
                                bankName: document.getElementById('bank-name').value,
                                ifsc: document.getElementById('bank-ifsc').value,
                                accountNumber: document.getElementById('bank-acc').value,
                                upiId: document.getElementById('bank-upi').value,
                                penaltyPercent: document.getElementById('bank-penalty').value
                            });
                        " class="w-full py-3 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl shadow-xs transition-all">
                            Save Settlement Config
                        </button>
                    </div>
                </div>
            \`;
        }

        /*************************************************************************
         * MODAL RENDERERS (CART, TOKEN DETAIL, RATE)
         *************************************************************************/
        function renderModal() {
            const root = document.getElementById('modal-root');
            if (!root) return;

            const modalType = state.ui.customerModal;
            if (!modalType) {
                root.innerHTML = '';
                return;
            }

            if (modalType === 'cart') {
                const subtotal = state.ui.cart.reduce((s, i) => s + (i.price * i.qty), 0);
                const times = ['Immediate (8-10 mins)', '12:45 PM', '1:15 PM', '1:30 PM', '2:00 PM', '5:30 PM'];

                root.innerHTML = \`
                    <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
                        <div class="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
                            <!-- Header -->
                            <div class="p-4 border-b border-slate-100 flex items-center justify-between">
                                <h3 class="text-base font-extrabold text-slate-900">Your Meal Tray 🛒</h3>
                                <button onclick="state.ui.customerModal=null; render();" class="text-slate-400 hover:text-slate-700 text-sm p-1">✕</button>
                            </div>

                            <!-- Scrollable Content -->
                            <div class="p-5 overflow-y-auto space-y-5">
                                \${state.ui.cart.length === 0 ? \`
                                    <div class="text-center py-8">
                                        <p class="text-3xl">🧺</p>
                                        <p class="text-xs font-bold text-slate-800 mt-2">Your tray is empty</p>
                                        <p class="text-[11px] text-slate-500 mt-1">Browse the menu to pick delicious meals.</p>
                                    </div>
                                \` : \`
                                    <div class="divide-y divide-slate-100">
                                        \${state.ui.cart.map(item => \`
                                            <div class="py-3 flex items-center justify-between gap-3">
                                                <div class="flex items-center gap-3">
                                                    <img src="\${item.image}" class="w-12 h-12 rounded-xl object-cover" />
                                                    <div>
                                                        <h4 class="text-xs font-bold text-slate-900">\${item.name}</h4>
                                                        <span class="text-xs text-slate-500 font-extrabold">₹\${item.price} each</span>
                                                    </div>
                                                </div>

                                                <div class="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                                                    <button onclick="updateCartQty('\${item.id}', -1)" class="w-6 h-6 bg-white rounded-lg text-xs font-bold shadow-xs">−</button>
                                                    <span class="text-xs font-extrabold w-4 text-center">\${item.qty}</span>
                                                    <button onclick="updateCartQty('\${item.id}', 1)" class="w-6 h-6 bg-white rounded-lg text-xs font-bold shadow-xs">+</button>
                                                </div>
                                            </div>
                                        \`).join('')}
                                    </div>
                                \`}

                                \${state.ui.cart.length > 0 ? \`
                                    <!-- Schedule Pickup Slot -->
                                    <div>
                                        <label class="block text-xs font-bold text-slate-800 mb-2">Select Pickup Time Slot ⏱️</label>
                                        <div class="grid grid-cols-2 gap-2">
                                            \${times.map(t => \`
                                                <button onclick="state.ui.scheduledTime='\${t}'; render();" class="p-2 rounded-xl text-xs font-bold transition-all text-left border \${state.ui.scheduledTime === t ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-slate-200 text-slate-700'}">
                                                    \${t}
                                                </button>
                                            \`).join('')}
                                        </div>
                                    </div>

                                    <!-- Token Type Preference -->
                                    <div>
                                        <label class="block text-xs font-bold text-slate-800 mb-2">Token Mode 🎫</label>
                                        <div class="grid grid-cols-2 gap-2">
                                            <button onclick="state.ui.tokenPreference='Permanent'; render();" class="p-2.5 rounded-xl text-xs font-bold border transition-all text-left \${state.ui.tokenPreference === 'Permanent' ? 'border-purple-500 bg-purple-50 text-purple-800' : 'border-slate-200 text-slate-700'}">
                                                🆔 Permanent Student ID
                                                <span class="block text-[10px] font-normal text-slate-500 mt-0.5">Linked to campus roll #8821</span>
                                            </button>
                                            <button onclick="state.ui.tokenPreference='Temporary'; render();" class="p-2.5 rounded-xl text-xs font-bold border transition-all text-left \${state.ui.tokenPreference === 'Temporary' ? 'border-blue-500 bg-blue-50 text-blue-800' : 'border-slate-200 text-slate-700'}">
                                                🎟️ Quick Temporary Guest Pass
                                                <span class="block text-[10px] font-normal text-slate-500 mt-0.5">One-time QR token</span>
                                            </button>
                                        </div>
                                    </div>

                                    <!-- Payment Options -->
                                    <div>
                                        <label class="block text-xs font-bold text-slate-800 mb-2">Payment Method 💳</label>
                                        <div class="grid grid-cols-3 gap-2">
                                            \${['Google Pay', 'PhonePe', 'Cash on Delivery'].map(p => \`
                                                <button onclick="state.ui.selectedPayment='\${p}'; render();" class="p-2 rounded-xl text-xs font-bold border transition-all \${state.ui.selectedPayment === p ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-slate-200 text-slate-700'}">
                                                    \${p}
                                                </button>
                                            \`).join('')}
                                        </div>
                                    </div>

                                    <!-- Fairness & Wastage Notice -->
                                    <div class="p-3 bg-amber-50 rounded-2xl border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed">
                                        ⚠️ <strong>Cancellation Policy:</strong> Orders can be cancelled while in 'Placed' status. A <strong>\${state.penaltyPercent}% kitchen prep fee</strong> is retained to prevent cafeteria food wastage.
                                    </div>
                                \` : ''}
                            </div>

                            <!-- Footer Checkout Row -->
                            \${state.ui.cart.length > 0 ? \`
                                <div class="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                                    <div>
                                        <span class="text-xs text-slate-400">Total Due</span>
                                        <p class="text-xl font-extrabold text-slate-900">₹\${subtotal}</p>
                                    </div>
                                    <button onclick="confirmPlaceOrder()" class="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl shadow-md shadow-orange-500/25 transition-all">
                                        Place Order & Generate Token ➔
                                    </button>
                                </div>
                            \` : ''}
                        </div>
                    </div>
                \`;
                return;
            }

            if (modalType === 'token-detail') {
                const order = state.orders.find(o => o.id === state.ui.viewingOrderId) || state.orders[0];
                if (!order) {
                    state.ui.customerModal = null;
                    render();
                    return;
                }

                root.innerHTML = \`
                    <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
                        <div class="bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-fade-up">
                            <!-- Digital Token Card Header -->
                            <div class="bg-gradient-to-br from-orange-500 via-amber-500 to-red-500 text-white p-6 text-center relative">
                                <button onclick="state.ui.customerModal=null; render();" class="absolute top-4 right-4 text-white/80 hover:text-white text-sm">✕</button>
                                <span class="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-extrabold uppercase tracking-widest">FastBite Live Token Pass</span>
                                <h3 class="text-2xl font-extrabold tracking-tight mt-2">\${order.tokenCode}</h3>
                                <p class="text-xs text-white/90 mt-0.5">Order ID: \${order.id}</p>
                            </div>

                            <div class="p-6 space-y-5">
                                <!-- Status Timeline -->
                                <div>
                                    <div class="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                                        <span>Status:</span>
                                        <span class="text-orange-600 uppercase font-extrabold">\${order.status}</span>
                                    </div>
                                    <div class="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div class="h-full bg-gradient-to-r from-orange-500 to-emerald-500 transition-all duration-500" style="width: \${order.status === 'Placed' ? '25%' : order.status === 'Preparing' ? '65%' : order.status === 'Ready' ? '100%' : '100%'}"></div>
                                    </div>
                                </div>

                                <!-- Simulated QR Code -->
                                <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center flex flex-col items-center justify-center">
                                    <div class="w-32 h-32 bg-white p-2 rounded-xl border border-slate-200 shadow-xs flex items-center justify-center">
                                        <svg viewBox="0 0 100 100" class="w-full h-full text-slate-800" fill="currentColor">
                                            <rect x="10" y="10" width="25" height="25" rx="3"/>
                                            <rect x="65" y="10" width="25" height="25" rx="3"/>
                                            <rect x="10" y="65" width="25" height="25" rx="3"/>
                                            <rect x="45" y="45" width="10" height="10"/>
                                            <rect x="45" y="20" width="10" height="10"/>
                                            <rect x="20" y="45" width="10" height="10"/>
                                            <rect x="65" y="45" width="10" height="10"/>
                                            <rect x="45" y="65" width="10" height="10"/>
                                            <rect x="65" y="65" width="25" height="25" rx="3"/>
                                        </svg>
                                    </div>
                                    <p class="text-[10px] text-slate-400 mt-2 font-bold tracking-wider uppercase">Scan at FastBite Counter #1</p>
                                </div>

                                <!-- Pickup Specs -->
                                <div class="text-xs text-slate-600 space-y-1">
                                    <p><strong>Scheduled Pickup:</strong> \${order.pickupTime}</p>
                                    <p><strong>Items:</strong> \${order.items.map(i => \`\${i.qty}× \${i.name}\`).join(', ')}</p>
                                    <p><strong>Payment:</strong> \${order.paymentMethod} (₹\${order.totalAmount})</p>
                                </div>

                                \${order.status === 'Placed' ? \`
                                    <button onclick="cancelOrder('\${order.id}'); state.ui.customerModal=null;" class="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-xl transition-all">
                                        Cancel Order (\${state.penaltyPercent}% penalty applies)
                                    </button>
                                \` : ''}

                                <button onclick="state.ui.customerModal=null; render();" class="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl">
                                    Close Token Pass
                                </button>
                            </div>
                        </div>
                    </div>
                \`;
                return;
            }

            if (modalType === 'rate-modal') {
                const orderId = state.ui.ratingOrderId;
                root.innerHTML = \`
                    <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
                        <div class="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 border border-slate-200">
                            <h3 class="text-base font-extrabold text-slate-900 text-center">Rate Your Meal Experience ⭐</h3>
                            <p class="text-xs text-slate-500 text-center mt-1">How was the taste and freshness of your meal?</p>

                            <div class="flex justify-center gap-2 text-2xl my-5">
                                \${[1, 2, 3, 4, 5].map(star => \`
                                    <button onclick="state.ui.ratingStars=\${star}; render();" class="\${state.ui.ratingStars >= star ? 'text-amber-400' : 'text-slate-200'} hover:scale-110 transition-transform">
                                        ★
                                    </button>
                                \`).join('')}
                            </div>

                            <textarea id="rate-comment" placeholder="Any suggestions for our chefs? (Optional)" class="w-full p-2.5 border rounded-xl text-xs h-20 mb-4"></textarea>

                            <div class="flex gap-2">
                                <button onclick="state.ui.customerModal=null; render();" class="flex-1 py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl">Cancel</button>
                                <button onclick="submitMealRating('\${orderId}', state.ui.ratingStars, document.getElementById('rate-comment').value)" class="flex-1 py-2.5 bg-orange-500 text-white text-xs font-bold rounded-xl shadow-xs">Submit</button>
                            </div>
                        </div>
                    </div>
                \`;
                return;
            }
        }

        /*************************************************************************
         * MAIN APPLICATION ROUTER & RENDER TRIGGER
         *************************************************************************/
        function render() {
            renderHeader();
            const app = document.getElementById('app');
            if (!app) return;

            if (state.view === 'landing') {
                app.innerHTML = renderLanding();
            } else if (state.view === 'customer-app') {
                app.innerHTML = renderCustomerApp();
            } else if (state.view === 'staff-app') {
                app.innerHTML = renderStaffApp();
            }

            renderModal();
        }

        // Initialize App on DOM Load
        window.addEventListener('DOMContentLoaded', () => {
            render();
            // Friendly welcome toast
            setTimeout(() => {
                showToast(
                    'FastBite Online ⚡',
                    'Smart Canteen & Kitchen Management System ready for orders.',
                    'orange'
                );
            }, 600);
        });
    </script>
</body>

</html>
`;

fs.writeFileSync(path.join(__dirname, 'index.html'), htmlContent, 'utf8');
fs.writeFileSync(path.join(__dirname, '.HTML'), htmlContent, 'utf8');
console.log('Successfully created index.html and updated .HTML');
