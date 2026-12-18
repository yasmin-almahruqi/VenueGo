# VenueGo

A web platform for finding, comparing and booking verified rooms and halls in Oman.
Course Project 1, Department of Computing and Information Sciences, UTAS Muscat (Fall 2026-2027).

This version covers **CAT A – Module 1 (User Access)**, features A-M1F1 to A-M1F7:

| Feature | Where |
|---|---|
| A-M1F1 User registration (Customer or Venue Owner) | `client/src/Components/Register.js`, `server/src/controllers/authController.js` |
| A-M1F2 One login page, redirect by role | `client/src/Components/Login.js` |
| A-M1F3 Multi-user authentication with JWT (24 hours) | `server/src/middleware/auth.js` |
| A-M1F4 Role-based authorization (pages and API) | `client/src/Components/ProtectedRoute.js`, `server/src/routes/roleRoutes.js` |
| A-M1F5 Password hashing with bcrypt | `server/src/models/User.js` |
| A-M1F6 Logout | `client/src/Features/UserSlice.js` |
| A-M1F7 Forgot password with a 6-digit code sent by email (Nodemailer + Gmail) | `client/src/Components/ForgotPassword.js`, `server/src/controllers/authController.js` |

The Admin account is not registered from the website. It is created once with `npm run seed:admin`.

## Tech stack

MERN: MongoDB Atlas + Mongoose, Express.js, React (Create React App), Node.js.
React libraries: Bootstrap, reactstrap, react-router-dom, Formik, Yup, axios, Redux Toolkit, react-redux, react-icons.
Testing: Jest and React Testing Library.

## Folder structure

```
venuego/
├── server/                 Express API
│   ├── .env.example        settings template (copy it to .env)
│   └── src/
│       ├── index.js        starts the server
│       ├── app.js          Express app and routes
│       ├── config/db.js    MongoDB connection
│       ├── models/User.js  user schema, roles, password hashing
│       ├── middleware/     JWT check and role check
│       ├── controllers/    register, login, me, forgot and reset password
│       ├── routes/         /api/auth and role routes
│       ├── utils/          sendEmail.js (welcome and reset code emails)
│       └── scripts/        seedAdmin.js
└── client/                 React app
    └── src/
        ├── Components/     Register, Login, ForgotPassword, role pages, layouts, protected route
        │   └── __tests__/  Register page tests
        ├── Features/       UserSlice.js (Redux: register, login, forgot password, logout)
        ├── Validations/    Yup rules of the register, login and reset password forms
        │   └── __tests__/  RegisterValidation and ResetValidation tests
        ├── store.js        Redux store
        └── api.js          axios with the login token
```

## How to run (Windows)

1. **Server**
   ```
   cd server
   npm install
   copy .env.example .env
   ```
   Open `server/.env` and replace `<db_password>` with the database password and `JWT_SECRET` with a long random text.
   For the forgot password emails, put the project Gmail in `EMAIL_USER` and its App Password in `EMAIL_PASS`.
   If the email cannot be sent, the code is shown in the server terminal (backup for development).
   ```
   npm run seed:admin
   npm run dev
   ```
   The API runs on http://localhost:5000

2. **Client** (in a second terminal)
   ```
   cd client
   npm install
   npm start
   ```
   The website opens on http://localhost:3000

## Automated tests

```
cd client
npm test
```

Press `a` to run all tests. The tests check the register form rules (`RegisterValidation`), the forgot password form rules (`ResetValidation`) and the Register page.

## API

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | public |
| POST | `/api/auth/login` | public |
| GET | `/api/auth/me` | logged-in users |
| POST | `/api/auth/forgot-password` | public |
| POST | `/api/auth/reset-password` | public |
| GET | `/api/customer/home` | Customer |
| GET | `/api/owner/dashboard` | Venue Owner |
| GET | `/api/admin/dashboard` | Admin |

## Validation rules

The same rules are checked in the React forms and on the server.

| Field | Rule |
|---|---|
| Full name | Letters and spaces only, at least 3 characters |
| Email | A valid email of any provider, with no spaces |
| Phone | A real Omani mobile number: 8 digits starting with 71, 72, 74 to 79, 91 to 99 or 901 to 909. Spaces and +968 are allowed |
| Password | At least 8 characters with a capital letter, a small letter, a number and a symbol, with no spaces |
| New password (reset) | The same password rules, and it cannot be the old password |
| Reset code | 6 digits, valid for 10 minutes |

After registration, the user receives a welcome email.