require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { logEvent } = require('./utils/appLogger');
const { initializeAzureTelemetry } = require('./utils/azureTelemetry');

// =====================================================
// IMPORT ROUTES
// =====================================================

const authRoutes = require('./routes/authRoutes');
const gigRoutes = require('./routes/gigRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const transactionRoutes = require('./routes/transactionRoutes');

// Database connection
const connectDB = require('./config/db');

const app = express();
initializeAzureTelemetry();

app.disable('x-powered-by');

app.use((req, res, next) => {
  res.once('finish', () => {
    if (res.statusCode >= 500) {
      logEvent('application.error', {
        level: 'error',
        statusCode: res.statusCode
      });
    }
  });

  next();
});

// Capture login outcomes, including requests rejected before the controller.
app.post('/api/auth/login', (req, res, next) => {
  res.once('finish', () => {
    const succeeded = res.statusCode === 200;

    logEvent(succeeded ? 'login.succeeded' : 'login.failed', {
      level: succeeded ? 'info' : 'warn',
      statusCode: res.statusCode
    });
  });

  next();
});
// =====================================================
// SECURITY HEADERS
// =====================================================

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", 'https:'],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"]
      }
    }
  })
);

// =====================================================
// CORS CONFIGURATION
// =====================================================

const FRONTEND_ORIGIN =
  process.env.FRONTEND_ORIGIN || 'https://localhost:5173';

app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// =====================================================
// BODY PARSER
// =====================================================

app.use(express.json({ limit: '10kb' }));

// =====================================================
// HEALTH CHECK
// =====================================================

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'HustleHub+ API is running securely over HTTPS'
  });
});

// =====================================================
// API ROUTES
// =====================================================

// Authentication
app.use('/api/auth', authRoutes);

// Gig management
app.use('/api/gigs', gigRoutes);

// Client and freelancer bookings
app.use('/api/bookings', bookingRoutes);

// Transaction history and freelancer income
app.use('/api/transactions', transactionRoutes);

// =====================================================
// 404 HANDLER
// =====================================================

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: 'The requested resource was not found.'
  });
});

// =====================================================
// GLOBAL ERROR HANDLER
// =====================================================

app.use((err, req, res, next) => {
  console.error('API Error:', {
    name: err.name,
    status: err.status || 500,
    method: req.method,
    path: req.path
  });

  if (
    err instanceof SyntaxError &&
    err.status === 400 &&
    'body' in err
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format.'
    });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Request payload is too large.'
    });
  }

  const status =
    Number.isInteger(err.status) && err.status >= 400 && err.status < 600
      ? err.status
      : 500;

  return res.status(status).json({
    success: false,
    message: 'An unexpected error occurred. Please try again later.'
  });
});

// =====================================================
// HTTPS CONFIGURATION
// =====================================================

const httpsOptions = {
  key: fs.readFileSync(
    path.join(__dirname, 'cert', 'localhost-key.pem')
  ),
  cert: fs.readFileSync(
    path.join(__dirname, 'cert', 'localhost.pem')
  )
};

// =====================================================
// SERVER CONFIGURATION
// =====================================================

const PORT = process.env.PORT || 5000;

// =====================================================
// CONNECT DATABASE AND START SERVER
// =====================================================

async function startServer() {
  try {
    console.log('Connecting to MongoDB...');

    await connectDB();

    console.log('MongoDB connection established.');

    https.createServer(httpsOptions, app).listen(PORT, () => {
      console.log(
        `HTTPS server running at https://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error('====================================');
    console.error('DATABASE CONNECTION FAILED');
    console.error('====================================');

    console.error('Error name:', error.name);
    console.error('Error message:', error.message);

    if (error.reason?.servers) {
      console.error('\nMongoDB server connection details:');

      for (const [address, server] of error.reason.servers) {
        console.error('\n------------------------------------');
        console.error('MongoDB server:', address);
        console.error('Server type:', server.type);

        if (server.error) {
          console.error('Network error:', server.error.message);
          console.error(
            'Error cause:',
            server.error.cause?.message || 'Not available'
          );
          console.error(
            'Error code:',
            server.error.code || 'Not available'
          );
        } else {
          console.error('No specific network error available.');
        }
      }

      console.error('\n------------------------------------');
    } else if (error.reason) {
      console.error(
        'Server selection reason:',
        error.reason.message || error.reason
      );
    }

    console.error('\nThe backend was not started.');

    process.exit(1);
  }
}

startServer();