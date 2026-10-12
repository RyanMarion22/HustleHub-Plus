YouTube link: https://youtu.be/CDFw9lACmdw

1.System Overview
HustleHub+ is an online client/freelancer matchmaking platform. The base of secure user registration and authentication is provided by the Part 1 backend. It is written in JavaScript with the Node.js and Express frameworks, and implements temporary in-memory storage for users (as required by the assessment). 

The users can sign up as clients or freelance and log in via a secure login system.
Intended users:Freelancers advertise services as gigs, and clients browse and book those services. The client or freelancer roles are the only roles that can be registered in the request, and an unexpected privileged role like admin cannot be registered.

2. System Architecture
HustleHub+ is built using the MERN stack: MongoDB for persistence later in the development process,
ExpressJS, a server-side framework used for building APIs; React, a client-side framework used for building the interface; NodeJS, as the server-side runtime. Part 1 is concerned with the back-end, done in NodeJS/Express, and using temporary in-memory user storage.

<img width="722" height="441" alt="image" src="https://github.com/user-attachments/assets/269db68d-a4c8-4d5c-99e5-69782833513e" />

The outside-facing application layer is called the Express API. The authentication, validation and error handling takes place on the back-end boundary, and user data is retrieved via the model boundary.

3. Backend Structure 
<img width="627" height="194" alt="image" src="https://github.com/user-attachments/assets/0436807d-6c41-4580-ab88-b4fe739e5380" />

4. Authentication
   
Registration: POST /api/auth/register validates the request, checks for an existing email and hashes the password Use bcrypt prior to storing the user. No passwords are ever stored or returned in plaintext.
Login: POST /api/auth/login checks the password against the bcrypt hashed password that is stored. Valid credentials result. Specifying the user ID and role in a JWT.

JWT Authentication: Protected requests are made using a Bearer token. The /api/auth/profile route has a middleware protecting it. that verifies the JWT with the application secret. When tokens are missing, invalid or expired they are rejected. Tokens will expire at the end of an hour.

5. Security Decisions
   
   <img width="501" height="387" alt="image" src="https://github.com/user-attachments/assets/1940914a-6aac-40e5-bfb5-76e37a9ed5c2" />

6. Input Validation and error handling 
The name, email and password and role are validated during the registration process. The required length and complexity should be adhered to in the password and the role should be client or freelancer. Login: validates the email and password fields. The invalid requests are rejected and returned without processing, and the duplicate email addresses return a conflict response.
Additionally, the server supports incorrect routes, invalid JSON, giant request bodies, and errors. Internal details like stack traces, file paths and configuration values are not available in an API to its clients. If authentication fails, controlled messages employ the same generic credential error for an unknown email address and incorrect password.

7. API Testing

   <img width="507" height="178" alt="image" src="https://github.com/user-attachments/assets/4411347a-0ffc-4d13-8bce-a9a5032958ce" />

This is a good example of successful and failed login and register requests, JWT protected profile access, validation errors, duplicate register processing, and undefined routes and actions. malformed-request handling

8. Conclusion
The Part 1 implementation sets the groundwork for an authentication system that is secure and properly integrated into HustleHub+. The backend is developed in Node.js and Express and utilizes bcrypt password hashing, JWT as an authentication system, input validation, HTTPS and protected routes and controlled error handling. Later, it can be expanded to support persistent MongoDB storage and extra platform capabilities.


---

# Part 2 Progress — Database and Authentication

This section documents the completed Part 2 authentication work. The sections above describe the original Part 1 implementation.

## MongoDB Integration

The temporary in-memory user storage has been replaced with MongoDB Atlas.

User accounts are stored in the `hustlehub` database and remain available after the backend restarts.

The Mongoose User model stores the user's name, email, password hash, role and timestamps. A unique email index prevents duplicate accounts.

## Authentication and Role-Based Access

Registration and login now use MongoDB.

- Public registration permits only client and freelancer accounts.
- Passwords are hashed using bcrypt before storage.
- Successful login returns a JWT that expires after one hour.
- Protected routes verify the JWT and retrieve the current user from MongoDB.
- Authorisation uses the user's current database role.
- Passwords and password hashes are excluded from API responses.

The reusable middleware provides:

- `protect`: requires a valid JWT and an existing database user.
- `authorize`: allows only the roles specified by a route.

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public; client or freelancer registration |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/profile` | Any authenticated user |
| GET | `/api/auth/client` | Client only |
| GET | `/api/auth/freelancer` | Freelancer only |
| GET | `/api/auth/admin` | Admin only |

The role-check routes demonstrate access restrictions. Marketplace routes must also enforce ownership so users cannot modify another user's gigs or access private bookings.

## Admin Account Setup

Admin accounts cannot be created through public registration.

A controlled setup script is provided:

```powershell
node scripts/createAdmin.js
```

Before running it, temporarily configure `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the local `.env` file.

The script validates the settings, hashes the password and creates the admin. It refuses to overwrite or promote an existing account with the same email.

Remove the temporary admin settings from `.env` after successful creation and retain the credentials privately.

## Additional Backend Files

| File | Purpose |
|---|---|
| `config/db.js` | Connects the backend to MongoDB Atlas. |
| `models/User.js` | Defines the persistent user model. |
| `scripts/createAdmin.js` | Creates an admin account through the terminal. |
| `.env.example` | Shows the required configuration without real credentials. |
| `postman/HustleHub-Authentication.postman_collection.json` | Contains automated authentication requests and tests. |

## Running the Updated Backend

### 1. Install dependencies

From the project root:

```powershell
npm.cmd ci
```

### 2. Configure environment variables

Copy `.env.example` to a file named `.env` in the project root.

Supply real values for:

- `PORT`: normally `5000`.
- `JWT_SECRET`: a long, randomly generated secret.
- `MONGO_URI`: the MongoDB connection string targeting `hustlehub`.

A JWT secret can be generated with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Each teammate needs an authorised database user and their public IP address added to the Atlas IP access list.

Special characters in the connection-string password must be percent-encoded. Do not commit `.env` or real credentials.

### 3. Configure local HTTPS

The backend expects these files:

```text
cert/localhost.pem
cert/localhost-key.pem
```

The certificate must be valid for `localhost` and match the private key. These files are excluded from GitHub and must be configured locally using the group's HTTPS setup procedure.

### 4. Start the backend

```powershell
npm.cmd start
```

Expected output:

```text
MongoDB connected successfully: hustlehub
HTTPS server running at https://localhost:5000
```

For automatic restarts during development:

```powershell
npm.cmd run dev
```

## Using the Authentication Middleware

Other backend features can import:

```javascript
const { protect, authorize } = require('../middleware/authMiddleware');
```

Apply `protect` before `authorize`.

After authentication, `req.user` contains the user's `id`, `name`, `email` and current `role`.

Use `req.user.id` when checking ownership. A role check alone does not prove that a resource belongs to the user.

## Automated Authentication Testing

The Postman collection includes 10 requests and 45 assertions covering:

- Client registration and login.
- Authenticated profile access.
- Rejection of missing and invalid tokens.
- Duplicate registration rejection.
- Incorrect password rejection.
- Rejection of public admin registration.
- Rejection of client access to the admin route.
- Successful access to the client route.

Requests run in numbered order. Registration generates a unique test email, and login saves a token for later requests.

Each complete run creates a dummy client account in the configured database.

### Running Newman

Keep the backend running in one terminal. In a second terminal, run:

```powershell
npx.cmd newman run "postman/HustleHub-Authentication.postman_collection.json" --ssl-extra-ca-certs "cert/localhost.pem"
```

This command was verified with the project's current self-signed certificate. If using a certificate issued by a separate local certificate authority, supply that authority's public certificate instead.

Verified on 8 October 2026:

| Result | Total |
|---|---:|
| Requests executed | 10 |
| Assertions passed | 45 |
| Failures | 0 |

Freelancer and admin role restrictions were also checked manually. These manual checks are not all included in the automated collection.

Screenshots and test execution evidence are submitted separately.

## Dependency Audit Findings

On 8 October 2026, the production dependency check:

```powershell
npm.cmd audit --omit=dev
```

reported 0 known vulnerabilities.

The full audit reported 19 vulnerabilities in the Newman development dependency chain. Newman version 6.2.2 was used.

The normal audit fix did not resolve these findings. The suggested forced fix would downgrade Newman and was not applied. These findings remain unresolved and require review as dependencies change.

## Part 2 Implementation Status

Part 2 now includes:

- MongoDB-backed registration and login.
- A React frontend with registration, login and protected profile pages.
- Freelancer gig creation, viewing, updating and deletion.
- Public gig browsing and searching.
- Client bookings with simulated payment confirmation and transaction recording.
- Freelancer booking history and income tracking.
- JWT authentication, role restrictions and resource ownership checks.
- Rate limiting for authentication, booking and gig-management requests.
- Backend security headers and a Content Security Policy.
- Automated backend and frontend tests.



## React frontend setup

The React frontend is in the `frontend` folder.

### Run locally

1. Configure the backend `.env` using `.env.example`.
2. Prepare `cert/localhost.pem` and `cert/localhost-key.pem`.
   The local certificate must be trusted by your browser.
3. Start the backend from the main project folder:

   ```powershell
   npm.cmd ci
   npm.cmd start
   ```

4. Open a second terminal from the main project folder:

   ```powershell
   cd frontend
   npm.cmd ci
   npm.cmd run dev
   ```

5. Open https://localhost:5173.

The frontend development server forwards `/api` requests to
https://localhost:5000. Certificate verification between Vite and
the backend is disabled for local development using `secure: false`
to support the self-signed backend certificate.

### Build

From the `frontend` folder:

```powershell
npm.cmd run build
```

### Current functionality

- Home page and shared navigation.
- Client and freelancer registration connected to the backend.
- Login with backend validation and error messages.
- Protected profile page displaying the user's name, email and role.
- Navigation that changes according to login state.
- Logout and redirection to Login for unauthenticated profile access.
- Local HTTPS and backend API forwarding.

### Authentication behaviour

The frontend holds the login token in memory. Navigation within the
application preserves the session. Refreshing or closing the page
requires the user to log in again.

Protected API requests send the token using the Bearer authorization
header. The backend verifies tokens and enforces permissions.

Logout clears the frontend session; it does not revoke an already
issued token on the backend.

### Frontend verification

The following checks passed manually:

- Registration and login.
- Loading the protected profile.
- Navigation changes after login and logout.
- Redirecting logged-out users away from the profile.
- Rejecting incorrect passwords.
- Rejecting duplicate registration.
- Displaying weak-password validation errors.

The production build also passed using `npm.cmd run build`.

Production hosting and API forwarding require separate configuration.


### Automated frontend tests

Frontend tests use Vitest and React Testing Library.

From the main project folder, run:

```powershell
cd frontend
npm.cmd ci
npm.cmd test
```

To rerun tests automatically while editing:

```powershell
npm.cmd run test:watch
```

The authentication test suite contains 10 tests covering:

- Registration form rendering and successful submission.
- Duplicate-email and validation-error messages.
- Login form rendering, successful login and rejected credentials.
- Logout and clearing the login form.
- Protected-route access and redirection for logged-out users.

All 10 tests passed across 3 test files.

Backend responses are mocked in the form tests. These tests do not
require the backend or MongoDB to run and do not create database records.
Backend behaviour is tested separately using Postman and Newman.




