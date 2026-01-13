import cors from 'cors';

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // List of allowed origins
    const allowedOrigins = [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      process.env.FRONTEND_URL
    ].filter(Boolean);
    
    // Allow ngrok origins
    if (origin.includes('.ngrok-free.dev') || 
        origin.includes('.ngrok.io') || 
        origin.includes('.ngrok.app')) {
      return callback(null, true);
    }
    
    // Check if origin is in allowed list
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all for now (can be restricted later)
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
};

export default cors(corsOptions);
