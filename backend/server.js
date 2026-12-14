import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { User, Card } from './models.js';

const { PORT = 5001, MONGO_URI, JWT_SECRET, CLIENT_URL } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env');

const app = express();
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: '1mb' }));

const fail = (res, status, message) => res.status(status).json({ message });
const session = (user) => ({
  token: jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' }),
  user: { name: user.name, email: user.email },
});
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 });

app.post('/api/auth/register', limiter, async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || String(password).length < 8)
    return fail(res, 400, 'Enter a name, a valid email and a password of 8+ characters');
  if (await User.exists({ email: String(email).toLowerCase() }))
    return fail(res, 409, 'That email is already registered. Log in instead');
  const user = await User.create({ name, email, password: await bcrypt.hash(String(password), 12) });
  res.status(201).json(session(user));
});

app.post('/api/auth/login', limiter, async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = await User.findOne({ email: String(email).toLowerCase() });
  if (!user || !(await bcrypt.compare(String(password), user.password)))
    return fail(res, 401, 'Email or password is incorrect');
  res.json(session(user));
});

const auth = (req, res, next) => {
  try {
    req.userId = jwt.verify(req.headers.authorization?.split(' ')[1], JWT_SECRET).id;
    next();
  } catch {
    fail(res, 401, 'Please log in again');
  }
};

const FIELDS = ['name', 'title', 'bio', 'location', 'email', 'website', 'github', 'linkedin', 'skills', 'avatar', 'theme'];
const pick = (body = {}) => Object.fromEntries(FIELDS.filter((f) => f in body).map((f) => [f, body[f]]));

app.get('/api/cards', auth, async (req, res) => {
  res.json(await Card.find({ owner: req.userId }).sort('-updatedAt'));
});
app.post('/api/cards', auth, async (req, res) => {
  const slug = crypto.randomBytes(5).toString('hex');
  res.status(201).json(await Card.create({ ...pick(req.body), owner: req.userId, slug }));
});
app.put('/api/cards/:id', auth, async (req, res) => {
  const card = await Card.findOneAndUpdate(
    { _id: req.params.id, owner: req.userId }, pick(req.body), { new: true, runValidators: true });
  card ? res.json(card) : fail(res, 404, 'Card not found');
});
app.delete('/api/cards/:id', auth, async (req, res) => {
  const card = await Card.findOneAndDelete({ _id: req.params.id, owner: req.userId });
  card ? res.sendStatus(204) : fail(res, 404, 'Card not found');
});
app.get('/api/public/:slug', async (req, res) => {
  const card = await Card.findOneAndUpdate(
    { slug: req.params.slug }, { $inc: { views: 1 } }, { new: true }).select('-owner');
  card ? res.json(card) : fail(res, 404, 'Card not found');
});

app.use((err, req, res, next) => {
  console.error(err);
  const bad = ['ValidationError', 'CastError'].includes(err.name);
  fail(res, bad ? 400 : err.status || 500, bad ? 'Check the fields and try again' : 'Something went wrong on the server');
});

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
