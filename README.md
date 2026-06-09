# 🚀 Tuition Bureau Automation Dashboard (2026 Edition)

Welcome to the next-generation **Tuition Bureau Automation** dashboard. This application is specifically engineered for tuition bureau owners who want to scale their operations securely, match students with the best-fitting teachers using automated scoring, and manage their finances seamlessly — **100% Free & Privacy-First**.

---

## 📸 Banner & Identity
![Banner Image](public/logo.png)

---

## 🔑 Why this is the Best Solution in 2026?

1. **Multi-Tenant Privacy (Zero Data Sharing) 🔐**:
   Every bureau owner registers their own account. All parent requirements, teacher listings, matching logs, and payment records are saved under sub-collections bound directly to your Firebase Auth ID (`bureaus/{userId}/...`). This ensures:
   * **Absolute Isolation**: No other user can view or access your data.
   * **Zero Leakage**: Not even the platform administrator has automated visibility of your private database records.

2. **Smart Recommendation Engine (AI Matching) 🧠**:
   Instead of manual browsing, our scoring algorithm automatically parses active student demands and matches them with available tutors based on:
   * **Subject Match (40% Weight)**: Case-insensitive token match on requested and taught subjects.
   * **Location Fit (30% Weight)**: Automated text proximity checking.
   * **Budget Correlation (30% Weight)**: Dynamic calculation ensuring the tutor's expected fee aligns with the parent's budget.
   * *Automatically filters out Busy or Blocked teachers, recommending only the Top 3 choices.*

3. **Khatabook (Financial Ledger) 💳**:
   Keep track of commissions, salaries, and parent payments dynamically. 
   * Auto-calculates **Total Parent Amount**, **Teacher Amount**, **Bureau Commission**, and **Pending Balances**.
   * One-click **WhatsApp Reminders** with pre-filled billing detail templates to speed up collections.

4. **100% Free Lifetime Hosting & Database ☁️**:
   Runs on Next.js 16 and integrates with the Firebase Free Spark Tier (Firestore + Authentication) and Vercel Free Tier. Zero infrastructure cost.

---

## 🛠️ Tech Stack & Architecture

* **Frontend**: Next.js (App Router, Turbopack) & React with TypeScript.
* **Database & Auth**: Firebase Firestore (Real-time database triggers) & Firebase Authentication.
* **Security & Validation**: Zod Schema validation to block invalid spam or corrupted numbers.
* **Style System**: Premium custom CSS (Glassmorphism layout, fluid transitions, and responsive mobile viewport wrappers).

```mermaid
graph TD
    User[Bureau Owner] -->|Firebase Auth| Login[Auth Guard /login]
    Login -->|Authenticated| Dashboard[Dashboard AppShell]
    Dashboard --> Parents[Parents Manager /parents]
    Dashboard --> Teachers[Teachers Registry /teachers]
    Dashboard --> Matching[AI Matching Engine /matching]
    Dashboard --> Khatabook[Khatabook Ledger /khatabook]
    
    PublicParent[Public Parent Link] -->|Public Form| Firestore[Firestore: /leads/parents]
    PublicTeacher[Public Teacher Link] -->|Public Form| Firestore[Firestore: /leads/teachers]
    
    Firestore -->|Isolated Scope| SecureDB[(Firestore bureaus/userId/)]
```

---

## 🛣️ 2026 Roadmap

- [x] Multi-tenant database partition & auth rules.
- [x] Zod validation & data cleaning integration.
- [x] Automated scoring matching boards.
- [x] Mobile click-to-reveal privacy numbers.
- [ ] **WhatsApp Automation Integration (OpenWA)**: Automate notifications using OpenWA self-hosted gateway.
- [ ] **CSV/Excel Bulk Upload**: Allow owners to upload past directories quickly.

---

## 💻 Setup and Installation

### 1. Clone the Repository
```bash
git clone https://github.com/Minato95-ayu/Tuition-Beuro-automation.git
cd Tuition-Beuro-automation
```

### 2. Configure Firebase Environment Variables
Create a `.env.local` file in the root directory and add:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 3. Run Development Server
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser.

---

*Made with ❤️ for Tuition Bureaus everywhere. Manage smart, grow fast.*
