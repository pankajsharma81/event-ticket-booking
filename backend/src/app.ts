import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes/routes';
import { errorMiddleware } from './middleware/errorMiddleware';
import { AppError } from './core/errors/AppError';
import { HTTP_STATUS, RESPONSE_MESSAGES } from './shared/constants';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/api', routes);

app.use((_req, _res, next) => {
    next(new AppError(RESPONSE_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND));
});

app.use(errorMiddleware);

export default app;