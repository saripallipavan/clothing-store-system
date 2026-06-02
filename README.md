# Clothing Store Management System

A production-ready, full-stack E-Commerce Clothing Store platform with a beautiful glassmorphic dark mode dashboard. Features a React frontend, Node.js + Express backend, MongoDB local database integration with Mongoose, JWT authentication, and role-based access control (SuperAdmin, Admin, Customer).

---

## 📁 Project Structure

```text
Clothing Store Management System/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection handler
│   ├── controllers/              # Business logic controllers
│   │   ├── authController.js     # User registration, login & forgot/reset security
│   │   ├── cartController.js     # Shopping cart management
│   │   ├── categoryController.js # Apparel category configurations
│   │   ├── feedbackController.js # Customer feedbacks and admin responses
│   │   ├── orderController.js    # Order creations, log, and status updates
│   │   ├── paymentController.js  # Razorpay configurations & PDF Kit invoicing
│   │   ├── productController.js  # Inventory items CRUD & stock adjustments
│   │   ├── reportController.js   # Admin analytics aggregation pipeline
│   │   ├── roleController.js     # User role declarations
│   │   └── userController.js     # User CRUD operations
│   ├── middleware/               # Express request filters
│   │   ├── auth.js               # JWT bearer validation
│   │   ├── roleCheck.js          # Role-based route guard
│   │   └── upload.js             # Multer setup for product image file uploads
│   ├── models/                   # Mongoose Database schemas
│   ├── public/uploads/           # Static store folder for image uploads
│   ├── routes/                   # Router definitions
│   ├── scripts/
│   │   └── seed.js               # Database seeding utility
│   ├── .env                      # Connection strings and API credentials
│   ├── package.json              # Backend dependencies
│   └── server.js                 # App entry point
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx        # Dashboard structure
│   │   │   ├── Navbar.jsx        # Sticky top navigation panel
│   │   │   ├── ProductCard.jsx   # Grid inventory item representation
│   │   │   ├── ProtectedRoute.jsx# Role checks router guard
│   │   │   └── Sidebar.jsx       # Dynamic left menu
│   │   ├── context/
│   │   │   ├── AuthContext.jsx   # User login/register global states
│   │   │   └── CartContext.jsx   # Shop items basket global states
│   │   ├── pages/                # Views components
│   │   │   ├── Account.jsx       # Profile details edit & password updates
│   │   │   ├── AddCategory.jsx   # Admin category CRUD
│   │   │   ├── AddItem.jsx       # Admin products CRUD
│   │   │   ├── AddQuantity.jsx   # Admin quantity increments
│   │   │   ├── CartPage.jsx      # Selections review & order triggers
│   │   │   ├── CategoryPages.jsx # Category product grids
│   │   │   ├── Checkout.jsx      # Checkout, billing details, and payments
│   │   │   ├── ForgotPassword.jsx# Recovery triggers with mock OTPs
│   │   │   ├── Home.jsx          # Public catalog grids & search filters
│   │   │   ├── Login.jsx         # Sign-in panel
│   │   │   ├── MyOrders.jsx      # Customer order logs
│   │   │   ├── MyPayments.jsx    # Payment logs & invoice downloads
│   │   │   ├── PaymentFailure.jsx# Payment cancellation warning screen
│   │   │   ├── PaymentSuccess.jsx# Successful transaction screen
│   │   │   ├── ProductDetails.jsx# Sizing selections & details view
│   │   │   ├── Register.jsx      # Sign-up page
│   │   │   ├── Reports.jsx       # Recharts monthly stats & bestsellers charts
│   │   │   ├── ResetPassword.jsx # Recovery entry forms
│   │   │   ├── SubmitFeedback.jsx# Customer feedback form
│   │   │   ├── UserManagement.jsx# SuperAdmin user operations
│   │   │   ├── RoleManagement.jsx# SuperAdmin role definitions
│   │   │   └── UserRoleAssignment.jsx # SuperAdmin user to roles connector
│   │   ├── App.jsx               # Router mapping definitions
│   │   ├── index.css             # Tailwind v4 import & global styles
│   │   └── main.jsx              # React mounting root
│   ├── postcss.config.cjs        # PostCSS compiler setups
│   ├── tailwind.config.cjs       # Tailwind utility configuration
│   ├── index.html                # Entry web template
│   └── package.json              # Frontend dependencies
└── README.md                     # Setup instructions and documentation
```

---

## ⚡ Quick Start & Seeding

### Prerequisites
- Install [Node.js](https://nodejs.org/) (v16+)
- Install and start [MongoDB Local Server](https://www.mongodb.com/try/download/community) (defaults to `mongodb://localhost:27017`)

### 1. Database Seeding & Backend Launch
Open a terminal in the root directory:
```bash
# Navigate to backend directory
cd backend

# Install express, security, and payment libraries
npm install

# Run database seeder (seeds Default Roles, Users, Categories, and Products)
npm run seed

# Start the Express server
npm start
```
The backend server runs at `http://localhost:5000`.

### 2. Frontend Launch
Open a second terminal in the root directory:
```bash
# Navigate to frontend directory
cd frontend

# Install Vite React, routing, icons, and Recharts dependencies
npm install

# Start the development server
npm run dev
```
The React development server runs at `http://localhost:5173`.

---

## 🔑 Default Accounts (Seeded)

Use these credentials to test dashboard routing and panels:

| Role Name | Login Email | Password | Allowed Dashboards & Menu Items |
| :--- | :--- | :--- | :--- |
| **SuperAdmin** | `pavan@superadmin.com` | `Superadmin` | Users, Roles, User Roles, Categories, Items, Quantity, Orders, Payments, Reports, Feedbacks |
| **Admin** | `pavan@admin.com` | `Admin` | Add Category, Add Item, Add Quantity, View Orders, View Payments, Reports, Feedback |
| **Customer** | `pavan@customer.com` | `Customer` | Home, Account, My Order, My Payment, My Cart |

---

## 🛒 Purchase Workflow (Simulated Razorpay Sandbox)

1. **Guest Browse**: Public users can search catalog, filter categories, select sizes, and view items. If they try to "Add to Cart", they are redirected to `/login`.
2. **Login/Registration**: Sign in with default user pavan@customer.com or create a new account.
3. **Cart & Checkout**: Add clothing to cart, select size, specify quantity, and navigate to `/checkout`.
4. **Mock Payment**:
   - The application checks the environment configuration. If using placeholder keys `rzp_test_dummykeyid1234`, it triggers a **Simulated Payment Sandbox Modal**.
   - Reviewers can select **Simulate Success** to confirm the order without real payment credentials.
5. **Deduct Stock & Clear Cart**: On payment success, the system updates the order to "Confirmed", deducts stock from product records, and clears the cart.
6. **Invoicing**: Go to **My Payment** and click **Download Invoice** to stream and save a compiled PDF receipt.
7. **Reports Dashboard**: Log in as pavan@admin.com, view the **Reports** page to inspect analytics charts rendering new purchase values in Recharts.

---

## ☁️ Production Deployment

### 1. Database (MongoDB Atlas)
1. Sign up on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database cluster and whitelist IP access.
3. Obtain connection URI and set in backend configuration environment:
   ```text
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/clothing_store
   ```

### 2. Backend API Service (Render)
1. Link your Github repository on [Render](https://render.com/).
2. Create a new Web Service pointing to the `backend/` folder.
3. Specify build command `npm install` and start command `node server.js`.
4. Set environment variables: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`.

### 3. Frontend Web Client (Vercel)
1. Import project repository on [Vercel](https://vercel.com/).
2. Set root directory pointing to `frontend/`.
3. Set build command as `npm run build` and output directory as `dist`.
4. Define your production API endpoint configuration: update Axios base endpoint inside `AuthContext.jsx`, `CartContext.jsx` and page files pointing to the deployed Render API domain instead of `localhost:5000`.
