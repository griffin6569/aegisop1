import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import missionsRouter from './routes/missions';
import apiKeysRouter from './routes/apikeys';
import webhooksRouter from './routes/webhooks';
import streamRouter from './routes/stream';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use('/api/missions', missionsRouter);
app.use('/api/keys', apiKeysRouter);
app.use('/api/webhooks', webhooksRouter);
app.use('/api/stream', streamRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'aegisops-api' });
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
