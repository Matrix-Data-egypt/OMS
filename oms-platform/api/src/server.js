import 'express-async-errors';
import 'dotenv/config';
import express from 'express';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import helmet from 'helmet';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const app = express();
const localUploadsDir = path.join(process.cwd(), 'uploads');
const db = new PrismaClient();
const port = Number(process.env.PORT || 5000);
const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters');
const origins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174').split(',').map(x => x.trim());
app.use(helmet());
app.use(cors({ origin(origin, callback) {
  if (!origin || origins.includes('*') || origins.includes(origin)) return callback(null, true);
  return callback(new Error('Origin not allowed by CORS'));
}, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(localUploadsDir, { fallthrough: true, maxAge: '7d' }));

function requireAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) return res.status(401).json({ message: 'Authentication required' });
    req.admin = jwt.verify(token, secret);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
}

const allowedMimeTypes = new Set(['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter(_req, file, callback) {
    if (allowedMimeTypes.has(file.mimetype)) return callback(null, true);
    return callback(new Error('Unsupported media type'));
  }
});
const storage = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY).storage
  : null;

const router = express.Router();
router.get('/health', (_req, res) => res.json({ ok: true, service: 'OMS API', version: 'v1' }));

router.post('/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false }), async (req, res) => {
  const parsed = z.object({ email: z.string().email(), password: z.string().min(1) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Valid email and password are required' });
  const user = await db.adminUser.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !await bcrypt.compare(parsed.data.password, user.passwordHash)) return res.status(401).json({ message: 'Incorrect email or password' });
  return res.json({ token: jwt.sign({ sub: user.id, email: user.email }, secret, { expiresIn: '8h' }), user: { name: user.name, email: user.email } });
});

router.get('/content/:key', async (req, res) => {
  const item = await db.siteContent.findUnique({ where: { key: req.params.key } });
  return res.json({ data: item?.data ?? null });
});
router.put('/content/:key', requireAdmin, async (req, res) => {
  const parsed = z.object({ data: z.unknown() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid payload' });
  const item = await db.siteContent.upsert({
    where: { key: req.params.key },
    create: { key: req.params.key, data: parsed.data.data },
    update: { data: parsed.data.data }
  });
  return res.json({ data: item.data, updatedAt: item.updatedAt });
});

router.post('/projects', async (req, res) => {
  const parsed = z.object({
    name: z.string().min(2).max(120), email: z.string().email(),
    company: z.string().max(160).optional(), service: z.string().max(120).optional(),
    message: z.string().min(10).max(5000)
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Please complete all required fields' });
  const item = await db.projectRequest.create({ data: parsed.data });
  return res.status(201).json({ ok: true, id: item.id });
});
router.get('/projects', requireAdmin, async (_req, res) => {
  const items = await db.projectRequest.findMany({ orderBy: { createdAt: 'desc' } });
  return res.json({ data: items });
});
router.patch('/projects/:id/status', requireAdmin, async (req, res) => {
  const parsed = z.object({ status: z.enum(['NEW','IN_PROGRESS','COMPLETED','ARCHIVED']) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid status' });
  const item = await db.projectRequest.update({ where: { id: req.params.id }, data: { status: parsed.data.status } });
  return res.json({ data: item });
});

router.post('/media/upload', requireAdmin, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Choose a file' });
  if (storage) {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'oms-media';
    const safeName = req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '-');
    const objectPath = Date.now() + '-' + safeName;
    const { error } = await storage.from(bucket).upload(objectPath, req.file.buffer, { contentType: req.file.mimetype, upsert: false });
    if (error) return res.status(500).json({ message: error.message });
    const { data } = storage.from(bucket).getPublicUrl(objectPath);
    return res.status(201).json({ url: data.publicUrl, name: req.file.originalname, mimeType: req.file.mimetype, size: req.file.size, storage: 'supabase' });
  }
  await mkdir(localUploadsDir, { recursive: true });
  const extension = path.extname(req.file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '');
  const filename = randomUUID() + extension;
  await writeFile(path.join(localUploadsDir, filename), req.file.buffer);
  return res.status(201).json({ url: 'http://localhost:' + port + '/uploads/' + filename, name: req.file.originalname, mimeType: req.file.mimetype, size: req.file.size, storage: 'local' });
});

app.use('/api/v1', router);
app.use((error, _req, res, _next) => {
  console.error(error);
  return res.status(400).json({ message: error.message || 'Request failed' });
});
app.listen(port, () => console.log('OMS API listening on ' + port));
