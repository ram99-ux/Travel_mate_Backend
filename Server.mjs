import express from 'express';
import router from './routes/Ai_res.mjs'
import openrouter from './routes/openRouter.mjs'
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

app.use(openrouter);

app.listen(4000, () => {
  console.log('Server is running on http://localhost:4000');
});

