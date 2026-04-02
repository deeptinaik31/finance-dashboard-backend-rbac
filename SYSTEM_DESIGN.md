# 🏗️ System Design

## Summary
A robust full-stack finance dashboard demonstrating role-based access control, financial record management, and aggregated analytics using Next.js 15, MongoDB, and Tailwind CSS.

## 🔐 Authentication Decision
- **Needs Auth:** Yes ✅
- **Reasoning:** The core requirement of this project is Role-Based Access Control (RBAC) with Admin, Analyst, and Viewer roles. Authentication is mandatory to identify users, enforce permissions, and secure financial data.

## 🎲 Design DNA
- **Seed:** finance-rbac-dashboard
- **Layout:** Sidebar + Content layout. A fixed left sidebar contains navigation tailored to the user's role, while the main content area scrolls independently. Clean, data-heavy layout optimized for tables and charts.
- **Color Mood:** Professional, clean, and data-focused with high-contrast minimalist black/white and a vibrant accent for primary actions and positive financial indicators.
- **Primary Color:** #B1D822
- **Color Palette:** #3D2595, #4225AF, #22D537, #22DB8A, #23DCDF
- **Animation:** Subtle and responsive. Focus on micro-interactions for data tables (row highlights) and smooth transitions for modal dialogs and chart rendering.

## Key Features
- User authentication and session management
- Role-Based Access Control (Admin, Analyst, Viewer)
- User management (Admin only: create, update, manage status)
- Financial record CRUD operations (Admin only for write, all for read)
- Advanced filtering and pagination for transactions
- Dashboard analytics APIs (totals, trends, category breakdowns)
- Input validation and robust API error handling

## Models
📦 **User** → `src/models/User.ts`
   Fields: name: String, email: String, passwordHash: String, role: String (Enum: 'admin', 'analyst', 'viewer'), status: String (Enum: 'active', 'inactive')
📦 **Transaction** → `src/models/Transaction.ts`
   Fields: amount: Number, type: String (Enum: 'income', 'expense'), category: String, date: Date, notes: String, createdBy: ObjectId (Ref: User)

## API Routes
🔗 **POST** `/api/auth/login` → `src/app/api/auth/login/route.ts`
   Authenticates user and returns session token/cookie
🔗 **POST** `/api/auth/register` → `src/app/api/auth/register/route.ts`
   Registers a new user (default role: viewer)
🔗 **GET** `/api/auth/me` → `src/app/api/auth/me/route.ts`
   Returns current authenticated user profile and role
🔗 **POST** `/api/auth/logout` → `src/app/api/auth/logout/route.ts`
   Clears user session
🔗 **GET|POST** `/api/transactions` → `src/app/api/transactions/route.ts`
   GET lists transactions with filters/pagination. POST creates a new transaction (Admin only).
🔗 **GET|PUT|DELETE** `/api/transactions/[id]` → `src/app/api/transactions/[id]/route.ts`
   Manages a specific transaction. PUT/DELETE restricted to Admin.
🔗 **GET** `/api/dashboard/summary` → `src/app/api/dashboard/summary/route.ts`
   Returns aggregated analytics: total income, expenses, net balance, and category breakdowns.
🔗 **GET|POST** `/api/users` → `src/app/api/users/route.ts`
   Admin only. Lists all users or creates a new user with specific role.
🔗 **PUT|DELETE** `/api/users/[id]` → `src/app/api/users/[id]/route.ts`
   Admin only. Updates user role/status or removes user.

## Pages
📄 `/` → `src/app/page.tsx` 🌐 Public
   Public landing page explaining the finance dashboard capabilities
   ⚡ **MUST IMPLEMENT CRUD**: READ (forms, modals, buttons)
📄 `/login` → `src/app/login/page.tsx` 🌐 Public
   User login page
   🔗 **MUST FETCH FROM**: /api/auth/login
   ⚡ **MUST IMPLEMENT CRUD**: CREATE (forms, modals, buttons)
📄 `/dashboard` → `src/app/dashboard/page.tsx` 🔒 **PROTECTED** (user only)
   Main analytics dashboard showing summaries and charts
   ⚠️ **MUST WRAP WITH AUTH CHECK**: Redirect to /login if not authenticated
   🔗 **MUST FETCH FROM**: /api/dashboard/summary, /api/transactions
   ⚡ **MUST IMPLEMENT CRUD**: READ (forms, modals, buttons)
📄 `/transactions` → `src/app/transactions/page.tsx` 🔒 **PROTECTED** (user only)
   List of all financial records with filtering. Includes modals for Admin to create/edit/delete.
   ⚠️ **MUST WRAP WITH AUTH CHECK**: Redirect to /login if not authenticated
   🔗 **MUST FETCH FROM**: /api/transactions, /api/transactions/[id]
   ⚡ **MUST IMPLEMENT CRUD**: CREATE, READ, UPDATE, DELETE (forms, modals, buttons)
📄 `/users` → `src/app/users/page.tsx` 🔒 **PROTECTED** (admin only)
   User management interface for Admins to assign roles and manage access.
   ⚠️ **MUST WRAP WITH AUTH CHECK**: Redirect to /login if not authenticated
   🔗 **MUST FETCH FROM**: /api/users, /api/users/[id]
   ⚡ **MUST IMPLEMENT CRUD**: CREATE, READ, UPDATE, DELETE (forms, modals, buttons)

## 🔐 Authentication System (AI-Decided)
- **AuthProvider:** `src/contexts/AuthContext.tsx`
- **useAuth Hook:** `src/hooks/useAuth.ts`
- **Protected Wrapper:** `src/components/ProtectedRoute.tsx`
- **Middleware:** `src/middleware.ts`

⚠️ **IMPORTANT**: All protected pages (marked with 🔒) MUST:
1. Import useAuth hook and check authentication state
2. Redirect to /login if user is not authenticated
3. Show loading state while checking auth
4. Check user role if requiredRole is specified

## Components
🧩 **Sidebar** → `src/components/Sidebar.tsx`
   Navigation sidebar that adapts links based on user role
   🔗 **MUST FETCH FROM**: /api/auth/me, /api/auth/logout
🧩 **MetricCard** → `src/components/MetricCard.tsx`
   Dashboard widget for displaying single aggregated metrics like Total Income
🧩 **TransactionForm** → `src/components/TransactionForm.tsx`
   Form for creating or editing transactions (Admin only)
   🔗 **MUST FETCH FROM**: /api/transactions, /api/transactions/[id]
🧩 **RoleBadge** → `src/components/RoleBadge.tsx`
   Visual indicator for user roles (Admin, Analyst, Viewer)

## 🎨 Layout Approach
Sidebar + Content layout. A fixed left sidebar contains navigation tailored to the user's role, while the main content area scrolls independently. Clean, data-heavy layout optimized for tables and charts.

## 🎯 UI Building Prompt
Create premium, data-dense interfaces with clear visual hierarchy. All cards MUST use 'bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300'. Primary buttons should stand out with 'bg-[#B1D822] text-black font-medium px-6 py-2.5 rounded-xl shadow-sm shadow-[#B1D822]/25 hover:shadow-md hover:-translate-y-0.5 transition-all'. Input fields require clear focus states: 'border border-gray-300 rounded-lg px-4 py-2 focus:border-[#B1D822] focus:ring-2 focus:ring-[#B1D822]/20 outline-none'. Use accent borders for key metrics: 'border-l-4 border-[#B1D822] pl-4'. Tables must be enclosed in 'border border-gray-200 rounded-xl overflow-hidden' with 'divide-y divide-gray-100' and 'hover:bg-gray-50' on rows.

## 🏠 Landing Page Content Areas (4 areas)
1. **Hero Section**
   Headline introducing the Enterprise Finance Dashboard, subheadline emphasizing secure RBAC, and a CTA to login.
2. **Role Capabilities**
   Three-column grid explaining the distinct permissions for Admins, Analysts, and Viewers.
3. **Analytics Preview**
   Mockup image/component showing the beautiful, data-dense dashboard summaries and charts.
4. **Security & Architecture**
   Section highlighting the robust backend design, data validation, and secure API endpoints.


## 🎨 COLOR CLASSES TO USE (from project color scheme):

### Primary Actions (buttons, links, CTAs):
```
bg-lime-400 text-gray-900
hover:bg-lime-400/90
```

### Secondary Elements:
```
bg-indigo-800 text-gray-900
bg-indigo-800/10 text-indigo-800  // subtle badges
```

### Accent (highlights, hover states):
```
bg-green-500 text-white
border-green-500
ring-green-500
```

### Backgrounds:
```
bg-white      // main background
bg-white            // cards, modals
bg-gray-100           // muted sections
bg-gray-100/50        // very subtle
```

### Text:
```
text-gray-900        // main text
text-gray-500   // secondary text, labels
```

### Borders:
```
border-gray-200
divide-gray-200
```

### Destructive (delete, danger):
```
bg-red-500 text-white
```

### Gradients:
```
bg-gradient-to-br from-lime-400/10 to-green-500/10
```
