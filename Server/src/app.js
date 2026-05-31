const express = require('express');
const cors = require('cors');

const routes = require('./routes');
const { errorHandler } = require('./middleware/error.middleware');

const app = express();
const corsOrigin = String(process.env.CORS_ORIGIN || '').trim();
const allowedOrigins = corsOrigin
  ? corsOrigin.split(',').map((origin) => origin.trim()).filter(Boolean)
  : true;

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: process.env.JSON_BODY_LIMIT || '12mb' }));
app.use(routes);
app.use(errorHandler);

module.exports = app;
