import 'dotenv/config';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import express from 'express';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStreamsRouter } from './streams.js';
import { createProxyRouter } from './proxy.js';
import { createSourceStore } from './source-store.js';

const app = express();
const port = Number(process.env.PORT || 8787);
const secret = process.env.JWT_SECRET || 'development-only-secret-change-before-production';
const origin = process.env.CLIENT_ORIGIN?.split(',').map(value => value.trim()) || true;
const root = dirname(fileURLToPath(import.meta.url));
const storePath = join(root, 'data', 'store.json');
const library = [
  { id: 'bbb', title: 'Big Buck Bunny', kind: 'movie', year: 2008, rating: 8.2, runtime: '9m 56s', genres: ['Animation', 'Comedy'], description: 'A rabbit takes on three mischievous squirrels in this Blender Foundation open movie.', image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=900&q=80', streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', rights: 'Public sample' },
  { id: 'elephants-dream', title: 'Elephants Dream', kind: 'movie', year: 2006, rating: 7.7, runtime: '10m 53s', genres: ['Animation', 'Sci-Fi'], description: 'Two characters travel through a surreal machine world in the first Blender Open Movie.', image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=900&q=80', streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', rights: 'Public sample' },
  { id: 'sintel', title: 'Sintel', kind: 'movie', year: 2010, rating: 8.1, runtime: '14m 48s', genres: ['Animation', 'Fantasy'], description: 'A young woman searches for the dragon companion she lost.', image: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&w=900&q=80', streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', rights: 'Public sample' },
  { id: 'tears-of-steel', title: 'Tears of Steel', kind: 'movie', year: 2012, rating: 7.9, runtime: '12m 14s', genres: ['Sci-Fi', 'Open Movie'], description: 'A sci-fi short from the Blender Institute.', image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80', streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', rights: 'Public sample' }
];
function load() { if (!existsSync(storePath)) { mkdirSync(dirname(storePath), { recursive: true }); const email = (process.env.ADMIN_EMAIL || 'owner@example.com').toLowerCase(); const password = process.env.ADMIN_PASSWORD || 'change-this-before-production'; const initial = { users: [{ id: 'admin-1', email, name: 'YStream Owner', role: 'admin', passwordHash: bcrypt.hashSync(password, 12) }], media: library, watchlists: {}, progress: {}, rooms: {} }; writeFileSync(storePath, JSON.stringify(initial, null, 2)); return initial; } return JSON.parse(readFileSync(storePath, 'utf8')); }
let store = load(); const save = () => writeFileSync(storePath, JSON.stringify(store, null, 2)); const publicUser = user => ({ id: user.id, email: user.email, name: user.name, role: user.role }); const tokenFor = user => jwt.sign({ sub: user.id, role: user.role }, secret, { expiresIn: '7d' });
const auth = (req, res, next) => { try { const token = req.headers.authorization?.replace(/^Bearer\s+/i, ''); if (!token) throw new Error(); req.user = jwt.verify(token, secret); next(); } catch { res.status(401).json({ error: 'Sign in required.' }); } };
const adminOnly = (req, res, next) => req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Administrator access required.' });
app.use(cors({ origin })); app.use(express.json({ limit: '1mb' }));
const sourceStore = createSourceStore({ getStore: () => store, save });
app.use(createStreamsRouter({ getStore: () => store, sourceStore, auth, adminOnly }));
app.use(createProxyRouter({ getStore: () => store, sourceStore }));
app.get('/health', (_, res) => res.json({ ok: true, media: store.media.length }));
app.post('/auth/login', (req, res) => { const user = store.users.find(value => value.email === String(req.body.email || '').toLowerCase()); if (!user || !bcrypt.compareSync(String(req.body.password || ''), user.passwordHash)) return res.status(401).json({ error: 'Incorrect email or password.' }); res.json({ token: tokenFor(user), user: publicUser(user) }); });
app.get('/auth/me', auth, (req, res) => { const user = store.users.find(value => value.id === req.user.sub); user ? res.json({ user: publicUser(user) }) : res.status(401).json({ error: 'User no longer exists.' }); });
app.get('/media', (req, res) => { const query = String(req.query.q || '').toLowerCase(); const kind = String(req.query.kind || ''); res.json({ media: store.media.filter(item => (!query || `${item.title} ${item.description} ${item.genres.join(' ')}`.toLowerCase().includes(query)) && (!kind || item.kind === kind)) }); });
app.get('/media/:id/playback', auth, (req, res) => { const item = store.media.find(value => value.id === req.params.id); item ? res.json({ source: { label: item.rights, url: item.streamUrl }, subtitles: [], audio: ['Original'] }) : res.status(404).json({ error: 'Title not found.' }); });
app.get('/me/watchlist', auth, (req, res) => res.json({ ids: store.watchlists[req.user.sub] || [] }));
app.put('/me/watchlist', auth, (req, res) => { const ids = Array.isArray(req.body.ids) ? req.body.ids.filter(id => store.media.some(item => item.id === id)) : []; store.watchlists[req.user.sub] = ids; save(); res.json({ ids }); });
app.get('/me/progress', auth, (req, res) => res.json({ items: store.progress[req.user.sub] || {} }));
app.put('/me/progress/:mediaId', auth, (req, res) => { if (!store.media.some(item => item.id === req.params.mediaId)) return res.status(404).json({ error: 'Title not found.' }); store.progress[req.user.sub] ??= {}; store.progress[req.user.sub][req.params.mediaId] = { seconds: Math.max(0, Number(req.body.seconds || 0)), updatedAt: new Date().toISOString() }; save(); res.status(204).end(); });
app.post('/rooms', auth, (req, res) => { const id = randomUUID().slice(0, 8); store.rooms[id] = { id, mediaId: req.body.mediaId, ownerId: req.user.sub, createdAt: new Date().toISOString() }; save(); res.status(201).json({ room: store.rooms[id] }); });
app.get('/admin/overview', auth, adminOnly, (_, res) => res.json({ users: store.users.length, titles: store.media.length, rooms: Object.keys(store.rooms).length, generatedAt: new Date().toISOString() }));
app.post('/admin/media', auth, adminOnly, (req, res) => { const item = req.body; if (!item.id || !item.title || !item.streamUrl?.startsWith('https://')) return res.status(400).json({ error: 'A title, id, and authorized HTTPS stream URL are required.' }); store.media.push(item); save(); res.status(201).json({ media: item }); });
app.use((_, res) => res.status(404).json({ error: 'Route not found.' })); app.listen(port, () => console.log(`YStream API listening on ${port}`));
