# 🇮🇳 BharatBazaar — Discover India's Craftsmanship. Shop from Anywhere.

> **Academic Project:** Mobile Application Development  
> **Problem Statement:** India Post — A Bridge for the Indian Diaspora to Access Things Indian.  
> **Repository:** `https://github.com/TheGreatPratyush/mobileApplication-`  
> **Author:** Pratyush Gupta  

---

## 1. Project Overview & Vision

**BharatBazaar** connects the global Indian diaspora and craft connoisseurs directly with traditional artisans, micro-enterprises (MSMEs), and GI-certified craft clusters across India. Through an integrated partnership model inspired by **India Post Speed Post**, traditional goods — from hand-painted Jaipur blue pottery and Varanasi Katan silk sarees to Bastar tribal lost-wax Dhokra metalcrafts and Channapatna ivory-wood toys — are discovered, purchased, and delivered with reliable domestic and international consignment tracking.

### Key Goals
- **Empower Indian Artisans:** Direct-to-consumer marketplace cutting out layers of middlemen.
- **Authenticity Assurance:** Regional GI (Geographical Indication) tags and artisan verification.
- **Logistics Integration:** Simulated India Post Speed Post consignment booking and milestone-based status updates.
- **Mobile-First Experience:** Built with genuine React Native, Expo, and standard JavaScript hooks following clean student-developer conventions.

---

## 2. Six Evaluation Criteria Mapping

This project was built to address all six evaluation criteria from the strict Mobile Application Development rubric:

| Criterion | Rubric Requirement | BharatBazaar Implementation & Evidence |
|---|---|---|
| **1. Mobile Fundamentals & Native UI Components** | Correct use of `View`, `Text`, `Image`, `Pressable`/`TouchableOpacity`, `TextInput`, `ScrollView`, safe area handling, responsive layouts, consistent color system, zero visible text outside `<Text>`. | Implemented throughout `frontend/src/components` and `frontend/src/screens`. Includes custom reusable components (`CustomButton`, `CustomHeader`, `ProductCard`, `SearchBar`, `LoadingState`, `ErrorState`, `EmptyState`, `OrderStatusBadge`, `OrderTimeline`). Styled with Indian artisan theme (Cream `#FAF6F0`, Terracotta `#C84B31`, Maroon `#6B1724`, Gold `#C59B27`). |
| **2. Screen Architecture & Navigation** | Real React Navigation, stack and bottom tab navigation, passing `route.params`, working back navigation, deep navigation from notifications. | Implemented via `@react-navigation/native-stack` (`RootNavigator.js`) and `@react-navigation/bottom-tabs` (`MainTabNavigator.js`). Modals and detail routes (`ProductDetail`, `Checkout`, `OrderTracking`, `Chat`, `SellerUpload`) accept typed parameters via `route.params`. |
| **3. Remote Integration & Local Persistence** | Working REST backend, loading/error/retry states, FlatList pagination/refresh, AsyncStorage persistence with `JSON.stringify`/`JSON.parse` surviving app restart. | Full Express backend (`backend/src/server.js`) backed by SQLite (`bharatbazaar.sqlite`). `asyncStorage.js` serializes user session, shopping cart, wishlist items, user preferences, and recently viewed products. Cart and session reload upon restart. |
| **4. Real-Time UX & Action Lifecycle** | Working conversation interface with distinct message bubbles, status indicators (sending/sent/failed), retry mechanism, keyboard-safe input, and order status lifecycle. | `ChatScreen.js` provides keyboard-safe messaging (`KeyboardAvoidingView`), sending spinner, sent ticks, failed status with retry button, and simulated artisan auto-replies. `OrderTrackingScreen.js` models the full lifecycle: `Pending` → `Confirmed` → `Processing` → `Shipped` → `Delivered` / `Cancelled`. |
| **5. Device Hardware, Permissions & Media** | Camera/gallery permissions, granted/denied/revoked handling, image selection, image preview, confirm/cancel, and persistent media reference handling. | `SellerUploadScreen.js` implements `expo-image-picker` with complete permission handling (denied alerts, granted flow, change photo, discard preview, non-automatic submission, and backend upload to `/api/products`). |
| **6. Notifications & Failure Handling** | Working Expo notifications, permissions, tap navigation with payload IDs, duplicate prevention, and offline/error handling. | `notificationService.js` and `NotificationContext.js` use `expo-notifications` to trigger local alerts for Order Confirmation, Speed Post Dispatch, Delivery, and New Messages. Tapping a notification navigates directly to the relevant order or conversation. |

---

## 3. Technology Stack

### Frontend (Mobile App)
- **Framework:** React Native (Expo SDK 58)
- **Language:** JavaScript (ES6+ with React Hooks)
- **Navigation:** React Navigation (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`)
- **State & Persistence:** React Context API + `@react-native-async-storage/async-storage`
- **Hardware & Native:** `expo-image-picker`, `expo-notifications`, `expo-status-bar`, `react-native-safe-area-context`, `@expo/vector-icons`
- **Styling:** React Native `StyleSheet` with modular Design System constants

### Backend (REST API)
- **Runtime:** Node.js (v18+)
- **Framework:** Express.js 4.x
- **Database:** SQLite (`better-sqlite3`) with WAL journal mode
- **Middleware:** `cors`, JSON body parsing, central error handler

---

## 4. Project Folder Structure

```
mobileApplicationProjct/
├── backend/
│   ├── package.json
│   ├── bharatbazaar.sqlite         # Persistent SQLite database (auto-created on start)
│   ├── test-e2e.js                 # 10-suite automated verification script
│   └── src/
│       ├── app.js                  # Express application setup & route mounting
│       ├── server.js               # HTTP server listening on port 5001
│       ├── database/
│       │   └── db.js               # SQLite table definitions & rich Indian seed data
│       ├── controllers/
│       │   ├── authController.js   # Login, registration, profile
│       │   ├── productController.js# Products, categories, search, seller upload
│       │   ├── orderController.js  # Order placement, list, detail, status updates
│       │   └── chatController.js   # Conversations, messaging, artisan auto-replies
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── productRoutes.js
│       │   ├── orderRoutes.js
│       │   └── chatRoutes.js
│       └── middleware/
│           ├── authMiddleware.js   # Bearer token & demo fallback
│           └── errorHandler.js     # Standardized JSON error response
│
├── frontend/
│   ├── App.js                      # Root application component with Context Providers
│   ├── app.json                    # Expo project configuration & permission strings
│   ├── package.json
│   └── src/
│       ├── constants/
│       │   ├── colors.js           # Cream, Terracotta, Maroon, Gold palette
│       │   ├── theme.js            # Spacing, typography, and elevation
│       │   └── apiConfig.js        # Configurable API base URL (Android/iOS/Device)
│       ├── components/
│       │   ├── CustomButton.js     # Primary, outline, gold, danger button variants
│       │   ├── CustomHeader.js     # Heritage header with back & action buttons
│       │   ├── SearchBar.js        # Search input with clear button
│       │   ├── ProductCard.js      # Card with image, GI badge, wishlist, and cart action
│       │   ├── CategoryCard.js     # Category pill with icon
│       │   ├── LoadingState.js     # Branded spinner
│       │   ├── ErrorState.js       # User-friendly error message with retry button
│       │   ├── EmptyState.js       # Empty state illustration & CTA
│       │   ├── OrderStatusBadge.js # Status badge (Confirmed, Processing, Shipped, Delivered)
│       │   └── OrderTimeline.js    # Visual 4-step dispatch timeline
│       ├── context/
│       │   ├── AuthContext.js      # Authentication state & session restore
│       │   ├── CartContext.js      # Cart management & AsyncStorage synchronization
│       │   ├── WishlistContext.js  # Saved crafts toggle & persistence
│       │   └── NotificationContext.js # Foreground handler & notification tap routing
│       ├── navigation/
│       │   ├── RootNavigator.js    # Stack navigation (Auth, Tabs, Modals)
│       │   └── MainTabNavigator.js # Bottom tabs (Home, Explore, Cart, Orders, Profile)
│       ├── screens/
│       │   ├── auth/
│       │   │   ├── WelcomeScreen.js
│       │   │   ├── LoginScreen.js
│       │   │   └── RegisterScreen.js
│       │   ├── home/
│       │   │   └── HomeScreen.js
│       │   ├── products/
│       │   │   ├── ProductListScreen.js
│       │   │   └── ProductDetailScreen.js
│       │   ├── cart/
│       │   │   └── CartScreen.js
│       │   ├── checkout/
│       │   │   └── CheckoutScreen.js
│       │   ├── orders/
│       │   │   ├── OrderListScreen.js
│       │   │   └── OrderTrackingScreen.js
│       │   ├── chat/
│       │   │   └── ChatScreen.js
│       │   ├── seller/
│       │   │   └── SellerUploadScreen.js
│       │   └── profile/
│       │       └── ProfileScreen.js
│       ├── services/
│       │   ├── api.js              # Fetch client with token injection
│       │   ├── authService.js
│       │   ├── productService.js
│       │   ├── orderService.js
│       │   ├── chatService.js
│       │   └── notificationService.js # Expo Notifications scheduler & permission handler
│       ├── storage/
│       │   └── asyncStorage.js     # Safe JSON serialization/deserialization helpers
│       └── utils/
│           ├── formatters.js       # INR currency formatter (₹) and dates
│           └── validation.js       # Form validation logic
│
├── README.md
└── .gitignore
```

---

## 5. Installation & Startup Instructions

### Prerequisites
- **Node.js:** v18.0.0 or higher
- **npm:** v9.0.0 or higher
- **Expo Go App** (on physical Android/iOS phone) OR Android Studio / Xcode Simulator

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2: Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### Step 3: Start the Backend Server
In your first terminal tab:
```bash
cd backend
npm start
```
*The server will start on port `5001` and automatically initialize and seed the SQLite database (`bharatbazaar.sqlite`).*

### Step 4: Configure API Host (If testing on Physical Phone)
Open `frontend/src/constants/apiConfig.js`:
- **Android Emulator:** Automatically connects to `http://10.0.2.2:5001/api`
- **iOS Simulator / macOS:** Automatically connects to `http://localhost:5001/api`
- **Physical Device:** Update the IP to your computer's local Wi-Fi IP (e.g. `http://192.168.1.15:5001/api`).

### Step 5: Start the Frontend Application
In your second terminal tab:
```bash
cd frontend
npm start
```
- Press `a` to open Android Emulator.
- Press `i` to open iOS Simulator.
- Or scan the QR code with the **Expo Go** app on your phone.

---

## 6. Demo Credentials & Test Accounts

You can sign in immediately using pre-configured student demo credentials:

| Field | Demo Account Value |
|---|---|
| **Email** | `demo@bharatbazaar.com` |
| **Password** | `password123` |
| **Name** | Priya Sharma |
| **Role** | Patron / Buyer |
| **Delivery Address** | B-402, Lotus Residency, 12th Main Road, Indiranagar, Bengaluru, Karnataka - 560038 |
| **Phone** | +91 98765 43210 |

> **Tip:** On the Login screen, tap the **"Auto-Fill Demo"** button at the top to automatically populate these credentials. You can also explore the app as a guest by tapping **"Explore Marketplace as Guest"** on the Welcome screen.

---

## 7. Backend REST API Endpoints

### Authentication
- `POST /api/auth/register` — Register a new patron account
- `POST /api/auth/login` — Sign in and receive user profile & token
- `GET /api/auth/me` — Retrieve profile of authenticated user

### Products & Categories
- `GET /api/categories` — List all craft categories (Handicrafts, Textiles, Pottery, Jewellery, Home Decor, Regional)
- `GET /api/products` — List products (supports query filters: `?category=...&search=...&featured=1&trending=1`)
- `GET /api/products/:id` — Retrieve full product details including artisan seller information and photo gallery
- `POST /api/products` — Artisan seller endpoint to publish a newly handcrafted product

### Orders
- `POST /api/orders` — Place order from checkout with Speed Post tracking number generation
- `GET /api/orders` — Retrieve past orders for current user
- `GET /api/orders/:id` — Retrieve single order breakdown and consignment details
- `PATCH /api/orders/:id/status` — Advance or cancel order status (`Confirmed` → `Processing` → `Shipped` → `Delivered` / `Cancelled`)

### Conversations & Messaging
- `GET /api/conversations` — Retrieve all active user chats with artisan sellers
- `POST /api/conversations/start` — Start a new chat with a seller about a product
- `GET /api/conversations/:id/messages` — Retrieve message history
- `POST /api/conversations/:id/messages` — Send a message (triggers simulated artisan auto-reply)

---

## 8. Automated Test Procedure

To verify the entire backend, database, and business logic before demonstration, run:

```bash
cd backend
node test-e2e.js
```

### Verified Test Cases:
1. `GET /api/health` — API server up and operational.
2. `POST /api/auth/login` — Demo credentials authentication and bearer token issue.
3. `POST /api/auth/register` — New buyer registration and persistence.
4. `GET /api/categories` — 6 craft categories retrieved.
5. `GET /api/products` — 8+ rich GI-certified Indian craft products retrieved.
6. `GET /api/products?category=pottery` — Category filtering verified.
7. `GET /api/products?search=saree` — Full-text search verified.
8. `GET /api/products/:id` — Product detail and artisan relation verified.
9. `POST /api/products` — Seller product upload persisted to SQLite.
10. `POST /api/orders` — Multi-item order creation with India Post consignment tracking ID.
11. `PATCH /api/orders/:id/status` — Lifecycle transition (`Processing` → `Shipped` → `Delivered`).
12. `POST /api/conversations/:id/messages` — Real-time chat message delivery.

---

## 9. Technical Limitations & Notes

1. **Simulated Payments:** In accordance with academic guidelines, no real payment gateway credentials (Razorpay/Stripe) are integrated; checkout provides a simulated selection between UPI, India Post VPP (Cash on Delivery), Net Banking, and Cards, generating a real order in the backend database.
2. **Push Notifications:** Uses Expo's Local Notification scheduler (`expo-notifications`). Notifications are scheduled on the device and respond to order confirmations, status transitions, and taps without requiring a paid Apple Developer or Google Play Console account.
3. **Local Wi-Fi Network Access:** When testing on a physical phone with Expo Go, the mobile device must be connected to the same Wi-Fi network as the laptop running the backend server, and the IP in `frontend/src/constants/apiConfig.js` should point to your computer's local IP address.
