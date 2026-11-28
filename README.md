# 🇮🇳 BharatBazaar — Discover India's Craftsmanship. Stay Connected to Your Roots.
### *From India's artisans to your doorstep, worldwide.*

> **Official Problem Statement:** #99 — *India Post: A Bridge for Indian Diaspora to Access Things Indian*  
> **Organisation:** Ministry of Communications | **Department:** Department of Posts (2024)  
> **Domain:** Transportation & Logistics | **Category:** Software  
> **Repository:** `https://github.com/TheGreatPratyush/mobileApplication-`  
> **Lead Developer:** Pratyush Gupta  

---

## 1. Executive Summary & Problem Context

The **Department of Posts (India Post)** operates an expansive international postal exchange network spanning **219 countries and territories** worldwide. Across North America, Europe, the Middle East, Southeast Asia, and Australasia lives a vast Indian diaspora community of over 32 million Non-Resident Indians (NRIs) and Persons of Indian Origin (PIOs). 

While living thousands of miles away from their cultural homeland, these diaspora populations continually require authentic Indian cultural products:
- **Puja Samagri & Religious Heritage:** Sanctified clay idols from Kumartuli, brass panchpradeep, pure dhoop cones, havan samagri.
- **Authentic Regional Textiles & Traditional Attire:** Handloom Banarasi Katan silk, Bishnupur Baluchari narrative sarees, Santiniketan Kantha stitch dupattas.
- **Regional Delicacies & Heritage Food:** GI-tagged winter Joynagar Moya, liquid date-palm Nolen Gur, GI Darjeeling orthodox teas.
- **Traditional Handicrafts & Home Decor:** Terracotta Bankura horses from Bishnupur, Jaipur quartz blue pottery, Bastar lost-wax Dhokra bell metal.

Currently, global diaspora buyers face three major hurdles:
1. **Authenticity Deficit:** Generic global e-commerce portals frequently list mass-manufactured replicas with questionable GI pedigree.
2. **Opaque & Exorbitant International Transit Costs:** Small artisans lack the tools to estimate bilateral international postal tariffs, while private couriers charge unpredictable rates.
3. **Artisan Isolation:** Local Indian artisans, micro-enterprises (MSMEs), and rural self-help cooperatives lack international export knowledge and direct customer access.

### The BharatBazaar Solution
BharatBazaar establishes a direct digital bridge:
$$\text{Indian Diaspora Abroad} \longleftrightarrow \text{BharatBazaar App} \longleftrightarrow \text{Verified Artisans \& MSMEs} \longleftrightarrow \text{India Post 9-Stage Export}$$

---

## 2. Six Evaluation Criteria Mapping

| Evaluation Criterion | Academic Rubric Expectation | BharatBazaar Working Implementation |
|---|---|---|
| **1. Mobile Fundamentals & Native UI Components** | Idiomatic React Native, native primitives (`View`, `Text`, `Image`, `TouchableOpacity`, `TextInput`, `ScrollView`, `FlatList`), safe-area handling, zero bare text, responsive Indian theme palette. | Implemented across `frontend/src/components` and `frontend/src/screens`. Built with Cream (`#FAF6F0`), Terracotta (`#C84B31`), Royal Maroon (`#6B1724`), and Gold (`#C59B27`) design tokens. Tested for background-to-foreground app lifecycle resilience. |
| **2. Screen Architecture & Navigation** | Real React Navigation, stack + bottom tabs, typed `route.params`, deep notification tap routing, zero dead ends. | Configured in `RootNavigator.js` and `MainTabNavigator.js` using `@react-navigation/native-stack` and `@react-navigation/bottom-tabs`. Deep navigation handles routes: `Home` → `RegionalDiscovery` → `RegionDetail` → `ProductDetail` → `Cart` → `Checkout` → `OrderTracking`. |
| **3. Remote Data & Local Persistence** | Working REST API, loading/error/retry states, FlatList pull-to-refresh, AsyncStorage with safe JSON serialization surviving full restart. | Backed by Node.js/Express (`backend/src/server.js`) and SQLite (`bharatbazaar.sqlite`). `asyncStorage.js` serializes user session, shopping cart, cultural preferences, wishlist, and recently viewed products across app restarts. |
| **4. Real-Time UX & Action Lifecycle** | Working artisan messaging, sending/sent/failed status feedback, retry button, keyboard-safe input, and 9-stage order export lifecycle. | `ChatScreen.js` implements keyboard-safe messaging (`KeyboardAvoidingView`), optimistic sending state, sent ticks, failed status with retry button, and simulated artisan auto-replies. `OrderTrackingScreen.js` models all 9 international postal export stages. |
| **5. Device Hardware, Permissions & Media** | Expo ImagePicker, permission rationale, denial & revocation handling, image preview, discard, confirmation, non-automatic submission. | `SellerUploadScreen.js` handles camera/gallery permissions with graceful refusal notices, image selection, image preview, removal confirmation, and multipart/JSON upload to `/api/products`. |
| **6. Notifications, App-State & Failure Handling** | Working Expo notifications, permissions, tap navigation with payload IDs, duplicate prevention, and offline/error handling. | `notificationService.js` and `NotificationContext.js` use `expo-notifications` to trigger local alerts for Order Confirmation, Speed Post Dispatch, Delivery, and Artisan Messages with deep routing on tap. |

---

## 3. Regional Indian Artisan Ecosystem (Mandatory Official Clusters)

As highlighted in **Department of Posts Problem Statement #99**, BharatBazaar does not treat regional specialties as flat category tags. Instead, it features a dedicated **Regional Discovery Screen** and **Region Detail Screen** celebrating ancestral clusters:

### 1. Kumartuli, Kolkata, West Bengal
- **Category:** Sacred Clay Sculptures & Puja Samagri
- **Heritage:** 300-year-old riverfront potters' guild along the Hooghly River. Master *mritshilpis* hand-sculpt sanctified Durga Pratimas using sacred Ganges alluvial clay (*entel mati*) and dried *sholapith* floral crowns (*mukut*).
- **International Significance:** Crafts sanctified murtis and brass puja samagri for 80+ diaspora community celebrations across the UK, USA, and Canada.

### 2. Santiniketan, Birbhum, West Bengal
- **Category:** Tagore Heritage Leather Craft & Kantha Stitch
- **Heritage:** Pioneered under Gurudev Rabindranath Tagore's Sriniketan rural reconstruction movement. Blends indigenous Santhal tribal motifs with Bauhaus geometric forms on vegetable-tanned grain sheepskin and tussar silk Kantha running embroidery.

### 3. Joynagar, South 24 Parganas, West Bengal
- **Category:** GI-Certified Heritage Confections & Regional Food
- **Heritage:** Home of the world-famous **GI Joynagar Moa** (GI Certificate #505), made exclusively with popped Kanakchur paddy (*khoi*), wild date palm Nolen Gur, pure cow ghee, and cardamom. Vacuum-sealed in nitrogen-flushed packaging for international postal export.

### 4. Bishnupur, Bankura, West Bengal
- **Category:** Malla Dynastic Terracotta & Baluchari Weaving
- **Heritage:** Royal seat of the 17th-century Malla kings. World-famous for the iconic terracotta Bankura horse figurine with its erect ears and epic Baluchari silk sarees depicting Ramayana scenes.

### Additional Major Indian Artisan Clusters
- **Jaipur, Rajasthan:** Low-fired quartz Egyptian-paste Blue Pottery & Kundan Meenakari royal jewelry.
- **Varanasi, Uttar Pradesh:** Pure Katan silk Kadwa zari handloom sarees with GI certification.
- **Bastar, Chhattisgarh:** 4,000-year-old lost-wax Dhokra bell metal casting.
- **Channapatna, Karnataka:** Ivory-wood turned toys colored with non-toxic turmeric and indigo vegetable dyes.
- **Srinagar, Kashmir:** Authentic GI Pashmina Cashmere hand-spun from mountain Capra Hircus fleece.

---

## 4. International Shipping Estimator & Postal Export

### International Postage Calculation Service
Implemented in `backend/src/services/shippingCalculator.js`, the estimator supports 7 key diaspora countries and domestic India:

| Destination Country | Postal Partner Carrier | Base Tariff (up to 500g) | Add per 500g | Est. Transit |
|---|---|---|---|---|
| **United States** | India Post EMS / USPS Exchange | ₹1,200 | ₹350 | 6–9 business days |
| **United Kingdom** | India Post EMS / Royal Mail | ₹1,100 | ₹300 | 5–8 business days |
| **Canada** | India Post EMS / Canada Post | ₹1,250 | ₹350 | 7–10 business days |
| **Australia** | India Post EMS / Australia Post | ₹1,300 | ₹380 | 6–9 business days |
| **United Arab Emirates** | India Post EMS / Emirates Post | ₹750 | ₹220 | 3–5 business days |
| **Singapore** | India Post EMS / SingPost | ₹800 | ₹240 | 3–6 business days |
| **Germany** | India Post EMS / Deutsche Post | ₹1,150 | ₹320 | 6–8 business days |
| **India (Domestic)** | India Post Speed Post | ₹120 | ₹60 | 2–4 business days |

- **Handling & Protective Export Packaging:** ₹150 for fragile items (clay idols, pottery, terracotta), ₹80 for textiles and food items.
- **Official Disclaimer Displayed:**  
  > *"Indicative demonstration estimate — actual international postage charges, customs duties, and delivery times depend on postal rules and destination."*

### 9-Stage International Postal Export Lifecycle
Every international order on BharatBazaar creates an export shipment record with an **India Post Speed Post Tracking Number** (`IPXXXXXXXXXIN`) and tracks through all 9 stages:

```
[1. Order Placed] 
       ↓
[2. Seller Confirmation]
       ↓
[3. Product Packed] (Export shock-cushioning & moisture barrier applied)
       ↓
[4. Ready for Postal Dispatch] (Handed to local India Post Dak Ghar)
       ↓
[5. Dispatched from India] (Cleared Kolkata / Mumbai Foreign Post Office - FPO)
       ↓
[6. International Transit] (In flight on bilateral air mail corridor)
       ↓
[7. Customs Processing] (Destination country postal customs declaration - CN22/CN23)
       ↓
[8. Out for Delivery] (Transferred to USPS / Royal Mail / Canada Post carrier)
       ↓
[9. Delivered] (Signature confirmed at diaspora doorstep)
```

Both buyers and sellers can follow and update these stages via interactive simulator buttons on `OrderTrackingScreen.js` and `SellerDashboardScreen.js`.

---

## 5. AI/ML Buyer Segmentation & Explainable Recommendation Engine

To directly address the **AI/ML and customer segmentation requirement** of Problem Statement #99, BharatBazaar implements an explainable cultural preference scoring algorithm (`backend/src/services/recommendationEngine.js`).

### Recommendation Scoring Formula
$$\text{Score} = w_{\text{cat}} (30) + w_{\text{reg}} (25) + w_{\text{fest}} (20) + w_{\text{cur}} (15) + w_{\text{dest}} (10)$$

- **Category Affinity (+30 pts):** Matches buyer's preferred product categories (e.g. Puja Samagri, Textiles).
- **Regional Cluster Affinity (+25 pts):** Matches buyer's preferred Indian home regions (e.g. Kumartuli, Joynagar).
- **Festive & Seasonal Tag Match (+20 pts):** Matches active festive traditions (e.g. Durga Puja, Diwali).
- **Curated Artisan Endorsement (+15 pts):** Featured or trending status.
- **Diaspora Destination Transit (+10 pts):** Verified safe transit history to buyer's destination country.

### Explainable AI Reason Display
Instead of a black-box list, every product displays an intuitive cultural reason:
- *"Matches your interest in puja samagri • Handcrafted in Kumartuli, Kolkata, one of your preferred artisan clusters"*
- *"Curated for your DURGA PUJA festive celebrations"*
- *"Selected based on your diaspora interest in GI Joynagar delicacies"*

### Aggregated Diaspora Population Segments (Admin Console)
1. **Festive & Puja Diaspora Connoisseurs:** 1,420 sample patrons (USA, UK, Canada). Demand for clay murtis, temple samagri, brass lamps (+38% YoY).
2. **Regional Heritage Sweets & Foods Segment:** 980 sample patrons (UAE, Singapore, USA). Demand for GI Joynagar Moya and Nolen Gur (+45% YoY winter spike).
3. **Heritage Handloom & Wedding Troussier:** 2,150 sample patrons (USA, UK, Germany). Demand for pure Katan Banarasi and Baluchari bridal silks (+29% YoY).
4. **Ethical Craft & Home Decor Collectors:** 810 sample patrons (Australia, Germany, Singapore). Demand for Bastar metalcraft and Santiniketan leather (+22% YoY).

---

## 6. Complete User Journeys

### A. International Diaspora Buyer Journey
1. **Discover:** Opens BharatBazaar, views the Department of Posts #99 bridge mission, and sets destination country (e.g., United States).
2. **Personalize:** Configures cultural preferences (`BuyerPreferencesScreen.js`) selecting home regions (Kumartuli, Joynagar) and festivals (Durga Puja, Diwali).
3. **Explore Clusters:** Browses ancestral artisan clusters (`RegionalDiscoveryScreen.js`) and seasonal collections (`SeasonalCollectionsScreen.js`).
4. **Examine Authenticity:** Inspects product weight, GI credentials, and artisan story on `ProductDetailScreen.js`.
5. **Estimate Postage:** Views automated India Post international EMS postage breakdown to their country.
6. **Checkout:** Places simulated export order; receives immediate local notification.
7. **Track Consignment:** Follows all 9 international postal stages on `OrderTrackingScreen.js`.
8. **Review Quality:** Once delivered, submits a star rating and comment to support the artisan cooperative.

### B. Indian Seller & Artisan Journey
1. **Onboard:** Registers on `SellerOnboardingScreen.js` entering cluster name, state, district, and MSME registration number.
2. **Track Verification:** Follows verification status (`Not Submitted` → `Pending Review` → `Verified`).
3. **Publish Craft:** Uses `SellerUploadScreen.js` to pick high-res craft photos via Expo ImagePicker, previews, and lists product on the global catalog.
4. **Manage Dispatches:** Uses `SellerDashboardScreen.js` to mark products as *Packed* and *Handed to Post Office*.
5. **Chat with Diaspora:** Responds to international customer queries in real-time on `ChatScreen.js`.

### C. Department of Posts Evaluator / Admin Journey
1. **Console Access:** Opens `AdminDashboardScreen.js` from profile.
2. **Review Sellers:** Inspects pending artisan applications and clicks **Approve & Verify** or **Reject**.
3. **Analyze Segments:** Examines diaspora consumption segments, export GMV, and country delivery breakdowns across 219 postal destinations.

---

## 7. Technology Stack & Project Structure

```
mobileApplicationProjct/
├── backend/
│   ├── package.json
│   ├── bharatbazaar.sqlite         # Persistent SQLite database (WAL mode)
│   ├── test-e2e.js                 # 16-suite master test verification script
│   └── src/
│       ├── app.js                  # Express application with all mounted routes
│       ├── server.js               # Server listening on port 5001
│       ├── database/
│       │   └── db.js               # SQLite schema & rich Indian seed data
│       ├── controllers/            # auth, product, order, chat, region, shipping,
│       │                           # preference, collection, seller, admin, review
│       ├── routes/                 # Express routers for all 10 domain entities
│       ├── services/               # shippingCalculator.js, recommendationEngine.js
│       └── middleware/             # authMiddleware.js, errorHandler.js
│
├── frontend/
│   ├── App.js                      # Context provider tree & navigation container
│   ├── app.json                    # Expo config & hardware permission rationale
│   ├── package.json
│   └── src/
│       ├── constants/              # colors.js, theme.js, apiConfig.js
│       ├── components/             # Reusable UI component library
│       ├── context/                # AuthContext, CartContext, WishlistContext, NotificationContext
│       ├── navigation/             # RootNavigator.js (Stack), MainTabNavigator.js (Tabs)
│       ├── screens/
│       │   ├── auth/               # WelcomeScreen, LoginScreen, RegisterScreen
│       │   ├── home/               # HomeScreen, RegionalDiscoveryScreen, RegionDetailScreen,
│       │   │                       # SeasonalCollectionsScreen
│       │   ├── products/           # ProductListScreen, ProductDetailScreen
│       │   ├── cart/               # CartScreen
│       │   ├── checkout/           # CheckoutScreen (International Shipping)
│       │   ├── orders/             # OrderListScreen, OrderTrackingScreen (9 Stages & Reviews)
│       │   ├── chat/               # ChatScreen (Artisan Messaging)
│       │   ├── seller/             # SellerOnboardingScreen, SellerDashboardScreen, SellerUploadScreen
│       │   └── profile/            # ProfileScreen, BuyerPreferencesScreen, AdminDashboardScreen
│       ├── services/               # API clients for all backend controllers
│       ├── storage/                # asyncStorage.js (Safe JSON serialization)
│       └── utils/                  # formatters.js (₹ INR), validation.js
│
├── README.md
└── .gitignore
```

---

## 8. Installation & Startup Instructions

### Prerequisites
- **Node.js:** v18.0.0 or higher
- **npm:** v9.0.0 or higher
- **Expo Go App** (on mobile device) OR Android Studio / Xcode Simulator

### Terminal 1: Start Backend Server
```bash
cd backend
npm install
npm start
```
*Server starts on port `5001` and initializes SQLite database `bharatbazaar.sqlite`.*

### Terminal 2: Run Automated Test Verification
```bash
cd backend
node test-e2e.js
```
*Verifies all 16 test suites covering Problem Statement #99 requirements.*

### Terminal 3: Start React Native Mobile Frontend
```bash
cd frontend
npm install
npm start
```
- Press `a` for Android Emulator.
- Press `i` for iOS Simulator.
- Or scan the QR code using the **Expo Go** app on your physical mobile phone.

---

## 9. Demo Credentials & Accounts

| Role | Email | Password | Details |
|---|---|---|---|
| **Diaspora Patron (Buyer)** | `demo@bharatbazaar.com` | `password123` | Priya Sharma, San Jose, California, USA |
| **Verified Artisan (Seller)** | `artisan@bharatbazaar.com` | `password123` | Ramesh Chandra Pal, Kumartuli, Kolkata |
| **Pending Artisan** | `newartisan@bharatbazaar.com` | `password123` | Subhash Mandal, Joynagar Sweets Co-op |
| **Department of Posts Evaluator** | `admin@bharatbazaar.com` | `admin123` | Nodal Officer, Dak Bhawan, New Delhi |

> **Auto-Fill Feature:** On the Login screen, tap the **"Auto-Fill Demo"** button to immediately populate credentials.

---

## 10. Master Automated Test Results (16 Suites — 100% Pass)

```
🧪 Starting BharatBazaar Problem Statement #99 Master Test Suite...

✓ Test server running on port 5005
✓ Test 1: Health check & Problem Statement #99 identity verified
✓ Test 2: Demo diaspora patron login verified: Priya Sharma
✓ Test 3: Regional clusters verified (Kumartuli, Santiniketan, Joynagar, Bishnupur)
✓ Test 4: Kumartuli cluster products verified (1 sacred items)
✓ Test 5: Search query verified (found GI Joynagar Moya)
✓ Test 6: International Shipping Estimator verified (India Post International Speed Post (EMS / USPS), Total: ₹2050)
✓ Test 7: Diaspora buyer preferences updated & persisted
✓ Test 8: Explainable recommendation scoring verified (Top Score: 100)
✓ Test 9: Seasonal Durga Puja collection verified (3 products)
✓ Test 10: Seller onboarding submitted (Status: Pending Review)
✓ Test 11: Admin evaluator approved seller application (Status: Verified)
✓ Test 12: Admin diaspora segments & export GMV verified (4 population segments)
✓ Test 13: International export order booked (Speed Post: IP662304554IN)
✓ Test 14: All 9 International Postal Export stages verified through Delivered
✓ Test 15: Post-delivery craft review submitted & product rating updated
✓ Test 16: Artisan conversation & message dispatch verified

================================================================
🎉 ALL 16 PROBLEM STATEMENT #99 TEST SUITES PASSED CLEANLY (100%)
================================================================
```

---

## 11. Clarification of Simulated vs. Real Components

In accordance with academic standards and ethical guidelines:
1. **Simulated International Payments:** No real credit card charges or banking gateway credentials are used; checkout provides an authentic simulated payment interface generating genuine database order records.
2. **Simulated Postal Dispatch Updates:** Actual live India Post API credentials are not publicly available for academic hackathons; the 9-stage sequence accurately models the official Foreign Post Office (FPO) dispatch and customs clearance process with manual and simulated transitions.
3. **Device-Level Notifications:** Uses Expo's native local notification system (`expo-notifications`), allowing evaluators to experience real-time order and message notifications on real devices without a paid Apple Developer or Google Play account.
