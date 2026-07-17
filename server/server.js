require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const { initSocket } = require('./config/socketInstance');
const { initializeSocketHandlers } = require('./socket');

const authRoutes = require('./routes/auth');
const repositoryRoutes = require('./routes/repositories');
const pullRequestRoutes = require('./routes/pullRequests');
const commentRoutes = require('./routes/comments');
const reviewRoutes = require('./routes/reviews');
const analyticsRoutes = require('./routes/analytics');

connectDB();

const app = express();
const httpServer = http.createServer(app);

const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/repositories', repositoryRoutes);
app.use('/api', pullRequestRoutes);
app.use('/api', commentRoutes);
app.use('/api', reviewRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use(errorHandler);

const io = initSocket(httpServer, corsOptions);
initializeSocketHandlers(io);

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));
