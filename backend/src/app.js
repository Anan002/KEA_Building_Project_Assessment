// import express from 'express';
// import cors from 'cors';
// import projectRoutes from './routes/projectRoutes.js';
// import expenseRoutes from './routes/expenseRoutes.js';
// import { errorHandler } from './middleware/errorMiddleware.js';

// const app = express();

// app.use(cors());
// app.use(express.json());

// app.use('/api/projects', projectRoutes);
// app.use('/api/expenses', expenseRoutes);

// app.use(errorHandler);

// export default app;

import express from 'express';
import cors from 'cors';
import projectRoutes from './routes/projectRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import { errorHandler } from './middleware/errorMiddleware.js';


const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use('/api/projects', projectRoutes);
app.use('/api/expenses', expenseRoutes);
app.use(errorHandler);

// Minimal test route
app.get('/', (req, res) => {
  res.send('✅ Server is running');
});

// Simple error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error' });
});

export default app;
