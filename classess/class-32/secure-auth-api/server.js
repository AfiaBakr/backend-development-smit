// Env file se secret values load karo.
require('dotenv').config();
// Express framework import karo.
const express = require('express');
// Password hash aur compare karne ki library import karo.
const bcrypt = require('bcrypt');
// JWT banane aur verify karne ki library import karo.
const jwt = require('jsonwebtoken');
// HTTP security headers ki library import karo.
const helmet = require('helmet');
// Browser origin permissions ki library import karo.
const cors = require('cors');
// Request limit lagane wala function import karo.
const { rateLimit } = require('express-rate-limit');
// Input check aur validation errors ke functions import karo.
const { body, validationResult } = require('express-validator');
// Unique ID aur SHA-256 hash ke functions import karo.
const { randomUUID, createHash } = require('node:crypto');
// Express application ka object banao.
const app = express();
// Access token ki secret key env se lo.
const A = process.env.ACCESS_TOKEN_SECRET;
// Refresh token ki alag secret key env se lo.
const R = process.env.REFRESH_TOKEN_SECRET;
// Check karo dono keys maujood, lambi aur alag hain.
if (!A || !R || A.length < 32 || R.length < 32 || A === R)
  // Keys galat hon to server start na karo.
  throw new Error('Set two different secrets (32+ characters)');
// Har response par security headers lagao.
app.use(helmet());
// Browser mein sirf specified origin ko response read karne do.
app.use(cors({ origin: 'http://localhost:3000' }));
// JSON body parse karo; size limit 10 KB rakho.
app.use(express.json({ limit: '10kb' }));
// Users ko temporary array mein rakho.
const users = [];
// Refresh sessions ke liye temporary Map banao.
const sessions = new Map();
// Token ka SHA-256 hash hexadecimal form mein banao.
const hash = token => createHash('sha256').update(token).digest('hex');
// Login limiter ka time window 15 minutes rakho.
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000,
  // 5 requests allow karo; standard headers enable karo.
  limit: 5, standardHeaders: true, legacyHeaders: false,
  // Limit cross hone par yeh message return karo.
  message: { message: 'Too many login attempts' } });
// Email string check karo; fail ho to ruk jao; spaces hatao.
const emailRule = () => body('email').isString().bail().trim()
  // Email format check karo aur lowercase mein badlo.
  .isEmail().bail().toLowerCase();
// Password string check karo; fail ho to aage na barho.
const passwordRule = () => body('password').isString().bail()
  // Minimum 8 characters aur maximum 72 bytes check karo.
  .isLength({ min: 8 }).custom(p => Buffer.byteLength(p) <= 72);
// Validation middleware define karo.
function validate(req, res, next) {
  // Request ke validation errors hasil karo.
  const errors = validationResult(req);
  // Errors hon to HTTP 400 return karo.
  if (!errors.isEmpty()) return res.status(400).json({
    // Sirf field aur message bhejo, submitted value nahi.
    errors: errors.array().map(e => ({ field: e.path, message: e.msg })) });
  // Errors na hon to next handler chalao.
  next();
// Validation function close karo.
}
// Home GET route se server ka ready message bhejo.
app.get('/', (req, res) => res.json({ message: 'Student API ready' }));
// Registration route mein name ki type aur spaces check karo.
app.post('/register', [body('name').isString().bail().trim()
  // Name 2–60 characters, email aur password validate karo.
  .isLength({ min: 2, max: 60 }), emailRule(), passwordRule()],
  // Validation ke baad async registration handler chalao.
  validate, async (req, res) => {
    // Request body se name, email aur password lo.
    const { name, email, password } = req.body;
    // bcrypt se password ka hash 12 rounds mein banao.
    const passwordHash = await bcrypt.hash(password, 12);
    // Check karo email pehle se registered hai ya nahi.
    if (users.some(u => u.email === email))
      // Duplicate email par HTTP 409 return karo.
      return res.status(409).json({ message: 'Email already exists' });
    // Unique ID aur hash save karo; role hamesha user rakho.
    users.push({ id: randomUUID(), name, email, passwordHash, role: 'user' });
    // Registration success par HTTP 201 return karo.
    res.status(201).json({ message: 'Registered successfully' });
// Registration route close karo.
});
// Token pair banane ka function define karo.
function issue(user) {
  // Har token pair ke liye unique session ID banao.
  const sessionId = randomUUID();
  // Access JWT mein user ID aur role rakho.
  const accessToken = jwt.sign({ userId: user.id, role: user.role,
    // Token type access, secret A aur expiry 15 minutes rakho.
    type: 'access' }, A, { algorithm: 'HS256', expiresIn: '15m' }); // ye fixed hy
  // Refresh JWT mein user ID aur session ID rakho.
  const refreshToken = jwt.sign({ userId: user.id, sessionId,
    // Refresh type, secret R aur expiry 7 din rakho.
    type: 'refresh' }, R, { algorithm: 'HS256', expiresIn: '7d' });
  // Session ID ke against refresh token ka hash save karo.
  sessions.set(sessionId, hash(refreshToken));
  // Dono tokens caller ko return karo.
  return { accessToken, refreshToken };
// Token function close karo.
}
// Login route par limiter aur input rules lagao.
app.post('/login', loginLimiter, [emailRule(), passwordRule()],
  // Validation ke baad async login handler chalao.
  validate, async (req, res) => {
    // Email se matching user array mein dhoondo.
    const user = users.find(u => u.email === req.body.email);
    // User na mile ya password hash match na kare to reject karo.
    if (!user || !await bcrypt.compare(req.body.password, user.passwordHash))
      // Wrong credentials par HTTP 401 bhejo.
      return res.status(401).json({ message: 'Invalid credentials' });
    // Sahi credentials par token pair JSON mein bhejo.
    res.json(issue(user));
// Login route close karo.
});
// Authentication middleware define karo.
function authenticate(req, res, next) {
  // Token verification ko try block mein rakho.
  try {
    // Authorization header se scheme aur token alag karo.
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    // Bearer scheme ya token missing ho to error do.
    if (scheme !== 'Bearer' || !token) throw new Error();
    // Access secret aur HS256 se JWT verify karo.
    const p = jwt.verify(token, A, { algorithms: ['HS256'] });
    // Access type ke ilawa doosra token reject karo.
    if (p.type !== 'access') throw new Error();
    // Token user ID se current user dhoond kar request mein rakho.
    req.user = users.find(u => u.id === p.userId);
    // User na mile to error do.
    if (!req.user) throw new Error();
    // Valid user ho to next middleware chalao.
    next();
  // Verification fail ho to HTTP 401 bhejo.
  } catch { res.status(401).json({ message: 'Invalid or missing token' }); }
// Authentication function close karo.
}
// Admin role check karne ka middleware banao.
function adminOnly(req, res, next) {
  // Current user ka role admin hai ya nahi check karo.
  if (req.user.role !== 'admin')
    // Admin na ho to HTTP 403 return karo.
    return res.status(403).json({ message: 'Admin access required' });
  // Admin ho to next handler chalao.
  next();
// Role middleware close karo.
}
// Profile GET route par authentication lagao.
app.get('/profile', authenticate, (req, res) => {
  // User se sirf public profile fields nikalo.
  const { id, name, email, role } = req.user;
  // Password hash ke baghair profile bhejo.
  res.json({ id, name, email, role });
// Profile route close karo.
});
// Admin route par pehle authentication phir role check lagao.
app.get('/admin', authenticate, adminOnly, (req, res) => {
  // Admin ko total accounts ki tadaad bhejo.
  res.json({ totalUsers: users.length });
// Admin route close karo.
});
// Refresh token check karne ka function banao.
function readRefresh(token) {
  // Refresh secret R aur HS256 se token verify karo.
  const p = jwt.verify(token, R, { algorithms: ['HS256'] });
  // Token type aur saved session hash match karo.
  if (p.type !== 'refresh' || sessions.get(p.sessionId) !== hash(token))
    // Mismatch ho to invalid session error do.
    throw new Error('Invalid session');
  // Verified payload return karo.
  return p;
// Refresh verification function close karo.
}
// Naya token pair lene ke liye POST route banao.
app.post('/refresh', (req, res) => {
  // Refresh verification ko try block mein rakho.
  try {
    // Request body ka refresh token verify karo.
    const p = readRefresh(req.body.refreshToken);
    // Payload ki ID se user dhoondo.
    const user = users.find(u => u.id === p.userId);
    // User na mile to error do.
    if (!user) throw new Error();
    // Purana session delete karo taake token dobara use na ho.
    sessions.delete(p.sessionId); // Rotate: invalidate old token
    // Naya access aur refresh token issue karo.
    res.json(issue(user));
  // Invalid refresh token par HTTP 401 bhejo.
  } catch { res.status(401).json({ message: 'Invalid refresh token' }); }
// Refresh route close karo.
});
// Logout POST route banao.
app.post('/logout', (req, res) => {
  // Session verification ko try block mein rakho.
  try {
    // Submitted refresh token verify karo.
    const p = readRefresh(req.body.refreshToken);
    // Refresh session delete karke revoke karo.
    sessions.delete(p.sessionId);
    // Logout success message bhejo.
    res.json({ message: 'Logged out' });
  // Invalid token par HTTP 401 return karo.
  } catch { res.status(401).json({ message: 'Invalid refresh token' }); }
// Logout route close karo.
});
// Server startup ka async function define karo.
async function start() {
  // Unique ID ke saath local demo admin account banao.
  users.push({ id: randomUUID(), name: 'Demo Admin', role: 'admin',
    // Demo admin ki email set karo.
    email: 'admin@example.com',
    // Demo password ka bcrypt hash save karo.
    passwordHash: await bcrypt.hash('AdminDemo123!', 12) });
  // Server sirf local machine par port 5000 mein start karo.
  app.listen(5000, '127.0.0.1', () => console.log('API: http://localhost:5000'));
// Startup function close karo.
}
// Startup chalao; failure console mein report karo.
start().catch(console.error);
