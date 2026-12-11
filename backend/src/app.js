import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { UPLOAD_DIR } from './middleware/upload.js';
import authRoutes from './modules/auth/auth.routes.js';
import stationsRoutes from './modules/stations/stations.routes.js';
import appointmentsRoutes from './modules/appointments/appointments.routes.js';
import issuesRoutes from './modules/issues/issues.routes.js';
import birthCertificatesRoutes from './modules/birthCertificates/birthCertificates.routes.js';
import adminRoutes from './modules/admin/admin.routes.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.clientUrl }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/stations', stationsRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/birth-certificates', birthCertificatesRoutes);
app.use('/api/issues', issuesRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
