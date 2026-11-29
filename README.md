# 🏦 SmartBank — Learn. Earn. Spend.

**SmartBank** is a fun, interactive digital banking simulator designed to teach kids financial literacy. It features a safe, local-only environment where users can earn virtual money through math quests, save for goals, spend in a virtual store, and even invest in a simulated stock market!

## 🌟 Features

### 🏦 Real-bank experience
- **App lock**: once a Secret Key (PIN) is set, the app opens on a PIN pad, re-locks after a minute in the background, and cools down after 5 wrong tries.
- **Account card**: masked account number, copyable account/UPI ID, hide/show balance, savings and FD totals, Indian-style `₹1,23,456.00` formatting.
- **Activity (passbook)**: transactions grouped by day, search, Money in / Money out filters, categories with icons, running balance, CSV statement export.
- **Receipts**: every transaction has a reference number; tap one for details and share a receipt.
- **PIN-confirmed payments**: store purchases and QR payments are confirmed with the PIN pad and end on an animated success receipt.
- **Monthly insights**: money in/out and a category spending breakdown on Home.
- Toast notifications replace browser alerts; bottom navigation focuses on Home · Save · Pay · Spend · Activity.

### 💰 Earn
- Solve math problems (Addition, Subtraction, Percentage) to earn virtual money.
- Difficulty scales with rewards!

### 🐷 Save & Invest
- **Savings Vault**: Deposit money towards a personal goal (e.g., "New Bicycle").
- **Fixed Deposits (FD)**: Lock money for a duration to earn higher interest.
- **Passbook**: Track every transaction with a detailed history.

### 🛍️ Spend
- A virtual store with fun items to "buy" (deducts from balance).
- Teaches budgeting and affordability.

### 💸 Wallet & Transfer
- **Sound-Based Payments**: Send money to friends nearby using ultrasonic sound waves!
- **QR Code**: Scan to pay (simulated).

### 🏙️ Marketopolis (New!)
- **Stock Market Game**: Invest in 6 fictional companies like *RoboPets* and *Zoomy Wheels*.
- **City Builder**: Use your trading profits (Build Points) to upgrade your city from a Village to a Capital.
- **News Cycle**: A 30-day event system affects stock prices. Watch out for **Bull Buddy** 🐂 and **Bear Buddy** 🐻!

### 🎓 Learn
- Fun trivia about Indian banking history (Cowrie shells, Shrenis, RBI).

### 📱 PWA Support
- Installable as a mobile app!
- Works offline (basic features).

## 🚀 Getting Started

### Prerequisites
- Node.js installed.

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/SmartBank.git
   ```
2. Install dependencies:
   ```bash
   cd SmartBank
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## 📱 How to Install on Mobile (PWA)
1. Open the app in Chrome/Safari on your phone.
2. Tap **Share** (iOS) or **Menu** (Android).
3. Select **"Add to Home Screen"**.
4. Launch **SmartBank** like a native app!

## 🛠️ Tech Stack
- **Frontend**: React + Vite
- **Styling**: Vanilla CSS (Mobile-First Design)
- **State Management**: React Context API
- **Persistence**: LocalStorage
- **Audio**: Web Audio API (AudioWorklet)

## 🎨 Credits
- **Icons**: Emojis & SVG
- **Fonts**: Fredoka (Google Fonts)
- **Mascots**: Bull Buddy & Bear Buddy

---
*Built with ❤️ for the next generation of savers!*
