
import './config/env.js';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import corsOptions from './config/cors.js';
import connectDB from './config/db.js';
import requireDB from './middleware/requireDB.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productsRoutes.js';
import cartRoutes from './routes/cart.js';
import addressRoutes from './routes/address.js';
import orderRoutes from './routes/orders.js';
import recommendationRoutes from './routes/recommendations.js';

const app = express();

app.use(cors(corsOptions));
app.use(express.json());

app.get('/', (req, res) => {
    res.send('API is running...');
});

// Tries to connect first, so "db" is meaningful on a cold start (1 = connected).
app.get('/api/health', async (req, res) => {
    try {
        await connectDB();
    } catch (error) {
        console.error('Health check: MongoDB connection failed:', error.message);
    }

    res.json({ ok: true, db: mongoose.connection.readyState });
});

app.use('/api', requireDB);

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/address', addressRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/recommendations', recommendationRoutes);

// Vercel imports the app and handles requests itself.
if (!process.env.VERCEL) {
    app.listen(5001, () => {
        console.log('Server is running on port 5001');
    });

    connectDB().catch((error) => {
        console.error('MongoDB connection failed:', error.message);
    });
}

export default app;
