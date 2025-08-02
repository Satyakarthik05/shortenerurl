const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Enable CORS for all origins
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

app.use(require('./middleware/logger'));
app.use('/', require('./routes/authRoutes'));
app.use('/', require('./routes/UrlRoutes'));

mongoose.connect("mongodb://localhost:27017/urlshortener")
  .then(() => app.listen(8080, () => console.log('Server on 8080')))
  .catch(err => console.error(err));
