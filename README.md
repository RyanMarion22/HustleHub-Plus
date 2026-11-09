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


---

# HustleHub+ | Part 3

HustleHub+ is a MERN stack marketplace application designed to connect clients with freelancers offering various services. The application uses MongoDB for persistent data storage, Express.js and Node.js for backend operations, and React for the user interface. Users can securely register, log in, create and manage gigs, book services, and record simulated transactions. Part 3 introduces a freelancer financial dashboard with estimated income tax calculations, automated CI/CD testing, Docker containerisation, application logging, and additional security features to improve the application's functionality, reliability and security.

## Run the application with Docker

Run the following commands in PowerShell from the project root. Docker Desktop must be running with Linux containers enabled.

| Configuration | Purpose |
|---|---|
| `compose.yaml` | Runs the frontend and backend using MongoDB Atlas. |
| `compose.ci.yaml` | Runs the application with an isolated MongoDB replica set for automated tests. |

Both configurations use ports `5000` and `5173`. Run one configuration at a time.

### 1. Configure the database and application secret

Create a local `.env` file using `.env.example` as a guide. Set `MONGO_URI` to your MongoDB Atlas connection string and `JWT_SECRET` to a long, randomly generated secret. Your database user needs access to the `hustlehub` database, and your public IP address must be on the Atlas access list.

### 2. Set up local HTTPS

Each teammate should generate certificates on their own computer. If mkcert is not installed, run:

```powershell
winget install --id FiloSottile.mkcert --exact --source winget
```

Open a new PowerShell terminal in the project root and run:

```powershell
mkcert -install
New-Item -ItemType Directory -Path .\cert\docker -Force
mkcert -cert-file .\cert\docker\localhost.pem -key-file .\cert\docker\localhost-key.pem localhost 127.0.0.1 ::1 backend

$caFolder = mkcert -CAROOT
Copy-Item (Join-Path $caFolder 'rootCA.pem') .\cert\docker\rootCA.pem
```

Keep `.env` and private keys out of Git. Copy only the public certificate `rootCA.pem` from the certificate authority folder.

### 3. Start the application

```powershell
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 120
docker compose ps
```

Open the [frontend](https://localhost:5173) or the [backend health endpoint](https://localhost:5000). Nginx serves the React frontend and forwards `/api` requests to the Express backend over HTTPS. It verifies the backend certificate using the local certificate authority.

To stop the application, run `docker compose down`.

## Freelancer financial dashboard

Sign in as a freelancer and open **Bookings & Income**. The dashboard shows total simulated income, the number of included transactions, estimated tax and income after tax. A chart displays all twelve months of the tax year using the same scale. The bookings list shows received bookings and can include bookings outside the displayed tax period.

To try the feature, create a gig as a freelancer and book it using a client account. Return to the freelancer dashboard and select **Refresh dashboard**. A qualifying R250 booking increases the freelancer’s total income by R250 and the transaction count by one.

### Financial summary API

```http
GET /api/transactions/financial-summary?taxYear=2027
Authorization: Bearer <freelancer-token>
```

The API uses the logged-in freelancer’s ID to select their completed simulated booking payments in ZAR. It groups payments by month in the `Africa/Johannesburg` timezone. The supported tax year runs from **1 March 2026 to 28 February 2027**. Future transactions are excluded, and months without eligible payments show zero.

| Request | HTTP status |
|---|---:|
| Authenticated freelancer requesting the supported tax year | 200 |
| Unsupported or incorrectly formatted tax year | 400 |
| Missing, invalid or expired token | 401 |
| Authenticated client requesting freelancer finances | 403 |

Financial responses include `Cache-Control: no-store`.

### How the tax estimate works

The calculator treats recorded simulated income as taxable income for an individual under 65. It applies the 2027 tax brackets and subtracts the annual primary rebate of **R17,820** from the calculated tax. The lowest possible estimate is zero.

For example, **R100,000** in simulated income produces **R18,000** in tax before the rebate. After subtracting R17,820, the estimated tax is **R180**, leaving **R99,820** after estimated tax.

The estimate uses income recorded so far. It excludes future earnings, other income, deductible expenses, medical credits and tax already paid. It is an estimate for simulated bookings rather than a final SARS assessment.

[Source: SARS individual income tax rates](https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/)

## Automated tests and GitHub Actions

The [HustleHub CI workflow](.github/workflows/ci.yml) runs on pushes and pull requests. It installs dependencies, checks the frontend code and production dependencies, runs unit tests and builds the frontend.

For integration testing, the workflow generates temporary credentials and HTTPS certificates, starts an isolated MongoDB replica set and creates freelancer and client test accounts. It builds and starts both application containers, runs the finance API and browser tests, records container logs and removes the test containers and volumes. The workflow uses an Ubuntu 22.04 runner for compatibility with MongoDB.

| Check | Verified result | Coverage |
|---|---|---|
| Backend unit tests | 31 passed | Tax brackets, rebates, rounding, filtering and error handling |
| MongoDB integration tests | 5 checks and their parent test passed | Real database aggregation, tax-year boundaries and separation of freelancers’ income |
| Newman finance API tests | 7 requests and 18 passing assertions | Login, permissions, tax-year validation, financial totals and cache controls |
| Frontend unit tests | 34 passed across 8 files | Dashboard, financial summary service and marketplace behaviour |
| Playwright browser tests | 2 passed | Logged-out visitors are redirected. A freelancer can log in, view values that match the API and refresh the dashboard. |

CI application tests use `hustlehub_ci`. Database integration tests create a temporary collection in `hustlehub_finance_tests` and remove it after the run.

To repeat the unit tests, frontend lint check and production build locally, run:

```powershell
npm.cmd ci
npm.cmd --prefix frontend ci
npm.cmd test
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run lint -- --deny-warnings
npm.cmd --prefix frontend run build
```

**Test evidence**

- [MongoDB integration results](evidence/part3/finance-database-results.txt)
- [Newman finance API results](evidence/part3/finance-newman-results.txt)
- [Browser test results](evidence/part3/finance-browser-results.txt)
- [Docker Compose results](evidence/part3/docker-compose-results.txt)
- [GitHub CI run evidence](evidence/part3/github-ci-results.json)

## Static analysis and dependency checks

Oxlint initially reported **7 warnings across 33 frontend files**. Three involved unused imports or variables. Four concerned React components updating state immediately inside an effect. We removed the unused code and changed how the gig and booking pages handle loading, errors and session changes.

After the fixes, the same 104 rules reported **0 warnings and 0 errors**. All 34 frontend tests passed and the production build succeeded. GitHub Actions runs Oxlint with `--deny-warnings`, so a new warning causes the job to fail.

 The backend and frontend production dependency audits both reported **0 known vulnerabilities**. CI runs `npm audit --omit=dev --audit-level=low` in both project folders. The audits exclude development dependencies, including the previously reported findings in the Newman dependency chain.

[Initial lint results](evidence/part3/frontend-lint-before.txt) · [Lint results after fixes](evidence/part3/frontend-lint-after.txt) · [CI lint and audit results](evidence/part3/static-analysis-ci-results.json)

## Application logging

The backend writes one JSON line per event. Each entry includes a UTC timestamp, a severity level and an event name. The structured entries exclude passwords, access tokens and request bodies.

| Event | What it records |
|---|---|
| `login.succeeded` | A successful login and its HTTP status. |
| `login.failed` | A failed login and its HTTP status. Testing with an incorrect password produced `401`. |
| `booking.confirmed` | The booking ID after MongoDB commits the booking and simulated payment. |
| `transaction.simulated_completed` | The booking ID and transaction ID for the completed simulated payment. |
| `application.error` | A request that ends with a server error and its `5xx` status code. |

During verification, the booking ID returned by the API matched the ID in both the booking and payment events. To test error logging, we briefly stopped the isolated test database. The gig-list request returned `500`, and the backend recorded a matching `application.error` entry.
Application logging plays an important role in maintaining the security, performance and reliability of HustleHub+. The system records successful and failed login attempts, confirmed bookings, completed simulated transactions and application errors. These logs help developers monitor activity, identify suspicious login behaviour, troubleshoot errors and verify important marketplace operations. Azure Application Insights provides centralised monitoring of application events, while sensitive information such as passwords and authentication tokens is excluded from recorded logs.

View the application logs:

```powershell
docker compose logs --no-color --tail 100 backend
```

For the isolated test environment:

```powershell
docker compose -f compose.ci.yaml logs --no-color --tail 100 backend
```

[Login events](evidence/part3/application-login-events.txt) · [Booking and transaction events](evidence/part3/application-booking-events.txt) · [Application error event](evidence/part3/application-error-events.txt)

Azure Monitor Application Insights

Extension of the application logging to Azure Monitor Application Insights for cloud-based monitoring. Structured application events are sent to Application Insights by the backend (successful logins, failed logins, confirmed bookings, completed simulated transactions, Application errors, etc.).

The integration was tested for login operations and by checking the corresponding events in Azure Application Insights. Timestamps, severity, event name and HTTP status codes are recorded on the logs. The connection string for Application Insights is not stored on GitHub but rather in the local .env file.


Additional Security Features

Account Lockout
An account lockout feature to prevent repeated failed login attempts was added. The account is locked for 15 minutes if the login is unsuccessful for the 5th time. If you succeed with the authentication, then the failed-attempt counter resets.
This feature was tested with Postman; wrong passwords were entered and it was confirmed that subsequent logins were denied due to a 429 Too Many Requests error response.

Server-Side JWT Revocation
It was added server-side JWT revocation to invalidate the current session if a user logs out. User tokens are stored in the MongoDB and this tokenVersion is attached to the JWT and validated by the JWT authentication middleware.
If the user logs out then the version number of the token is incremented, thereby rendering the current JWT invalid, even if it has not expired. This is done by logging in, out and then trying to login with the old token. The server properly responded with 401 Unauthorized.

Part 3 Evidence
Testing evidence for the implemented security features and Azure Monitor logging is available in evidence/Postman 3/, including account lockout, JWT revocation and Application Insights verification screenshots.
HustleHub+ implements server-side JSON Web Token (JWT) revocation to improve authentication security. When the backend processes a logout request, the user's token version stored in MongoDB is incremented, invalidating previously issued tokens. This prevents revoked tokens from accessing protected API endpoints even if they have not yet expired. The functionality was tested using Postman, where a previously valid token returned a 401 Unauthorized response after logout.


CI/CD Pipeline and Failure Handling

HustleHub+ uses GitHub Actions to automatically execute its continuous integration pipeline whenever changes are pushed or pull requests are created. The pipeline installs dependencies, performs static code analysis using Oxlint, checks production dependencies for known vulnerabilities, runs backend and frontend tests, and builds the frontend application. It also performs integration and API testing using an isolated MongoDB environment and Docker containers. If any required test, lint check, dependency audit or build fails, the pipeline reports a failure, helping developers identify and resolve issues before changes are considered successfully verified.


Final Security Review – HustleHub+

1. Introduction

A final security assessment was carried out to verify the security measures taken on the HustleHub+ app. Management of user accounts, freelancer services, bookings, transaction simulations, financial data, etc. are needs that must be fulfilled as part of the system's function, and user data must be protected and unauthorised access prevented.

The review centre is on prevalent security threats such as injection attacks, cross-site scripting (XSS), authentication vulnerabilities, and broken access control. It also takes into account the other security attributes added in Part 3 such as account lockout and JSON Web Token (JWT) revocation.

2. Injection Attack Prevention

Injection attacks are those based on malicious input to affect database queries or application operations. The application data is stored in the HustleHub+ database, which is MongoDB and Mongoose. (Owasp.org, 2021)

The application features input validation, limited input fields and limited database operations which help to minimize risks associated with injections. Fields like titles, descriptions, categories, prices, and delivery periods are validated when creating a new gig or updating it. Document identifiers in the MongoDB database are also validated prior to use in an appropriate query. (Owasp.org, 2021)

Gigs are updated using a list of editable fields, and users cannot edit sensitive information like gig ownership without going through an approved list. The search terms supplied by the user are escaped prior to using them in a MongoDB regular expression. These are measures to prevent possible NoSQL injection attacks, unauthorised database changes and malicious input used as operators in the database. (Owasp.org, 2021)
3. XSS (Cross-Site Scripting) Prevention 

Cross site scripting is an attack that attempts to pass the malicious code into another web application where it is rendered in the browser of the user who visits the web site. The frontend of HustleHub+ is built with React, with text automatically escaping when it's rendered via standard JSX expressions. This diminishes the chance that user-generated gig titles and descriptions will be mistaken for HTML or JavaScript code to run. (OWASP, 2021)

Also, the application cleans, removes HTML tags from gig text and validates user input before storing in the database. Content Security Policy (CSP) has been activated to limit the origins where the frontend can load scripts, styles, images and other resources. The production frontend policy gives an extra level of security regarding unallowed script execution. React's output escaping, input validation, and CSP limit common XSS attacks faced by the application. (OWASP, 2021)

4. Authentication Security

HustleHub+ is authenticated and secured with JWT-based authentication to verify the identities of users and shield sensitive API endpoints. Features like creating gigs, payment info, managing bookings, and viewing private profiles require users to login. (OWASP, 2017)

A hash function is used to store passwords, not plain text. Authentication middleware is used to check access tokens before granting access to the protected resources. Sensitive authentication endpoints are also subjected to rate limiting, to prevent repeated automated login attempts. (OWASP, 2017)

The account lockout feature was added as an extra security measure in Part 3. An account is temporarily disabled after multiple unsuccessful login attempts, which makes it more difficult to guess or brute-force the password. (OWASP, 2017)

Revocation of JWTs was also added. This will ensure that authentication tokens previously issued to a user are no longer valid after logging out or making certain changes to the session, which means the user will not be able to log in with those revoked credentials. (OWASP (Open Web Application Security Project), n.d.)

5. The ability to grant access to resources and authorise actions.

Broken access control is when users are able to access or edit resources that are not theirs and/or to do more than they are allowed to. HustleHub+ uses role-based access control (RBAC) with two different kinds of users: clients and freelancers. (Owasp.org, 2021a) (OWASP, 2025)

Clients can search for the services offered by freelancers, and freelancers can make, edit, and cancel gigs. Access to restricted operations is controlled by the backend ensuring that the role of the authenticated user is correct. (Owasp.org, 2021a) (OWASP, 2025)

Gig management queries cover the rules of ownership, meaning that a freelancer can't edit, delete or access another freelancer's private gig-management record. Access to booking and transaction endpoints also limited by the authenticated user. The client can see the bookings and transactions to which he belongs and the freelancer can see the bookings and income earned by him. (OWASP, 2025)

Frontend route protection offers further user-interface level restrictions, backend authorisation continues to be responsible for access control. The measures limit any improper changes to other user resources, access to other user data and privilege escalation in a horizontal direction. (OWASP, 2025)

6. Conclusion

The final security review reveals several security measures to safeguard marketplace data, bookings, simulated financial transactions, and user accounts, all of which are found in HustleHub+.

Input validation and controlled database queries can minimize injection risks, and React output escaping and CSP can protect against cross site scripting. The JWT authentication, password hashing, account lock out, and token revocation further enhance account security. Role based access control and ownership checks help to prevent any unauthorised access to gigs, bookings and financial information.

The new security features in Part 3 enhance the overall security of the application and show that the application is being considered for common web application attacks. In addition to automated testing, logging, and monitoring, these controls form the basis of ensuring the security and reliability of HustleHub+.


Referencing

OWASP (2017). Authentication · OWASP cheat sheet series. [online] Owasp.org. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
[Accessed 9 Nov. 2026].

OWASP (2021). Cross site scripting prevention - OWASP cheat sheet series. [online] OWASP.org. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html [Accessed 9 Nov. 2026].

OWASP (2025). Authorization - OWASP cheat sheet series. [online] cheatsheetseries.owasp.org. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html [Accessed 9 Nov. 2026].


OWASP (Open Web Application Security Project) (n.d.). JSON web token. [online] OWASP Cheat Sheet Series. Available at: https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html [Accessed 9 Nov. 2026].

Owasp.org. (2021a). A01 broken access control - OWASP top 10:2021. [online] Available at: https://owasp.org/Top10/2021/A01_2021-Broken_Access_Control/ [Accessed 9 Nov. 2026].

Owasp.org. (2021b). A03 injection - OWASP top 10:2021. [online] Available at: https://owasp.org/Top10/2021/A03_2021-Injection/ [Accessed 9 Nov. 2026].

