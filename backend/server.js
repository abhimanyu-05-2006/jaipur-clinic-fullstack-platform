const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const recordRoutes = require('./routes/recordRoutes');
const { verifyToken, authorizeRoles } = require('./middleware/auth');

if (!process.env.MONGO_URI && process.env.MONGODB_URI) {
  process.env.MONGO_URI = process.env.MONGODB_URI;
}

const requiredEnv = ['MONGO_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];
const missingEnv = requiredEnv.filter((k) => !process.env[k] || !process.env[k].trim());
if (missingEnv.length > 0) {
  console.error(`Missing required environment variables: ${missingEnv.join(', ')}`);
  process.exit(1);
}

const mongoUri = process.env.MONGO_URI.trim();
const hasMongoPlaceholder =
  /<[^>]+>/.test(mongoUri) ||
  /USERNAME|PASSWORD|REAL-CLUSTER|REAL_USERNAME|REAL_PASSWORD/i.test(mongoUri);
if (hasMongoPlaceholder) {
  console.error(
    'Invalid MONGO_URI: Render contains a placeholder value. Set MONGO_URI to the real mongodb+srv connection string from MongoDB Atlas.'
  );
  process.exit(1);
}

if (!/^mongodb(?:\+srv)?:\/\//.test(mongoUri)) {
  console.error('Invalid MONGO_URI: value must start with mongodb:// or mongodb+srv://');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

app.disable('x-powered-by');
app.use(helmet());
const corsOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors(corsOrigins.length ? { origin: corsOrigins } : {}));
app.use(express.json({ limit: '100kb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again later.' },
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/records', recordRoutes);

app.get('/api/health', (req, res) => {
  const mongoReady = mongoose.connection.readyState === 1;
  res.status(mongoReady ? 200 : 503).json({
    status: mongoReady ? 'OK' : 'DEGRADED',
    message: mongoReady
      ? 'Jaipur Clinic API Running'
      : 'API running but MongoDB is not connected',
  });
});

app.get('/api/admin/check', verifyToken, authorizeRoles('admin'), (req, res) => {
  res.json({ message: 'Welcome Admin! RBAC verified.', user: req.user });
});

app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.message);
  res.status(500).json({ message: 'Internal server error' });
});

async function startServer() {
  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 15000,
    });
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    console.error(
      'Verify MONGO_URI in Render, MongoDB Atlas username/password, and Network Access (0.0.0.0/0).'
    );
    process.exit(1);
  }
}

startServer();
