const jwt = require('jsonwebtoken');


// checks for a valid JWT in the request headers.
const protect = (req, res, next) => {
  try {
   
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided. Access denied.' });
    }

    
    const token = authHeader.split(' ')[1];

    // Verify the token is valid and not expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

 
    req.user = decoded;

   
    next();

  } catch (error) {
    
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

module.exports = { protect };