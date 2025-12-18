# Store Rating Application - FullStack Intern Coding Challenge

A full-stack web application for rating stores with role-based access control (Admin, Normal User, Store Owner).

## 🚀 Tech Stack

- **Backend**: Express.js
- **Database**: MySQL
- **Frontend**: React.js
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **HTTP Client**: Axios

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (v14 or higher)
- MySQL Server
- MySQL Workbench (recommended)
- npm or yarn package manager

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd store-rating-app
```

### 2. Database Setup

1. Open MySQL Workbench
2. Create a new SQL tab
3. Copy and run the entire `database_schema.sql` file to create:
   - Database: `store_rating_db`
   - Tables: `users`, `stores`, `ratings`
   - Default admin user

4. Generate the admin password hash:
```bash
cd backend
node utils/generateHash.js
```

5. Copy the generated hash and update the admin user in MySQL:
```sql
USE store_rating_db;
UPDATE users 
SET password = 'YOUR_GENERATED_HASH' 
WHERE email = 'admin@system.com';
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=store_rating_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

Start the backend server:
```bash
npm run dev
```

You should see:
```
✅ Database connected successfully
🚀 Server running on port 5000
```

### 4. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
```

Start the React development server:
```bash
npm start
```

The application will open at `http://localhost:3000`

## 🔐 Default Login Credentials

### Admin Account
- **Email**: `admin@system.com`
- **Password**: `Admin@123`

> **Note**: Make sure you've updated the password hash in the database using the `generateHash.js` utility.

## 👥 User Roles & Features

### 1. System Administrator
- ✅ View dashboard with statistics (total users, stores, ratings)
- ✅ Add new users (admin/normal users)
- ✅ Add new stores with store owners
- ✅ View list of all users with filters (name, email, address, role)
- ✅ View list of all stores with filters
- ✅ Sort all tables by columns (ascending/descending)
- ✅ View user details (including store rating for store owners)
- ✅ Change password
- ✅ Logout

### 2. Normal User
- ✅ Sign up and login
- ✅ View all registered stores
- ✅ Search stores by name and address
- ✅ See store details (name, address, average rating)
- ✅ Submit ratings (1-5 stars) for stores
- ✅ Update their submitted ratings
- ✅ View their own rating for each store
- ✅ Change password
- ✅ Logout

### 3. Store Owner
- ✅ Login to platform
- ✅ View dashboard with store statistics
- ✅ See average rating of their store
- ✅ View list of users who rated their store
- ✅ See individual ratings with user details
- ✅ Change password
- ✅ Logout

## ✅ Form Validations

As per requirements:

- **Name**: Minimum 20 characters, Maximum 60 characters
- **Email**: Must follow standard email validation rules
- **Password**: 8-16 characters, must include at least one uppercase letter and one special character (!@#$%^&*)
- **Address**: Maximum 400 characters

All validations are implemented on both frontend and backend.

## 📁 Project Structure

```
store-rating-app/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database configuration
│   ├── middleware/
│   │   ├── auth.js               # Authentication middleware
│   │   └── validators.js         # Form validation rules
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   ├── admin.js              # Admin routes
│   │   ├── stores.js             # Store routes (for users)
│   │   └── storeOwner.js         # Store owner routes
│   ├── utils/
│   │   └── generateHash.js       # Password hash generator
│   ├── .env                      # Environment variables
│   ├── package.json
│   └── server.js                 # Main server file
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── ProtectedRoute.js # Route protection component
│   │   ├── config/
│   │   │   └── api.js            # Axios configuration
│   │   ├── context/
│   │   │   └── AuthContext.js    # Authentication context
│   │   ├── pages/
│   │   │   ├── Auth.js           # Login/Signup page
│   │   │   ├── UserStores.js     # User stores listing
│   │   │   ├── ChangePassword.js # Change password
│   │   │   ├── AdminDashboard.js # Admin dashboard
│   │   │   └── StoreOwnerDashboard.js
│   │   ├── styles/
│   │   │   ├── Auth.css          # Auth page styles
│   │   │   └── Dashboard.css     # Dashboard styles
│   │   ├── App.js                # Main app with routing
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
│
├── database_schema.sql           # Database schema
├── .gitignore
└── README.md
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `PUT /api/auth/update-password` - Update password (requires authentication)

### Admin Routes (requires admin role)
- `GET /api/admin/dashboard` - Get dashboard statistics
- `POST /api/admin/users` - Add new user
- `GET /api/admin/users` - Get all users (with search, filter, sort)
- `GET /api/admin/users/:id` - Get user details
- `POST /api/admin/stores` - Add new store
- `GET /api/admin/stores` - Get all stores (with search, sort)

### Store Routes (requires user role)
- `GET /api/stores` - Get all stores with user's ratings
- `POST /api/stores/:storeId/rating` - Submit or update rating

### Store Owner Routes (requires store_owner role)
- `GET /api/store-owner/dashboard` - Get store dashboard data

## 🧪 Testing the Application

### 1. Test Admin Functionality
1. Login with admin credentials
2. View dashboard statistics
3. Navigate to "Users" tab
4. Click "Add User" and create a normal user
5. Navigate to "Stores" tab
6. Click "Add Store" and create a store with owner
7. Test search and sort functionality

### 2. Test Normal User Functionality
1. Click "Sign Up" on the login page
2. Fill the form (remember: name must be 20-60 chars, password must have uppercase and special char)
3. Login with the new user
4. View all stores
5. Search for a store
6. Rate a store (1-5 stars)
7. Update the rating
8. Change password

### 3. Test Store Owner Functionality
1. Logout and login with store owner credentials (created when adding store via admin)
2. View dashboard showing average rating
3. See the list of users who rated the store

## 🔒 Security Features

- ✅ JWT-based authentication with 24-hour expiration
- ✅ Password hashing using bcrypt (10 salt rounds)
- ✅ Protected routes with role-based access control
- ✅ Input validation on both frontend and backend
- ✅ SQL injection prevention using parameterized queries
- ✅ CORS configuration
- ✅ Environment variables for sensitive data

## 🎨 UI/UX Features

- ✅ Modern, clean, and responsive design
- ✅ Gradient backgrounds and smooth animations
- ✅ Interactive star rating system
- ✅ Modal-based forms
- ✅ Real-time search and filtering
- ✅ Sortable table columns
- ✅ Loading states and error handling
- ✅ Success/error messages
- ✅ Mobile-responsive layout

## 🛡️ Best Practices Implemented

### Backend
- ✅ Async/await for all database operations
- ✅ Try-catch blocks for error handling
- ✅ Middleware for authentication and validation
- ✅ Proper HTTP status codes
- ✅ Modular route structure
- ✅ Environment-based configuration
- ✅ Database connection pooling

### Frontend
- ✅ React Context API for state management
- ✅ Protected routes for role-based access
- ✅ Axios interceptors for token management
- ✅ Proper useEffect dependency arrays
- ✅ No unnecessary re-renders
- ✅ Component-based architecture
- ✅ Proper error boundaries
- ✅ Form validation before submission

### Database
- ✅ Normalized schema design
- ✅ Foreign key constraints
- ✅ Indexes on frequently queried columns
- ✅ Unique constraints where needed
- ✅ Default values and auto-increment
- ✅ Timestamp tracking (created_at, updated_at)

## 🐛 Troubleshooting

### Database Connection Failed
- Verify MySQL server is running
- Check credentials in `.env` file
- Ensure database `store_rating_db` exists

### Backend Not Starting
- Check if port 5000 is available
- Verify all dependencies are installed: `npm install`
- Check for syntax errors in console

### Frontend Not Loading
- Ensure backend is running on port 5000
- Check browser console for errors
- Verify API URL in `src/config/api.js`

### Login Not Working
- Ensure you've run `generateHash.js` and updated the admin password in database
- Check browser network tab for API errors
- Verify JWT_SECRET is set in backend `.env`

### CORS Errors
- Ensure backend CORS is configured properly
- Frontend should run on port 3000
- Backend should run on port 5000

## 📝 Notes

- All tables support sorting (ascending/descending)
- Search functionality works across multiple fields
- Ratings are constrained between 1-5
- Users can only rate each store once (but can update their rating)
- Store owners are automatically created when adding a store via admin
- JWT tokens expire after 24 hours

## 📧 Submission

This project is submitted as part of the FullStack Intern Coding Challenge.

---

**Developed with ❤️ following all the requirements and best practices**
