import express from 'express';
import healthRoute from './routes/health.route.js';
import { errorHandler, notFound } from './middlewares/error.js';

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Các router /api/*
app.use('/api', healthRoute);

app.use(notFound);
app.use(errorHandler);

export default app;
