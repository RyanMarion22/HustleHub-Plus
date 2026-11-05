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

# Part 3: Freelancer Financial API

## Completed functionality

The financial API allows a logged-in freelancer to view their simulated
income, estimated income tax and monthly income totals.

Endpoint:

```http
GET /api/transactions/financial-summary?taxYear=2027
Authorization: Bearer <freelancer-token>
```

Only authenticated users with the freelancer role can access this
endpoint. The system uses the logged-in user's ID to retrieve their
income. Supplying another freelancer's ID through query parameters does
not give access to that freelancer's financial information.

The existing `/api/transactions/income` endpoint remains available.

## Tax estimation

The calculator uses the SARS individual income tax table for the
2027 tax year, from 1 March 2026 to 28 February 2027.

Source:
[SARS: Rates of Tax for Individuals](https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/)

The calculator validates the income, selects the correct progressive tax
bracket and calculates the tax before deducting the R17,820 primary
rebate. If the result is negative, the estimated tax is set to zero.
Monetary results are rounded to two decimal places.

For example, taxable income of R100,000 produces:

- Tax before the rebate: R18,000.
- Primary rebate: R17,820.
- Estimated tax: R180.
- Income remaining after estimated tax: R99,820.

### Assumptions and limitations

- The individual is assumed to be younger than 65.
- Recorded simulated income is treated as taxable income.
- Other income, deductible expenses, medical credits and tax already paid
  are excluded.
- The estimate uses income recorded so far without predicting future
  earnings.
- The full annual primary rebate is applied. This is not a monthly PAYE
  calculation.
- Payments are simulated and do not confirm that real money was paid.
- Only the 2027 tax year is supported.
- Income must be between R0 and R1 billion. The upper limit is an
  application validation rule, not a SARS rule.
- The result is an estimate, not a final SARS assessment.

## Income filtering and monthly totals

The financial summary includes only transactions that:

- Belong to the logged-in freelancer.
- Have status `simulated_completed`.
- Have type `booking_payment`.
- Use currency `ZAR`.
- Fall within the supported tax year and before the current cutoff.

The tax period starts at 00:00 on 1 March 2026 in South African time,
inclusive. Transactions at or after 00:00 on 1 March 2027 are excluded.
Future-dated transactions are also excluded.

Transactions are grouped using the `Africa/Johannesburg` timezone.
The response includes twelve months, from March 2026 to February 2027.
Months without included transactions have zero income and zero
transactions. These values are not forecasts.

Transaction amounts are rounded to cents before aggregation.

## API response

| Field | Description |
|---|---|
| `success` | Indicates whether the request succeeded |
| `taxYear` | Supported tax year: 2027 |
| `currency` | ZAR |
| `simulated` | Identifies simulated financial data |
| `generatedAt` | Date and time the summary was generated |
| `period` | Tax-period dates and timezone |
| `summary.totalIncome` | Total included income |
| `summary.transactionCount` | Number of included transactions |
| `summary.estimatedTax` | Estimated tax after the rebate |
| `summary.incomeAfterEstimatedTax` | Income minus estimated tax |
| `tax` | Calculation details and assumed age group |
| `monthlyIncome` | Twelve monthly income and transaction-count entries |
| `assumptions` | Explanations of the estimate's scope |

## Access controls and error handling

| Situation | HTTP status |
|---|---:|
| Authenticated freelancer requesting a supported year | 200 |
| Unsupported or incorrectly formatted tax year | 400 |
| Missing, invalid or expired token | 401 |
| Authenticated client accessing freelancer finances | 403 |

Financial responses include `Cache-Control: no-store` to prevent caching.
Database errors are passed to the application's error handler.

## Backend unit tests

Run from the project root:

```powershell
npm.cmd test
```

Verified result: 31 tests passed with no failures.

The tests cover tax brackets, rebates, input validation, monetary rounding,
controller query filters, monthly summaries, empty results and error
forwarding.

The controller unit tests use simulated database results.

## MongoDB integration tests

Run from the project root:

```powershell
npm.cmd run test:integration
```

The tests use `MONGO_URI` from the root `.env` file and connect to the
separate `hustlehub_finance_tests` database. The database user needs
appropriate permissions for this database.

Each run creates a uniquely named temporary collection. The collection
is removed afterward and the connection is closed. Temporary data may
remain if the process is forcibly stopped.

Verified result: five individual checks and their parent test passed,
reported by Node as six passing tests with no failures.

The tests execute the controller's aggregation pipeline against real
MongoDB data to check:

- Eligible income selection.
- South African month boundaries.
- Separation of different freelancers' income.
- Rejection of attempts to select another freelancer through query
  parameters.
- Zero totals for a freelancer without transactions.

These tests call the controller directly. HTTP authentication and role
restrictions are tested separately through Newman.

## Newman API tests

Collection:

`postman/Hustlehub Part 3.postman_collection.json`

The collection logs in as a freelancer and a client, captures temporary
tokens automatically and tests the financial-summary endpoint.

It requires existing test accounts and these environment variables:

- `freelancerEmail`
- `freelancerPassword`
- `clientEmail`
- `clientPassword`

Credentials are stored in a private environment file outside the
repository. The collection contains variable references instead of
embedded credentials.

Start the backend:

```powershell
npm.cmd start
```

In another terminal at the project root, run:

```powershell
.\node_modules\.bin\newman.cmd run "postman/Hustlehub Part 3.postman_collection.json" -e "$env:USERPROFILE\HustleHub-Local.postman_environment.json" --ssl-extra-ca-certs "cert/localhost.pem"
```

The certificate argument must match the local HTTPS setup. If a separate
local certificate authority issued the server certificate, use that
authority's public certificate.

Verified result: seven requests, eighteen passing assertions, no failures
and exit code 0.

The checks cover successful login, financial-response structure,
consistency of totals, missing-token rejection, unsupported tax years and
client access rejection.

The collection currently targets `https://localhost:5000`.
Authentication rate limiting remains enabled, so repeated runs may
return 429 until the rate-limit window expires.

## Testing evidence

- [Newman results](evidence/part3/finance-newman-results.txt)
- [MongoDB integration results](evidence/part3/finance-database-results.txt)


## Part 3: Freelancer Financial Dashboard

The Bookings & Income page uses the financial summary API to show the logged-in freelancer's recorded simulated earnings.

### Dashboard features

The dashboard displays:

- Total simulated income within the supported tax period.
- Estimated income tax after applying the primary rebate.
- Income remaining after the estimated tax.
- The number of transactions included in the summary.
- Income for each of the twelve months in the tax year.
- Monthly income bars that use the same scale for comparison.
- A tax breakdown showing the amount before the rebate, the annual primary rebate and the remaining estimated tax.
- The assumptions and limitations used in the estimate.
- Bookings received by the freelancer.
- A Refresh dashboard button for retrieving updated information.

The financial summary includes only eligible transactions within the displayed tax period. The received bookings list is separate and can include bookings outside that period.

The tax estimate is based on income recorded so far. It does not predict future earnings. All payments are simulated, and the estimate is not a final SARS assessment.

The page displays appropriate messages while information is loading, when a request fails and when no income has been recorded.

### Frontend unit tests

Run these commands from the project root to install the frontend dependencies and execute the unit tests:

```powershell
cd frontend
npm.cmd ci
npm.cmd test
```

The verified test run passed all 34 tests across 8 test files.

The financial summary service tests check successful responses, rejected requests and network failures. The dashboard tests check the summary cards, authenticated service calls, monthly bars, booking details, estimate assumptions, empty results, loading messages and error handling.

### Production build

Run the following command from the frontend folder:

```powershell
npm.cmd run build
```

The production build completed successfully.

### Browser integration tests

Playwright uses Chromium to test the website while the frontend and backend are running.

The two verified browser tests confirm that:

1. Visitors who are not logged in are redirected to the login page and cannot view the financial dashboard.
2. A freelancer can log in, open the dashboard, see values that match the real API response and refresh the displayed information.

These tests use an existing freelancer account and the real financial summary endpoint. They do not create bookings or replace API responses with simulated test data.

#### Running the browser tests locally

Start the backend from the project root in one terminal:

```powershell
npm.cmd start
```

Open a second terminal at the project root and start the frontend:

```powershell
cd frontend
npm.cmd run dev
```

Open a third terminal in the frontend folder and install Chromium for Playwright:

```powershell
npx.cmd playwright install chromium
```

In the third terminal, enter the freelancer account details using the commands below.

Run each command separately. When prompted, enter the requested email address or password and press Enter before running the next command.

```powershell
$env:E2E_FREELANCER_EMAIL = Read-Host "Enter freelancer email"
$financeTestPassword = Read-Host "Enter freelancer password" -AsSecureString
$env:E2E_FREELANCER_PASSWORD = [System.Net.NetworkCredential]::new("", $financeTestPassword).Password
Remove-Variable financeTestPassword
```

Run the tests in that same terminal:

```powershell
npm.cmd run test:e2e:headed
```

This command displays the browser while the tests run. To run the tests without showing the browser window, use:

```powershell
npm.cmd run test:e2e
```

To view the generated HTML report, run:

```powershell
npm.cmd run test:e2e:report
```

The local Playwright configuration allows the test browser to use the development HTTPS certificate. It does not change the application's HTTPS settings.

Do not save account credentials in test files or commit them to Git. Generated reports and traces are excluded from Git because they may contain account details and request information.

Both browser tests passed in the verified run. The recorded text output is available in:

`evidence/part3/finance-browser-results.txt`


## Part 3: Docker and Automated CI

### Completed Docker configuration

Docker Compose allows the backend and frontend to run together in separate containers.

- The backend container serves the Node.js and Express API over HTTPS.
- The frontend Dockerfile uses a multi-stage build. Node.js builds the React application, and Nginx serves the resulting files over HTTPS.
- Nginx sends `/api` requests to the backend and checks its certificate against the local certificate authority.
- Frontend pages can be opened directly using their routes.
- Environment files and private certificates are excluded from the Docker build context.

The project includes two Compose configurations:

| File | Purpose |
|---|---|
| `compose.yaml` | Runs the application with the configured MongoDB Atlas connection. |
| `compose.ci.yaml` | Runs the application with a separate MongoDB replica set for automated tests. |

These configurations use the same local application ports and should therefore be run separately.

### Starting the application with Docker

Docker Desktop must be running with Linux containers enabled.

Create the root `.env` file using `.env.example` as a guide. Provide the MongoDB connection string and JWT secret. The Atlas database user needs suitable permissions, and the connecting public IP address must be included in the Atlas access list.

The Docker configuration requires the following local certificate files:

```text
cert/docker/localhost.pem
cert/docker/localhost-key.pem
cert/docker/rootCA.pem
```

If mkcert is not installed on Windows, run:

```powershell
winget install --id FiloSottile.mkcert --exact --source winget
```

After installation, open a new terminal. Run the following commands from the project root to generate the certificates:

```powershell
mkcert -install

New-Item -ItemType Directory -Path .\cert\docker -Force

mkcert -cert-file .\cert\docker\localhost.pem -key-file .\cert\docker\localhost-key.pem localhost 127.0.0.1 ::1 backend

$hustleHubCaFolder = mkcert -CAROOT

Copy-Item -Path (Join-Path $hustleHubCaFolder "rootCA.pem") -Destination .\cert\docker\rootCA.pem
```

Each group member should generate certificates on their own computer. The public CA certificate is copied into the project for certificate verification. The CA private key must not be shared or copied into the project.

Before starting Docker Compose, stop any development servers or other containers using ports 5000 and 5173.

Validate the configuration and start the application:

```powershell
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 120
docker compose ps
```

The application is available at:

- Frontend: https://localhost:5173
- Backend health endpoint: https://localhost:5000

View the application logs with:

```powershell
docker compose logs --tail 40 backend frontend
```

To stop and remove the application containers, run:

```powershell
docker compose down
```

The MongoDB Atlas database is not deleted by this command.

### Separate environment for automated tests

The CI configuration starts an isolated MongoDB replica set. Application tests use the `hustlehub_ci` database.

The `scripts/seed-ci-users.js` script creates and verifies the freelancer and client accounts needed for testing. Their passwords are supplied through environment variables.

MongoDB integration tests run against the separate `hustlehub_finance_tests` database. Each test run creates its own temporary collection.

The `scripts/run-ci-newman.js` script passes test credentials to the finance Postman collection. HTTPS connections are verified using the public test CA certificate.

Browser tests sign in with the CI freelancer account and compare the dashboard values with the actual API response. These tests do not create bookings.

### GitHub Actions pipeline

The workflow is defined in `.github/workflows/ci.yml` and runs when code is pushed or a pull request triggers it.

The pipeline carries out the following tasks:

1. Installs the backend and frontend dependencies.
2. Runs the backend and frontend unit tests.
3. Builds the frontend application.
4. Installs Chromium for Playwright.
5. Creates temporary test credentials and HTTPS certificates.
6. Validates the CI Compose configuration.
7. Starts the isolated MongoDB replica set.
8. Prepares the test accounts.
9. Runs the MongoDB integration tests.
10. Builds and starts the backend and frontend containers.
11. Executes the finance API tests using Newman.
12. Runs the Playwright browser integration tests.
13. Outputs the container status and logs.
14. Removes the test containers and their volumes.

The workflow runs on Ubuntu 22.04. Selecting this runner resolved the MongoDB startup problem caused by the newer Linux kernel on the previous runner.

If a test or build fails, the CI job reports a failure. A successful run confirms that the configured checks passed; it does not confirm that every project requirement is complete.

### Confirmed CI results

On 4 November 2026, the push and pull-request workflows both passed for this commit:

```text
4af67e82cba0ac41a45db7b1dc8dda3c7e1ea1dc
```

All steps in the recorded pull-request run completed successfully. These included the database integration tests, application container startup, finance API tests and browser tests.

- [Successful GitHub Actions run](https://github.com/EMKNPM/insy7314-insy-7314-assignment-1-poe-ree013/actions/runs/41884263484)
- [GitHub CI evidence](evidence/part3/github-ci-results.json)
- [Backend Docker evidence](evidence/part3/backend-docker-results.txt)
- [Docker Compose evidence](evidence/part3/docker-compose-results.txt)
- [Local isolated test-environment evidence](evidence/part3/ci-local-results.txt)

This evidence applies to the recorded commit. Changes made afterward are checked in separate workflow runs.

## Part 3: Static analysis and dependency checks

### Frontend code analysis

Oxlint checked 33 frontend files and initially reported seven warnings. Three involved imports or variables that were never used. The other four flagged React components that updated their state as soon as an effect ran.

We removed the unused code and adjusted how the gig and booking pages respond to loading, errors and session changes. For example, changing the search text or selecting a different category now tells the gig browsing page to display its loading message while it fetches the results.

We then ran the same 104 Oxlint rules again. The scan finished with zero warnings and zero errors. All 34 frontend tests passed, and the frontend production build completed successfully.

### Automated checks in GitHub Actions

GitHub Actions runs the following checks on pushes and pull requests:

| Check | When the CI job fails |
|---|---|
| Frontend code analysis | Oxlint detects a warning or an error. |
| Backend production dependency audit | npm finds a known vulnerability with a severity of low or higher. |
| Frontend production dependency audit | npm finds a known vulnerability with a severity of low or higher. |

All three checks passed in the recorded GitHub Actions run. On 5 November 2026, the local backend and frontend audits also reported zero known vulnerabilities in their production dependencies. Both audits use `--omit=dev`, which excludes development dependencies. The earlier findings in Newman's development dependency chain therefore remain a separate issue.

### Verification evidence

- [Initial frontend lint results](evidence/part3/frontend-lint-before.txt)
- [Frontend lint results after the fixes](evidence/part3/frontend-lint-after.txt)
- [GitHub Actions results for the lint check and both audits](evidence/part3/static-analysis-ci-results.json)

## Part 3: Application logging

The backend writes application events as JSON lines. Each entry includes a UTC timestamp, a level and an event name.

| Event | When it is recorded |
|---|---|
| `login.succeeded` | A login request finishes with HTTP 200. |
| `login.failed` | A login request finishes with an unsuccessful status. The verification used an incorrect password and returned HTTP 401. |
| `booking.confirmed` | MongoDB commits a booking and its simulated payment. The entry includes the booking ID. |
| `transaction.simulated_completed` | The same commit succeeds. The entry includes both the booking ID and the transaction ID. |
| `application.error` | A request finishes with a server error (HTTP 5xx). The entry includes the response status. |

The shared booking ID links a booking to its payment. Both success events are written after the database commit. The structured entries exclude passwords, access tokens and request bodies.

To view backend logs while the local application is running:

```powershell
docker compose logs --no-color --tail 100 backend
```

For the isolated test environment:

```powershell
docker compose -f compose.ci.yaml logs --no-color --tail 100 backend
```

Verification used the isolated MongoDB environment. A freelancer created a gig and a client booked it. The booking ID returned by the API matched both log entries. Stopping the test database briefly caused the gig-list request to return HTTP 500 and produced an `application.error` entry.

- [Successful and failed login events](evidence/part3/application-login-events.txt)
- [Linked booking and transaction events](evidence/part3/application-booking-events.txt)
- [Application error event](evidence/part3/application-error-events.txt)