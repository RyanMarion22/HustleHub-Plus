

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const https = require('https');
const fs = require('fs');

const authRoutes = require('./routes/authRoutes');
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(express.json({ limit: '10kb' }));
app.use(cors());

// Home / health check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'HustleHub+ API is running securely over HTTPS'
  });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'The requested resource was not found.'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  // Technical details are logged on the server only
  console.error(err.stack);

  // Handle malformed JSON
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format.'
    });
  }

  // Handle oversized request body
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Request payload is too large.'
    });
  }

  // Generic error response
  res.status(err.status || 500).json({
    success: false,
    message: 'An unexpected error occurred. Please try again later.'
  });
});

// HTTPS certificate configuration
const httpsOptions = {
  key: fs.readFileSync('./cert/localhost-key.pem'),
  cert: fs.readFileSync('./cert/localhost.pem')
};

// Port
const PORT = process.env.PORT || 5000;


// Connect to MongoDB before starting the HTTPS server
const startServer = async () => {
  try {
    await connectDB();

    https.createServer(httpsOptions, app).listen(PORT, () => {
      console.log(`HTTPS server running at https://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Database connection failed. Server was not started.');
    console.error('Error type:', error.name);
    console.error('Check MONGO_URI, database credentials and Atlas network access.');
    process.exit(1);
  }
};

startServer();