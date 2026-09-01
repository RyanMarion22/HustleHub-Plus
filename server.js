require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
  res.json({ message: 'HustleHub+ API is running' });
});

app.use('/api/auth', authRoutes);

// 404 handler — catches any request to a route that doesn't exist
app.use((req, res, next) => {
  res.status(404).json({ message: 'The requested resource was not found.' });
});


app.use((err, req, res, next) => {
  console.error(err.stack); // full details logged on the server

  res.status(err.status || 500).json({
    message: 'An unexpected error occurred. Please try again later.'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});