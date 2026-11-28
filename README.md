# ⚡ FastBite — Smart Canteen & Kitchen Management System

> **Eliminating cafeteria rushes with zero-queue ordering, digital tokens, live Kitchen Display System (KDS), and smart notification automation.**

---

## 🍽️ Overview

**FastBite** is a modern, responsive web application designed for campus cafeterias, corporate food courts, and kitchens. It bridges the communication gap between diners and kitchen staff:

- **For Customers**: Order freshly prepared meals, pick immediate or scheduled pickup time slots, receive digital tokens (Permanent Student/Employee ID or Temporary Guest Tokens), and get notified via audio chimes, push toasts, and simulated WhatsApp/Email alerts when food is ready.
- **For Kitchen Staff & Managers**: Live Kitchen Display System (KDS) queue with 1-click status progression (`Placed` ➔ `Preparing` ➔ `Ready` ➔ `Completed`), real-time stock/menu availability toggles, weekly meal planner, financial reconciliation, and food wastage audit logs.

---

## 🚀 Key Features

### 👤 Customer Experience
- **Interactive Menu**: Filter dishes across *Breakfast, Lunch, and Snacks* with instant search and dietary badges.
- **Meal Tray Customization**: Quantity stepper, subtotal calculation, and customizable pickup time slots.
- **Dual Token Passes**:
  - 🆔 **Permanent ID Token**: Linked to registered campus/employee roll numbers.
  - 🎟️ **Temporary Guest Token**: Dynamic quick-checkout token with QR pass.
- **Payment Modes**: Seamless support for Google Pay (UPI), PhonePe, and Cash on Delivery (COD).
- **Live Status Tracker**: Real-time progress bar from order receipt to kitchen prep and counter pickup.
- **Fair Wastage Policy**: Built-in 15% cancellation fee protection to minimize cafeteria food wastage.
- **Weekly Meal Planner**: View upcoming scheduled daily chef specials.
- **Ratings & Reviews**: Meal quality feedback and star ratings.

### 👨‍🍳 Kitchen & Admin Operations
- **Live KDS Queue**: Filter tickets by status (*All, Placed, Preparing, Ready, Completed*).
- **One-Click Progression**: Advance tickets and automatically trigger ready chimes and alerts.
- **Smart Notification Engine**:
  - 🔊 Web Audio API synthesized chimes (order placed, meal ready, cancellation).
  - 📱 Push alerts + simulated WhatsApp & Email pickup dispatch.
- **Menu & Stock Manager**: Real-time stock toggle (*🟢 In Stock* vs *🔴 Sold Out*) and inline pricing adjustments.
- **Weekly Schedule Planner**: Day-by-day meal roster manager (Monday–Sunday).
- **Financial Ledger & Reconciliation**: Track total daily revenue, breakdown by Online vs COD, and cancellation fee logs.
- **Food Wastage Audit**: Log surplus or damaged food batches with portion counts, costs, and reasons.
- **Protected Owner Settings**: Bank account and vendor payout settings secured behind Owner PIN (`7788`).

### 🔄 Real-Time Cross-Tab Sync
- Uses the browser's `localStorage` and `storage` event listener to instantly synchronize order tickets between Customer and Staff tabs in real-time without requiring a complex backend database setup.

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, Tailwind CSS (via CDN), Vanilla JavaScript (ES6+)
- **Audio Synthesis**: Native Web Audio API (zero external audio file dependencies)
- **Local Server**: Node.js built-in `http` & `fs` modules (no external npm dependencies)
- **Persistence**: Web Storage API (`localStorage`) with cross-tab event synchronization

---

## 🏃 Getting Started

### 1. Clone the Repository
\`\`\`bash
git clone https://github.com/Jagadish-03S/FastBite.git
cd FastBite
\`\`\`

### 2. Run the Local Server
Using Node.js:
\`\`\`bash
node server.js
\`\`\`

Or simply open `index.html` directly in any modern web browser!

### 3. Access the Application
Open your browser and navigate to:
\`\`\`
http://localhost:3000
\`\`\`

---

## 🔑 Demo Credentials

- **Customer Demo**: Ready to order as *Aarav Sharma* or instant guest.
- **Owner Security PIN**: `7788` (for protected vendor settlement and bank configuration).

---

## 📄 License

This project is licensed under the MIT License.
>>>>>>> eb1ba56 (Initial commit: FastBite Smart Canteen & Kitchen Management System)
