const express = require('express');
const walletRoutes = require('./routes/walletRoutes');

const app = express();

app.use(express.json());

// Routes
app.use('/wallets', walletRoutes);

// 🔥 Global Error Handler (must be after routes)
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(400).json({
    error: err.message || 'Something went wrong'
  });
});

// Start server
app.listen(3000, () => {
  console.log('Server running on port 3000');
});
