'use strict';
// APEX — The Best of Today. The Power of Tomorrow.
// npm install express sqlite3 bcrypt express-session helmet express-rate-limit connect-sqlite3
// Env: SESSION_SECRET (required), ADMIN_EMAIL + ADMIN_PASSWORD (first admin), PORT, DB_FILE, NODE_ENV, SITE_URL, TRUST_PROXY=1
const express = require('express'), session = require('express-session'), helmet = require('helmet'), rateLimit = require('express-rate-limit'), crypto = require('crypto');
let bcrypt; try { bcrypt = require('bcrypt'); } catch (e) { bcrypt = require('bcryptjs'); }
const TURSO = process.env.TURSO_DATABASE_URL, VERCEL = !!process.env.VERCEL;

let CONFIG_ERR = '';
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 16) { CONFIG_ERR = 'Set the SESSION_SECRET environment variable (16+ characters).'; if (!VERCEL) { console.error(CONFIG_ERR); process.exit(1); } }
const PORT = process.env.PORT || 3000, DBF = process.env.DB_FILE || (VERCEL ? '/tmp/apex.db' : './apex.db'), SITE = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '');
let run, all, get, beginTx;
const deadDb = () => { run = all = get = beginTx = async () => { throw new Error(CONFIG_ERR); }; };
try {
if (TURSO) { // libSQL / Turso: persistent, works on Vercel
  const { createClient } = require('@libsql/client');
  const cl = createClient({ url: TURSO, authToken: process.env.TURSO_AUTH_TOKEN });
  const rows = r => r.rows.map(row => Object.fromEntries(r.columns.map((c, i) => [c, row[i]])));
  run = async (s, p = []) => { const r = await cl.execute({ sql: s, args: p }); return { lastID: Number(r.lastInsertRowid), changes: r.rowsAffected }; };
  all = async (s, p = []) => rows(await cl.execute({ sql: s, args: p }));
  get = async (s, p = []) => (await all(s, p))[0];
  beginTx = async () => { const t = await cl.transaction('write'); return { run: async (s, p = []) => { const r = await t.execute({ sql: s, args: p }); return { lastID: Number(r.lastInsertRowid) }; }, commit: () => t.commit(), rollback: () => t.rollback() }; };
} else {
  let db; try { db = new (require('sqlite3').Database)(DBF); } catch (e) { CONFIG_ERR ||= 'SQLite is unavailable here. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN (' + e.message + ')'; }
  if (!db) throw new Error(CONFIG_ERR);
  run = (s, p = []) => new Promise((ok, no) => db.run(s, p, function (e) { e ? no(e) : ok(this); }));
  all = (s, p = []) => new Promise((ok, no) => db.all(s, p, (e, r) => e ? no(e) : ok(r)));
  get = (s, p = []) => new Promise((ok, no) => db.get(s, p, (e, r) => e ? no(e) : ok(r)));
  beginTx = async () => { await run('BEGIN'); return { run, commit: () => run('COMMIT'), rollback: () => run('ROLLBACK') }; };
}
} catch (e) { CONFIG_ERR ||= 'Database setup failed: ' + e.message; console.error(CONFIG_ERR); deadDb(); }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '₹' + Number(n).toFixed(2);
const PAY = ['Awaiting Payment', 'Payment Under Review', 'Payment Confirmed', 'Payment Rejected', 'Refunded'];
const ORD = ['Pending', 'Processing', 'Provisioning', 'Active', 'Suspended', 'Expired', 'Cancelled'];
const CYCLES = { monthly: 1, quarterly: 3, annual: 12 };
let lock = Promise.resolve();
const exclusive = f => { const r = lock.then(f); lock = r.catch(() => {}); return r; };

async function init() {
  await run('PRAGMA foreign_keys=ON');
  const T = [
    `CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,pass TEXT NOT NULL,discord TEXT DEFAULT '',is_admin INTEGER DEFAULT 0,created TEXT DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS categories(id INTEGER PRIMARY KEY,slug TEXT NOT NULL UNIQUE,name TEXT NOT NULL,description TEXT DEFAULT '')`,
    `CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY,category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,name TEXT NOT NULL,price_inr REAL NOT NULL CHECK(price_inr>=0),discount_pct REAL DEFAULT 0 CHECK(discount_pct>=0 AND discount_pct<=100),setup_fee REAL DEFAULT 0,cpu TEXT DEFAULT '',ram TEXT DEFAULT '',storage TEXT DEFAULT '',network TEXT DEFAULT '',stock INTEGER DEFAULT 0,featured INTEGER DEFAULT 0,active INTEGER DEFAULT 1)`,
    `CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY,order_id TEXT NOT NULL UNIQUE,user_id INTEGER NOT NULL REFERENCES users(id),name TEXT,email TEXT,discord TEXT,cycle TEXT,coupon TEXT,total REAL NOT NULL,payment_status TEXT DEFAULT 'Awaiting Payment',status TEXT DEFAULT 'Pending',created TEXT DEFAULT CURRENT_TIMESTAMP,paid_at TEXT)`,
    `CREATE TABLE IF NOT EXISTS order_items(id INTEGER PRIMARY KEY,order_id INTEGER NOT NULL REFERENCES orders(id),product_id INTEGER,name TEXT,price REAL,setup_fee REAL,qty INTEGER)`,
    `CREATE TABLE IF NOT EXISTS coupons(code TEXT PRIMARY KEY,pct REAL NOT NULL CHECK(pct>0 AND pct<=100),active INTEGER DEFAULT 1)`,
    `CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT)`,
    `CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,admin TEXT,action TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS sessions(sid TEXT PRIMARY KEY,data TEXT,expires INTEGER)`,
    `CREATE INDEX IF NOT EXISTS ix_o_user ON orders(user_id)`, `CREATE INDEX IF NOT EXISTS ix_p_cat ON products(category_id)`];
  for (const t of T) await run(t);
  await run(`CREATE TABLE IF NOT EXISTS content(id INTEGER PRIMARY KEY,kind TEXT NOT NULL,title TEXT,body TEXT,extra TEXT)`);
  await run(`CREATE TABLE IF NOT EXISTS invoices(id INTEGER PRIMARY KEY,number TEXT UNIQUE NOT NULL,user_id INTEGER NOT NULL REFERENCES users(id),amount REAL NOT NULL CHECK(amount>=0),description TEXT,status TEXT DEFAULT 'Unpaid',created TEXT DEFAULT CURRENT_TIMESTAMP)`);
  await run(`CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,type TEXT,name TEXT,email TEXT,body TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP)`);
  for (const c of ['products.price_usd REAL', 'products.processor TEXT', 'products.storage_type TEXT', 'products.bandwidth TEXT', 'products.ipv4 TEXT', 'products.ddos TEXT', 'products.backup TEXT', 'products.location TEXT', 'products.panel TEXT', 'products.badge TEXT', 'categories.icon TEXT', 'products.description TEXT', 'products.extras TEXT', 'categories.tagline TEXT', 'categories.bullets TEXT', 'categories.banner TEXT', 'orders.expires TEXT', 'orders.panel_url TEXT', 'users.disabled INTEGER DEFAULT 0']) { const [t, d] = c.split('.'); try { await run(`ALTER TABLE ${t} ADD COLUMN ${d}`); } catch (e) { } }
  if (VERCEL && !TURSO) console.warn('APEX: using temporary /tmp storage. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN for persistent data.');
  await run('DELETE FROM sessions WHERE expires<?', [Date.now()]);
  const defs = { discord: 'https://discord.gg/r9tXGwDaNf', announcement: 'Welcome to APEX.', hero_title: 'Unmatched Performance. Unlimited Possibilities.', hero_text: 'Experience premium hosting engineered for speed, reliability, and exceptional performance. From gaming communities to enterprise infrastructure, APEX empowers your next big idea.', about: 'At APEX, we believe premium hosting should be powerful, accessible, and dependable. Our mission is to deliver infrastructure that empowers gamers, developers, creators, and businesses to achieve more without compromise.', disc_quarterly: '0', disc_annual: '0', terms: 'DRAFT — pending owner approval.', privacy: 'DRAFT — pending owner approval.', refund: 'DRAFT — pending owner approval.', aup: 'DRAFT — pending owner approval.' };
  for (const [k, v] of Object.entries(defs)) await run('INSERT OR IGNORE INTO settings(k,v) VALUES(?,?)', [k, v]);
  const cats = ['Minecraft Hosting', 'Game Server Hosting', 'VPS Hosting', 'VDS Hosting', 'RDP Hosting', 'Discord Bot Hosting', 'Website Hosting', 'Dedicated Servers', 'Custom Hosting Solutions'];
  for (const c of cats) await run('INSERT OR IGNORE INTO categories(slug,name,description) VALUES(?,?,?)', [slug(c), c, 'Premium ' + c.toLowerCase() + ' by APEX.']);
  const mc = await get("SELECT id FROM categories WHERE slug='minecraft-hosting'");
  if (mc && !(await get("SELECT id FROM audit WHERE action='seed minecraft plans'")) && !(await get('SELECT id FROM products WHERE category_id=?', [mc.id]))) {
    await run('UPDATE categories SET description=?,tagline=?,bullets=?,banner=?,icon=? WHERE id=?', ['Powered by high-frequency Intel Core i7 processors, NVMe SSD storage and DDoS protection for smooth, lag-free TPS.', 'SMPs, modpacks, survival & networks', 'Instant setup after payment verification\nJava & Bedrock: Paper, Purpur, Spigot, Forge, Fabric, Velocity\n24/7 DDoS mitigation & full SFTP access\nPayment via UPI / Bank Transfer', 'Payment: UPI / Bank Transfer. Under-18 users need parent/guardian authorization.', '⛏️', mc.id]);
    const P = [
      ['🪨 Iron Plan', 199, '100% Dedicated Core', '4 GB DDR4', '25 GB', 'Best for small friend groups, vanilla survival, or light plugins', '1 Backup Slot • 1 MySQL Database • Pterodactyl Panel', 0, '1 Backup Slot'],
      ['🪙 Gold Plan', 299, '150% Core', '6 GB DDR4', '40 GB', 'Best for SMPs with plugins (Paper/Purpur) & GeyserMC crossplay', '2 Backup Slots • 2 MySQL Databases • Free Subdomain', 1, '2 Backup Slots'],
      ['💎 Diamond Plan', 399, '200% Core', '8 GB DDR4', '60 GB', 'Best for medium communities, custom plugins, or light modpacks', '3 Backup Slots • 3 MySQL Databases • Free Subdomain', 0, '3 Backup Slots'],
      ['🔥 Netherite Plan', 599, '300% Core', '12 GB DDR4', '90 GB', 'Best for heavy SMPs, large modpacks (Forge/Fabric), or Bungee/Velocity networks', '5 Backup Slots • 5 MySQL Databases • Priority Support', 0, '5 Backup Slots'],
      ['👑 Custom 16GB+ Plans', 799, 'Custom', '16 GB+', 'Custom', 'Need 16 GB RAM or a custom network setup? Open a ticket for a custom quote.', '', 0, 'Custom']];
    for (const p of P) await run('INSERT INTO products(category_id,name,price_inr,cpu,ram,storage,storage_type,processor,ddos,backup,panel,description,extras,stock,featured,badge) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', [mc.id, p[0], p[1], p[2], p[3], p[4], 'NVMe SSD', 'Intel Core i7 (High-Frequency)', '24/7 DDoS mitigation', p[8], 'Pterodactyl Panel', p[5], p[6], 100, p[7], p[0].includes('Custom') ? 'Custom quote' : '']);
    await run("INSERT INTO audit(admin,action) VALUES('system','seed minecraft plans')");
  }
  if (!(await get('SELECT id FROM users WHERE is_admin=1')) && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD)
    await run('INSERT OR IGNORE INTO users(name,email,pass,is_admin) VALUES(?,?,?,1)', ['Admin', process.env.ADMIN_EMAIL.toLowerCase(), await bcrypt.hash(process.env.ADMIN_PASSWORD, 12)]);
}
const KINDS = ['testimonial', 'faq', 'team', 'location', 'infra', 'notification', 'stat', 'feature'];
const blocks = k => all('SELECT * FROM content WHERE kind=? ORDER BY id', [k]);
const cardsOf = (L, t) => L.length ? `<h2>${t}</h2><div class="grid">${L.map(x => `<div class="card"><h3>${esc(x.title)}</h3><p class="m">${esc(x.body)}</p>${x.extra ? `<small>${esc(x.extra)}</small>` : ''}</div>`).join('')}</div>` : '';
const NUM = ['price_inr', 'price_usd', 'discount_pct', 'setup_fee', 'stock'], TXT = ['name', 'processor', 'cpu', 'ram', 'storage', 'storage_type', 'network', 'bandwidth', 'ipv4', 'ddos', 'backup', 'location', 'panel', 'badge', 'description', 'extras'];
const pf = (q, cats, p = {}) => `<select name="category_id">${cats.map(c => `<option value="${c.id}"${c.id === p.category_id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select>${[...TXT.slice(0, 1), ...NUM, ...TXT.slice(1)].map(k => `<input name="${k}" placeholder="${k}" value="${esc(p[k] ?? '')}"${k === 'name' || k === 'price_inr' ? ' required' : ''}${NUM.includes(k) ? ' type="number" step="0.01" min="0"' : ''}>`).join('')}<label><input type="checkbox" name="featured" value="1" style="width:auto"${p.featured ? ' checked' : ''}> Featured</label>`;
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const S = async () => Object.fromEntries((await all('SELECT k,v FROM settings')).map(r => [r.k, r.v]));
const audit = (q, a) => run('INSERT INTO audit(admin,action) VALUES(?,?)', [q.session.email, a]);

const CSS = `:root{--bg:#080808;--bg2:#111;--g:#D4AF37;--g2:#FFD700;--m:#9a9a9a}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:radial-gradient(circle at 50% -10%,#2a2208,#080808 55%),var(--bg);color:#fff;font:16px/1.6 system-ui,sans-serif}a{color:var(--g);text-decoration:none}
body::before{content:"";position:fixed;inset:0;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:48px 48px;pointer-events:none;z-index:-1}
nav{display:flex;flex-wrap:wrap;gap:16px;align-items:center;padding:14px 5%;background:#080808cc;backdrop-filter:blur(10px);border-bottom:1px solid #D4AF3733;position:sticky;top:0;z-index:5}nav .sp{flex:1}.bar{background:linear-gradient(90deg,#D4AF37,#FFD700);color:#000;text-align:center;padding:6px;font-weight:600}
main{max-width:1150px;margin:auto;padding:32px 5%}h1,h2{background:linear-gradient(90deg,#fff,#FFD700);-webkit-background-clip:text;background-clip:text;color:transparent}.hero{padding:70px 0;text-align:center}.hero h1{font-size:clamp(2rem,6vw,4rem);margin:.2em 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px}.card{background:#ffffff08;border:1px solid #D4AF3744;border-radius:14px;padding:20px;backdrop-filter:blur(8px);transition:.25s}.card:hover{border-color:var(--g2);transform:translateY(-4px);box-shadow:0 8px 30px #D4AF3722}
.btn,button{display:inline-block;background:linear-gradient(135deg,#D4AF37,#FFD700);color:#000;border:0;border-radius:10px;padding:10px 20px;font-weight:700;cursor:pointer}.btn.o{background:none;border:1px solid var(--g);color:var(--g)}
input,select,textarea{width:100%;padding:10px;margin:4px 0 12px;background:#111;border:1px solid #333;border-radius:8px;color:#fff}table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid #222;text-align:left;font-size:14px}.m{color:var(--m)}.price{font-size:1.8rem;color:var(--g2)}
.fab{position:fixed;right:18px;bottom:18px;z-index:9;box-shadow:0 0 20px #D4AF3788}footer{text-align:center;padding:40px;color:var(--m);border-top:1px solid #222}.err{color:#ff6b6b}.ok{color:#6bff95}
::-webkit-scrollbar{width:10px}::-webkit-scrollbar-thumb{background:var(--g);border-radius:8px}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}details.mega{position:relative}details.mega summary{cursor:pointer;color:var(--g);list-style:none}.mm{position:absolute;top:36px;left:0;width:340px;background:#0e0e0ef2;border:1px solid #D4AF3744;border-radius:14px;padding:8px;backdrop-filter:blur(14px)}.mm a{display:block;padding:10px 12px;border-radius:10px}.mm a:hover{background:#D4AF3718}.mm small{display:block;color:var(--m)}.brand{display:flex;gap:8px;align-items:center;font-weight:800;font-size:1.25rem;letter-spacing:.08em;color:#fff}
.hero2{text-align:center;padding:90px 0 50px}.hero2 h1{font-size:clamp(2.2rem,7vw,4.6rem);line-height:1.05;margin:.3em 0;text-transform:uppercase;letter-spacing:.02em}.hero2>p{max-width:720px;margin:0 auto 24px;color:var(--m)}.pill{display:inline-block;border:1px solid #D4AF3766;color:var(--g2);padding:5px 16px;border-radius:99px;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;background:#D4AF3712}
.stats{display:flex;flex-wrap:wrap;justify-content:center;gap:16px;margin-top:40px}.stats div{min-width:150px;padding:16px 24px;border:1px solid #D4AF3744;border-radius:14px;background:#ffffff08}.stats b{display:block;font-size:2rem;color:var(--g2)}.stats span{color:var(--m);font-size:.85rem}
.eyebrow{color:var(--g);letter-spacing:.2em;text-transform:uppercase;font-size:.75rem;margin:60px 0 0}.sec p.lead{color:var(--m);max-width:640px}.plat ul{padding-left:18px;color:#ddd}.plat .from{color:var(--g2);font-weight:700}.mx{overflow-x:auto}.cta{text-align:center;margin:70px 0 10px;padding:50px 20px;border:1px solid #D4AF3755;border-radius:20px;background:radial-gradient(circle at 50% 0,#D4AF3722,transparent 70%)}
.fcols{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:30px;text-align:left;max-width:1150px;margin:0 auto 30px}.fcols a{display:block;color:var(--m);padding:2px 0}.fcols h4{color:var(--g);margin:0 0 8px}@media(max-width:760px){.fcols{grid-template-columns:1fr 1fr}.mm{position:static;width:auto}}
main{animation:fi .5s}@keyframes fi{from{opacity:0;transform:translateY(8px)}}.sk{background:linear-gradient(90deg,#1a1a1a,#2a2410,#1a1a1a);background-size:200%;animation:sh 1.2s infinite;border-radius:8px;min-height:20px}@keyframes sh{to{background-position:-200%}}#ld{position:fixed;inset:0;background:#080808;display:grid;place-items:center;z-index:99;transition:opacity .4s}#ld.h{opacity:0;pointer-events:none}#ld svg{width:72px;height:72px;animation:sh 1s infinite alternate}canvas#pt{position:fixed;inset:0;z-index:-1;pointer-events:none}@media print{nav,.fab,footer,.bar{display:none}body{background:#fff;color:#000}}`;
const LOGO = `<svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#D4AF37"/><stop offset="1" stop-color="#FFD700"/></linearGradient></defs><path d="M20 3 37 36H27L20 21 13 36H3Z" fill="url(#lg)"/></svg>`;

async function page(req, res, title, body, desc = 'APEX premium hosting. The Best of Today. The Power of Tomorrow.') {
  const s = await S(), cats = await all('SELECT slug,name,icon,tagline,description FROM categories ORDER BY id'), u = req.session.uid;
  res.send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} — APEX</title><meta name="description" content="${esc(desc)}"><meta property="og:title" content="${esc(title)} — APEX"><meta property="og:description" content="${esc(desc)}"><style nonce="${res.locals.nonce}">${CSS}</style></head><body><div id="ld">${LOGO}</div><canvas id="pt" aria-hidden="true"></canvas>
${s.announcement ? `<div class="bar">${esc(s.announcement)}</div>` : ''}<nav aria-label="Main"><a href="/" class="brand">${LOGO}APEX</a><a href="/">Home</a><details class="mega"><summary>Services</summary><div class="mm">${cats.map(c => `<a href="/hosting/${esc(c.slug)}"><b>${esc(c.icon || '')} ${esc(c.name)}</b><small>${esc(c.tagline || c.description)}</small></a>`).join('')}<a href="/categories"><b>All Categories</b></a></div></details><a href="/reviews">Reviews</a><a href="/team">Team</a><a href="/about">About</a><a href="/contact">Contact</a><span class="sp"></span><a href="/cart">Cart</a>
${u ? `<a href="/dashboard">Dashboard</a>${req.session.admin ? '<a href="/admin">Admin</a>' : ''}<form method="post" action="/logout" style="margin:0"><input type="hidden" name="_csrf" value="${req.session.csrf}"><button class="btn o">Logout</button></form>` : '<a href="/login">Login</a>'}<a class="btn" href="/#platforms">Order Now</a></nav>
<main>${body}</main><footer><div class="fcols"><div><a href="/" class="brand">${LOGO}APEX</a><p class="m">The Best of Today. The Power of Tomorrow.</p><a href="${esc(s.discord)}" target="_blank" rel="noopener">Join our Discord</a></div><div><h4>Hosting</h4>${cats.map(c => `<a href="/hosting/${esc(c.slug)}">${esc(c.name)}</a>`).join('')}</div><div><h4>Company</h4><a href="/reviews">Reviews</a><a href="/about">About</a><a href="/team">Team</a><a href="/faq">FAQ</a><a href="/contact">Contact</a></div><div><h4>Legal</h4><a href="/legal/terms">Terms of Service</a><a href="/legal/privacy">Privacy Policy</a><a href="/legal/refund">Refund Policy</a><a href="/legal/aup">Acceptable Use</a></div></div><p class="m">© APEX. All rights reserved.</p></footer>
<a class="btn fab" href="${esc(s.discord)}" target="_blank" rel="noopener">Discord Support</a>
<script nonce="${res.locals.nonce}">document.querySelectorAll('[data-confirm]').forEach(f=>f.addEventListener('submit',e=>{if(!confirm(f.dataset.confirm))e.preventDefault()}));const L=document.getElementById('ld');addEventListener('load',()=>L.classList.add('h'));setTimeout(()=>L.classList.add('h'),2500);const c=document.getElementById('pt'),x=c.getContext('2d');if(!matchMedia('(prefers-reduced-motion:reduce)').matches){let w,h,P=[];const rs=()=>{w=c.width=innerWidth;h=c.height=innerHeight};rs();addEventListener('resize',rs);for(let i=0;i<40;i++)P.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.6+.4,v:Math.random()*.3+.1});(function f(){x.clearRect(0,0,w,h);x.fillStyle='rgba(212,175,55,.5)';P.forEach(p=>{p.y-=p.v;if(p.y<0){p.y=h;p.x=Math.random()*w}x.beginPath();x.arc(p.x,p.y,p.r,0,6.3);x.fill()});requestAnimationFrame(f)})()}</script></body></html>`);
}
const form = (req, action, inner, extra = '') => `<form method="post" action="${action}" ${extra}><input type="hidden" name="_csrf" value="${req.session.csrf}">${inner}</form>`;
const plan = (req, p) => { const eff = p.price_inr * (1 - p.discount_pct / 100); return `<div class="card"><h3>${esc(p.name)}</h3>${p.description ? `<p class="m"><i>${esc(p.description)}</i></p>` : ''}<div class="price">${p.badge === 'Custom quote' ? '<small class="m">Starting at </small>' : ''}${money(eff)}<span class="m" style="font-size:.9rem">/mo</span></div>${p.discount_pct > 0 ? `<s class="m">${money(p.price_inr)}</s> ` : ''}${p.featured ? '<b style="color:var(--g2)">★ Popular</b>' : ''}<p class="m">${p.price_usd ? `<div class="m">≈ $${p.price_usd}/mo</div>` : ''}${p.badge ? `<b style="color:var(--g2)">${esc(p.badge)}</b><br>` : ''}${[p.processor && 'Processor: ' + p.processor, p.cpu && 'CPU: ' + p.cpu, p.ram && 'RAM: ' + p.ram, p.storage && 'Storage: ' + p.storage + (p.storage_type ? ' ' + p.storage_type : ''), p.network && 'Network: ' + p.network, p.bandwidth && 'Bandwidth: ' + p.bandwidth, p.ipv4 && 'IPv4: ' + p.ipv4, p.ddos && 'DDoS: ' + p.ddos, p.backup && 'Backups: ' + p.backup, p.location && 'Location: ' + p.location, p.panel && 'Panel: ' + p.panel, p.setup_fee > 0 && 'Setup fee: ' + money(p.setup_fee)].filter(Boolean).map(esc).join('<br>')}</p>${p.extras ? `<ul class="m">${p.extras.split(' • ').map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${p.badge === 'Custom quote' ? '<a class="btn" href="/contact">Request a quote</a>' : p.stock > 0 ? form(req, '/cart/add', `<input type="hidden" name="pid" value="${p.id}"><button>Add to cart</button>`) : '<b class="err">Out of stock</b>'}</div>`; };

const app = express();
if (process.env.TRUST_PROXY || VERCEL) app.set('trust proxy', 1);
app.use((q, r, n) => CONFIG_ERR ? r.status(503).type('html').send('<h1>APEX setup required</h1><p>' + esc(CONFIG_ERR) + '</p>') : n());
let ready = Promise.resolve();
app.use((q, r, n) => ready.then(() => n(), e => { ready = init(); ready.catch(() => {}); n(e); }));
app.disable('x-powered-by');
app.use((q, r, n) => { r.locals.nonce = crypto.randomBytes(16).toString('base64'); n(); });
app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'", (q, r) => `'nonce-${r.locals.nonce}'`], styleSrc: ["'self'", (q, r) => `'nonce-${r.locals.nonce}'`], imgSrc: ["'self'", 'data:'], formAction: ["'self'"], objectSrc: ["'none'"] } } }));
app.use(express.urlencoded({ extended: false, limit: '50kb' }));
function makeStore() {
  if (!VERCEL && !TURSO) return new (require('connect-sqlite3')(session))({ db: 'sessions.db', dir: '.' });
  class DBStore extends session.Store {
    get(sid, cb) { get('SELECT data,expires FROM sessions WHERE sid=?', [sid]).then(r => cb(null, r && r.expires > Date.now() ? JSON.parse(r.data) : null), cb); }
    set(sid, sess, cb) { run('INSERT OR REPLACE INTO sessions(sid,data,expires) VALUES(?,?,?)', [sid, JSON.stringify(sess), Date.now() + 7 * 864e5]).then(() => cb(null), cb); }
    destroy(sid, cb) { run('DELETE FROM sessions WHERE sid=?', [sid]).then(() => cb(null), cb); }
  }
  return new DBStore();
}
app.use(session({ store: makeStore(), secret: process.env.SESSION_SECRET || crypto.randomBytes(16).toString('hex'), resave: false, saveUninitialized: false, name: 'apex.sid', cookie: { httpOnly: true, sameSite: 'lax', secure: (process.env.NODE_ENV === 'production' || VERCEL) && !!(process.env.TRUST_PROXY || VERCEL), maxAge: 7 * 864e5 } }));
app.use((q, r, n) => { q.session.csrf ||= crypto.randomBytes(16).toString('hex'); if (q.method === 'POST' && q.body._csrf !== q.session.csrf) return r.status(403).send('Invalid CSRF token'); n(); });
const H = f => (q, r, n) => f(q, r, n).catch(n);
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false });
const needUser = async (q, r, n) => { try { if (!q.session.uid) return r.redirect('/login'); const u = await get('SELECT disabled FROM users WHERE id=?', [q.session.uid]); if (!u || u.disabled) return q.session.destroy(() => r.redirect('/login')); n(); } catch (e) { n(e); } };
const needAdmin = async (q, r, n) => { try { const u = q.session.uid && await get('SELECT is_admin FROM users WHERE id=? AND COALESCE(disabled,0)=0', [q.session.uid]); u && u.is_admin ? n() : r.status(404).send('Not found'); } catch (e) { n(e); } };

// ---------- public ----------
app.get('/', H(async (q, r) => {
  const s = await S(), cats = await all('SELECT c.*,(SELECT MIN(price_inr*(1-discount_pct/100)) FROM products p WHERE p.category_id=c.id AND p.active=1) minp FROM categories c ORDER BY c.id');
  const [stats, feats, infra, locs, revs, faqs, team] = await Promise.all(['stat', 'feature', 'infra', 'location', 'testimonial', 'faq', 'team'].map(blocks));
  const prices = cats.map(c => c.minp).filter(x => x != null), min = prices.length ? Math.min(...prices) : null, from = c => c.minp != null ? 'From ' + money(c.minp) + '/mo' : 'Coming soon';
  await page(q, r, 'Premium Hosting', `<section class="hero2"><span class="pill">Premium hosting infrastructure</span><h1>${esc(s.hero_title)}</h1><p>${esc(s.hero_text)}</p><p><a class="btn" href="#platforms">Explore Plans</a> <a class="btn o" href="/register">Get Started</a> <a class="btn o" href="${esc(s.discord)}" target="_blank" rel="noopener">Join Discord</a></p>${min != null ? `<p>Plans start at <b style="color:var(--g2)">${money(min)} / month</b></p>` : ''}${stats.length ? `<div class="stats">${stats.map(x => `<div><b>${esc(x.title)}</b><span>${esc(x.body)}</span></div>`).join('')}</div>` : ''}</section>
${feats.length ? `<div class="grid">${feats.map(x => `<div class="card"><b>${esc(x.title)}</b><p class="m">${esc(x.body)}</p></div>`).join('')}</div>` : ''}
<section id="platforms" class="sec"><p class="eyebrow">Specialized infrastructure</p><h2>Choose your platform</h2><p class="lead">Purpose-built hosting for every workload, from game servers to dedicated machines.</p><div class="grid plat">${cats.map(c => `<div class="card"><h3>${esc(c.icon || '')} ${esc(c.name)}</h3><div class="from">${from(c)}</div><p class="m">${esc(c.tagline || c.description)}</p>${c.bullets ? `<ul>${c.bullets.split('\n').filter(Boolean).slice(0, 5).map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}${c.minp != null ? `<a class="btn o" href="/hosting/${esc(c.slug)}">View Plans</a> <a class="btn" href="/hosting/${esc(c.slug)}#plans">Order Now</a>` : '<span class="btn o" style="opacity:.6;cursor:default">Coming soon</span>'}</div>`).join('')}</div></section>
<section class="sec"><p class="eyebrow">Plan comparison</p><h2>Compare all hosting types</h2><div class="mx"><table><tr><th>Category</th><th>Best for</th><th>Starting price</th><th></th></tr>${cats.map(c => `<tr><td><a href="/hosting/${esc(c.slug)}">${esc(c.name)}</a></td><td class="m">${esc(c.tagline || c.description)}</td><td>${c.minp != null ? money(c.minp) + ' / mo' : 'Coming soon'}</td><td>${c.minp != null ? `<a class="btn o" href="/hosting/${esc(c.slug)}">Order Now</a>` : ''}</td></tr>`).join('')}</table></div></section>
${cardsOf(infra, 'Hardware &amp; reliability')}${cardsOf(locs, 'Worldwide infrastructure')}${cardsOf(revs, 'Trusted by our community')}
${faqs.length ? `<h2>Quick answers</h2>${faqs.map(f => `<details class="card"><summary>${esc(f.title)}</summary><p class="m">${esc(f.body)}</p></details>`).join('')}` : ''}
${team.length ? cardsOf(team.slice(0, 6), 'Meet the team') : ''}
<section class="cta"><h2>Ready to deploy with APEX?</h2><p class="m">Join our Discord community and open a ticket to get started.</p><a class="btn" href="#platforms">Order Now</a> <a class="btn o" href="${esc(s.discord)}" target="_blank" rel="noopener">Join Discord</a> <a class="btn o" href="/contact">Talk to Sales</a></section>`);
}));
app.get('/reviews', H(async (q, r) => page(q, r, 'Reviews', `<h1>Reviews</h1>${cardsOf(await blocks('testimonial'), '') || '<p class="m">No reviews yet.</p>'}`)));
app.get('/team', H(async (q, r) => page(q, r, 'Team', `<h1>Our Team</h1>${cardsOf(await blocks('team'), '') || '<p class="m">Team coming soon.</p>'}`)));
app.get('/categories', H(async (q, r) => { const cats = await all('SELECT * FROM categories ORDER BY id'); await page(q, r, 'All Categories', `<h1>All Categories</h1><div class="grid">${cats.map(c => `<a class="card" href="/hosting/${esc(c.slug)}"><h3>${esc(c.icon || '')} ${esc(c.name)}</h3><p class="m">${esc(c.tagline || c.description)}</p></a>`).join('')}</div>`); }));
app.get('/about', H(async (q, r) => { const s = await S(); await page(q, r, 'About', `<h1>About APEX</h1><p>${esc(s.about)}</p>${cardsOf(await blocks('team'), 'Team')}${cardsOf(await blocks('infra'), 'Infrastructure')}<a class="btn" href="${esc(s.discord)}" target="_blank" rel="noopener">Join our Community</a>`); }));
app.get('/faq', H(async (q, r) => page(q, r, 'FAQ', `<h1>FAQ</h1><p>Payments are handled manually on Discord. Open a purchase ticket with your order ID; staff verify and activate your service.</p>${(await blocks('faq')).map(f => `<details class="card"><summary>${esc(f.title)}</summary><p class="m">${esc(f.body)}</p></details>`).join('')}`)));
app.get('/contact', H(async (q, r) => { const d = (await S()).discord; await page(q, r, 'Contact', `<h1>Contact</h1><div class="card" style="max-width:480px">${form(q, '/contact', '<label>Name<input name="name" required maxlength="80"></label><label>Email<input type="email" name="email" required></label><label>Message<textarea name="body" rows="4" required maxlength="2000"></textarea></label><button>Send message</button>')}</div><div class="grid" style="margin-top:20px">${['Contact Support', 'Request Custom Hosting', 'Report an Issue', 'Request a Refund'].map(t => `<a class="card" href="${esc(d)}" target="_blank" rel="noopener">${t}</a>`).join('')}<a class="card" href="/recover">Recover Account</a></div>`); }));
app.post('/contact', limiter, H(async (q, r) => { const b = q.body; if (!b.name || !b.body || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email || '')) return page(q, r, 'Contact', '<p class="err">Invalid form.</p><a href="/contact">Back</a>'); await run('INSERT INTO messages(type,name,email,body) VALUES(?,?,?,?)', ['contact', b.name.slice(0, 80), b.email.slice(0, 120), b.body.slice(0, 2000)]); await page(q, r, 'Contact', '<p class="ok">Message received. Staff reply by email or Discord.</p>'); }));
app.get('/recover', H(async (q, r) => { const d = (await S()).discord; await page(q, r, 'Recover Account', `<h1>Recover Account</h1><p class="m">No automated email. Submit your details, then open a recovery ticket on Discord. Staff verify your identity before any reset.</p><div class="card" style="max-width:420px">${form(q, '/recover', '<label>Account email<input type="email" name="email" required></label><label>Your Discord username<input name="discord" required maxlength="64"></label><button>Submit request</button>')}</div><p><a class="btn" href="${esc(d)}" target="_blank" rel="noopener">Recover Account on Discord</a></p>`); }));
app.post('/recover', limiter, H(async (q, r) => { await run('INSERT INTO messages(type,name,email,body) VALUES(?,?,?,?)', ['recovery', String(q.body.discord || '').slice(0, 64), String(q.body.email || '').slice(0, 120), 'Recovery request']); await page(q, r, 'Recover Account', '<p class="ok">Request logged. Open a recovery ticket on Discord to continue.</p>'); }));
app.get('/hosting/:slug/compare', H(async (q, r, n) => {
  const c = await get('SELECT * FROM categories WHERE slug=?', [q.params.slug]); if (!c) return n();
  const ps = await all('SELECT * FROM products WHERE category_id=? AND active=1 ORDER BY price_inr', [c.id]);
  const rows = [['Price/mo', p => money(p.price_inr * (1 - p.discount_pct / 100))], ['Processor', 'processor'], ['CPU', 'cpu'], ['RAM', 'ram'], ['Storage', 'storage'], ['Storage type', 'storage_type'], ['Network', 'network'], ['Bandwidth', 'bandwidth'], ['IPv4', 'ipv4'], ['DDoS', 'ddos'], ['Backups', 'backup'], ['Location', 'location'], ['Panel', 'panel'], ['Setup fee', p => money(p.setup_fee)], ['Stock', p => p.stock > 0 ? 'In stock' : 'Out of stock']];
  await page(q, r, c.name + ' comparison', `<h1>Compare ${esc(c.name)}</h1><div style="overflow-x:auto"><table><tr><th></th>${ps.map(p => `<th>${esc(p.name)}</th>`).join('')}</tr>${rows.map(([l, f]) => `<tr><th>${l}</th>${ps.map(p => `<td>${esc(typeof f === 'function' ? f(p) : p[f] || '-')}</td>`).join('')}</tr>`).join('')}</table></div>`);
}));
app.get('/legal/:k', H(async (q, r, n) => { const s = await S(); if (!['terms', 'privacy', 'refund', 'aup'].includes(q.params.k)) return n(); await page(q, r, q.params.k.toUpperCase(), `<h1>${esc(q.params.k)}</h1><p style="white-space:pre-wrap">${esc(s[q.params.k])}</p>`); }));
app.get('/hosting/:slug', H(async (q, r, n) => {
  const c = await get('SELECT * FROM categories WHERE slug=?', [q.params.slug]); if (!c) return n();
  const ps = await all('SELECT * FROM products WHERE category_id=? AND active=1 ORDER BY price_inr', [c.id]);
  await page(q, r, c.name, `<h1>${esc(c.icon || '')} ${esc(c.name)}</h1>${c.banner ? `<div class="bar">${esc(c.banner)}</div>` : ''}<p class="m">${esc(c.description)}</p>${ps.length > 1 ? `<a class="btn o" href="/hosting/${esc(c.slug)}/compare">Compare plans</a>` : ''}<div class="grid" id="plans">${ps.map(p => plan(q, p)).join('') || '<p class="m"><b>Coming soon.</b> Join our Discord for launch updates.</p>'}</div>`, c.description);
}));
app.get('/robots.txt', (q, r) => r.type('text').send(`User-agent: *\nDisallow: /admin\nSitemap: ${SITE}/sitemap.xml`));
app.get('/sitemap.xml', H(async (q, r) => { const c = await all('SELECT slug FROM categories'); r.type('xml').send(`<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/about', '/faq', '/contact', ...c.map(x => '/hosting/' + x.slug)].map(u => `<url><loc>${esc(SITE + u)}</loc></url>`).join('')}</urlset>`); }));

// ---------- auth ----------
app.get('/register', H(async (q, r) => page(q, r, 'Register', `<h1>Register</h1><div class="card" style="max-width:420px">${form(q, '/register', '<label>Name<input name="name" required maxlength="80"></label><label>Email<input type="email" name="email" required></label><label>Discord username<input name="discord" maxlength="64"></label><label>Password (8+)<input type="password" name="pass" minlength="8" required></label><button>Create account</button>')}</div>`)));
app.post('/register', limiter, H(async (q, r) => {
  const { name = '', email = '', discord = '', pass = '' } = q.body, em = email.trim().toLowerCase();
  if (!name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) || pass.length < 8) return page(q, r, 'Register', '<p class="err">Invalid name, email or password (8+ chars).</p><a href="/register">Back</a>');
  if (await get('SELECT id FROM users WHERE email=?', [em])) return page(q, r, 'Register', '<p class="err">Email already registered.</p><a href="/register">Back</a>');
  await run('INSERT INTO users(name,email,pass,discord) VALUES(?,?,?,?)', [name.trim().slice(0, 80), em, await bcrypt.hash(pass, 12), discord.trim().slice(0, 64)]);
  r.redirect('/login');
}));
app.get('/login', H(async (q, r) => page(q, r, 'Login', `<h1>Login</h1><div class="card" style="max-width:420px">${form(q, '/login', '<label>Email<input type="email" name="email" required></label><label>Password<input type="password" name="pass" required></label><button>Login</button>')}<p class="m">Forgot password? Open a ticket on <a href="${esc((await S()).discord)}" target="_blank" rel="noopener">Discord</a> (Recover Account).</p></div>`)));
app.post('/login', limiter, H(async (q, r) => {
  const u = await get('SELECT * FROM users WHERE email=?', [String(q.body.email || '').toLowerCase()]);
  if (!u || u.disabled || !(await bcrypt.compare(String(q.body.pass || ''), u.pass))) return page(q, r, 'Login', '<p class="err">Invalid credentials.</p><a href="/login">Back</a>');
  q.session.regenerate(e => { if (e) return r.status(500).send('Error'); q.session.uid = u.id; q.session.email = u.email; q.session.admin = !!u.is_admin; r.redirect(u.is_admin ? '/admin' : '/dashboard'); });
}));
app.post('/logout', (q, r) => q.session.destroy(() => r.redirect('/')));

// ---------- cart / checkout ----------
const cartItems = async q => { const ids = q.session.cart || []; if (!ids.length) return []; return all(`SELECT * FROM products WHERE active=1 AND id IN (${ids.map(() => '?').join(',')})`, ids); };
app.post('/cart/add', H(async (q, r) => { const id = parseInt(q.body.pid, 10); if (id && (await get('SELECT id FROM products WHERE id=? AND active=1', [id]))) { q.session.cart = [...new Set([...(q.session.cart || []), id])]; } r.redirect('/cart'); }));
app.post('/cart/remove', (q, r) => { q.session.cart = (q.session.cart || []).filter(i => i !== parseInt(q.body.pid, 10)); r.redirect('/cart'); });
app.get('/cart', H(async (q, r) => {
  const ps = await cartItems(q);
  await page(q, r, 'Cart', `<h1>Cart</h1>${ps.length ? `<table>${ps.map(p => `<tr><td>${esc(p.name)}</td><td>${money(p.price_inr * (1 - p.discount_pct / 100))}/mo</td><td>${form(q, '/cart/remove', `<input type="hidden" name="pid" value="${p.id}"><button class="btn o">Remove</button>`)}</td></tr>`).join('')}</table>
<div class="card" style="max-width:480px;margin-top:20px"><h3>Checkout</h3>${q.session.uid ? form(q, '/checkout', `<label>Name<input name="name" required></label><label>Email<input type="email" name="email" required></label><label>Discord username<input name="discord" required></label><label>Billing cycle<select name="cycle"><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="annual">Annual</option></select></label><label>Coupon<input name="coupon"></label><label><input type="checkbox" name="terms" value="1" style="width:auto" required> I accept the <a href="/legal/terms">Terms</a></label><button>Place order</button>`) : '<a class="btn" href="/login">Login to checkout</a>'}</div>` : '<p class="m">Cart empty.</p>'}`);
}));
app.post('/checkout', needUser, H(async (q, r) => {
  const { name = '', email = '', discord = '', cycle = 'monthly', coupon = '', terms } = q.body;
  const months = CYCLES[cycle], ps = await cartItems(q);
  if (!months || !ps.length || terms !== '1' || !name.trim() || !email.trim() || !discord.trim()) return page(q, r, 'Checkout', '<p class="err">Invalid order.</p><a href="/cart">Back</a>');
  const oid = await exclusive(async () => {
    let pct = 0, cc = null;
    if (coupon.trim()) { cc = await get('SELECT * FROM coupons WHERE code=? AND active=1', [coupon.trim().toUpperCase()]); if (!cc) return { err: 'Invalid coupon.' }; pct = cc.pct; }
    let total = 0; const lines = [], ss = await S(), cd = months === 3 ? Number(ss.disc_quarterly) || 0 : months === 12 ? Number(ss.disc_annual) || 0 : 0;
    for (const p of ps) {
      const cur = await get('SELECT * FROM products WHERE id=? AND active=1', [p.id]);
      if (!cur || cur.stock < 1) return { err: `${esc(p.name)} is out of stock.` };
      const price = Math.round(cur.price_inr * (1 - cur.discount_pct / 100) * months * (1 - cd / 100) * 100) / 100;
      total += price + cur.setup_fee; lines.push([cur, price]);
    }
    total = Math.round(total * (1 - pct / 100) * 100) / 100;
    const id = 'APX-' + crypto.randomBytes(4).toString('hex').toUpperCase();
    const tx = await beginTx();
    try {
      const o = await tx.run('INSERT INTO orders(order_id,user_id,name,email,discord,cycle,coupon,total) VALUES(?,?,?,?,?,?,?,?)', [id, q.session.uid, name.trim().slice(0, 80), email.trim().slice(0, 120), discord.trim().slice(0, 64), cycle, cc && cc.code, total]);
      for (const [p, price] of lines) { await tx.run('INSERT INTO order_items(order_id,product_id,name,price,setup_fee,qty) VALUES(?,?,?,?,?,1)', [o.lastID, p.id, p.name, price, p.setup_fee]); await tx.run('UPDATE products SET stock=stock-1 WHERE id=? AND stock>0', [p.id]); }
      await tx.commit();
    } catch (e) { await tx.rollback(); throw e; }
    return { id };
  });
  if (oid.err) return page(q, r, 'Checkout', `<p class="err">${oid.err}</p><a href="/cart">Back</a>`);
  q.session.cart = []; r.redirect('/order/' + oid.id);
}));
const myOrder = async q => { const o = await get('SELECT * FROM orders WHERE order_id=?', [q.params.id]); return o && (o.user_id === q.session.uid || q.session.admin) ? o : null; };
app.get('/order/:id', needUser, H(async (q, r, n) => {
  const o = await myOrder(q); if (!o) return n(); const it = await all('SELECT * FROM order_items WHERE order_id=?', [o.id]), d = (await S()).discord;
  const sum = `APEX Order ${o.order_id}\nPlan(s): ${it.map(i => i.name).join(', ')}\nCycle: ${o.cycle}\nTotal: ${money(o.total)}\nDiscord: ${o.discord}`;
  await page(q, r, 'Order ' + o.order_id, `<h1>Order ${esc(o.order_id)}</h1><p>Payment: <b>${esc(o.payment_status)}</b> · Status: <b>${esc(o.status)}</b></p><textarea readonly rows="6">${esc(sum)}</textarea>
<p>Open a purchase ticket on Discord and give your order ID. Staff verify payment manually. Clicking the button does not mark your order paid.</p><a class="btn" href="${esc(d)}" target="_blank" rel="noopener">Complete Payment on Discord</a> ${o.payment_status === 'Payment Confirmed' ? `<a class="btn o" href="/order/${esc(o.order_id)}/invoice">Invoice</a>` : ''}`);
}));
app.get('/order/:id/invoice', needUser, H(async (q, r, n) => {
  const o = await myOrder(q); if (!o || o.payment_status !== 'Payment Confirmed') return n(); const it = await all('SELECT * FROM order_items WHERE order_id=?', [o.id]);
  await page(q, r, 'Invoice ' + o.order_id, `<h1>Invoice ${esc(o.order_id)}</h1><p>${esc(o.name)} · ${esc(o.email)} · Paid ${esc(o.paid_at)}</p><table>${it.map(i => `<tr><td>${esc(i.name)}</td><td>${money(i.price + i.setup_fee)}</td></tr>`).join('')}<tr><th>Total${o.coupon ? ' (coupon ' + esc(o.coupon) + ')' : ''}</th><th>${money(o.total)}</th></tr></table><button onclick="print()" id="pb">Print</button><script nonce="${r.locals.nonce}">document.getElementById('pb').addEventListener('click',()=>print())</script>`);
}));

app.get('/invoice/:id', needUser, H(async (q, r, n) => {
  const i = await get('SELECT i.*,u.name,u.email FROM invoices i JOIN users u ON u.id=i.user_id WHERE i.number=?', [q.params.id]); if (!i || (i.user_id !== q.session.uid && !q.session.admin)) return n();
  await page(q, r, 'Invoice ' + i.number, `<h1>Invoice ${esc(i.number)}</h1><p>${esc(i.name)} · ${esc(i.email)} · ${esc(i.created)} · <b>${esc(i.status)}</b></p><table><tr><td>${esc(i.description)}</td><th>${money(i.amount)}</th></tr></table><button id="pb">Print</button><script nonce="${r.locals.nonce}">document.getElementById('pb').addEventListener('click',()=>print())</script>`);
}));
// ---------- dashboard ----------
app.get('/dashboard', needUser, H(async (q, r) => {
  const u = await get('SELECT name,email,discord FROM users WHERE id=?', [q.session.uid]), os = await all('SELECT * FROM orders WHERE user_id=? ORDER BY id DESC', [q.session.uid]);
  await page(q, r, 'Dashboard', `<h1>Hello, ${esc(u.name)}</h1><div class="grid"><div class="card"><h3>Orders</h3><table><tr><th>ID</th><th>Payment</th><th>Status</th><th>Total</th><th>Renews/Expires</th></tr>${os.map(o => `<tr><td><a href="/order/${esc(o.order_id)}">${esc(o.order_id)}</a></td><td>${esc(o.payment_status)}</td><td>${esc(o.status)}</td><td>${money(o.total)}</td><td>${esc(o.expires || '-')}${o.panel_url && /^https?:\/\//.test(o.panel_url) ? ` · <a href="${esc(o.panel_url)}" rel="noopener">Panel</a>` : ''}</td></tr>`).join('')}</table></div>
<div class="card"><h3>Notifications</h3>${(await blocks('notification')).map(n => `<p><b>${esc(n.title)}</b><br><span class="m">${esc(n.body)}</span></p>`).join('') || '<p class="m">None.</p>'}<a class="btn o" href="${esc((await S()).discord)}" target="_blank" rel="noopener">Discord Support</a></div>
<div class="card"><h3>Invoices</h3>${(await all('SELECT * FROM invoices WHERE user_id=? ORDER BY id DESC', [q.session.uid])).map(i => `<p><a href="/invoice/${esc(i.number)}">${esc(i.number)}</a> ${money(i.amount)} <span class="m">${esc(i.status)}</span></p>`).join('') || '<p class="m">None.</p>'}</div>
<div class="card"><h3>Profile</h3>${form(q, '/profile', `<label>Name<input name="name" value="${esc(u.name)}" required></label><label>Discord<input name="discord" value="${esc(u.discord)}"></label><label>Current password (to change)<input type="password" name="current"></label><label>New password (optional)<input type="password" name="pass" minlength="8"></label><button>Save</button>`)}</div></div>`);
}));
app.post('/profile', needUser, H(async (q, r) => {
  await run('UPDATE users SET name=?,discord=? WHERE id=?', [String(q.body.name).trim().slice(0, 80), String(q.body.discord || '').trim().slice(0, 64), q.session.uid]);
  if (q.body.pass) { const u0 = await get('SELECT pass FROM users WHERE id=?', [q.session.uid]); if (!(await bcrypt.compare(String(q.body.current || ''), u0.pass))) return r.status(400).send('Current password wrong'); if (q.body.pass.length < 8) return r.status(400).send('Password too short'); await run('UPDATE users SET pass=? WHERE id=?', [await bcrypt.hash(q.body.pass, 12), q.session.uid]); }
  r.redirect('/dashboard');
}));

// ---------- admin ----------
const A = '/admin';
app.use(A, needAdmin);
app.get(A, H(async (q, r) => {
  const c = async (s, p = []) => (await get(s, p)).n;
  const st = [['Customers', await c('SELECT COUNT(*) n FROM users WHERE is_admin=0')], ['Orders', await c('SELECT COUNT(*) n FROM orders')], ['Pending orders', await c("SELECT COUNT(*) n FROM orders WHERE status='Pending'")], ['Active services', await c("SELECT COUNT(*) n FROM orders WHERE status='Active'")], ['Confirmed revenue', money(await c("SELECT COALESCE(SUM(total),0) n FROM orders WHERE payment_status='Payment Confirmed'"))], ['Pending payments', money(await c("SELECT COALESCE(SUM(total),0) n FROM orders WHERE payment_status IN ('Awaiting Payment','Payment Under Review')"))], ['Revenue this month', money(await c("SELECT COALESCE(SUM(total),0) n FROM orders WHERE payment_status='Payment Confirmed' AND strftime('%Y-%m',paid_at)=strftime('%Y-%m','now')"))]];
  const os = await all('SELECT * FROM orders WHERE (?1 IS NULL OR order_id LIKE ?1 OR email LIKE ?1) ORDER BY id DESC LIMIT 100', [q.query.q ? '%' + q.query.q + '%' : null]);
  const sel = (n, L, v) => `<select name="${n}">${L.map(x => `<option${x === v ? ' selected' : ''}>${x}</option>`).join('')}</select>`;
  const cats = await all('SELECT * FROM categories'), ps = await all('SELECT p.*,c.name cn FROM products p JOIN categories c ON c.id=p.category_id ORDER BY p.id DESC'), s = await S(), lg = await all('SELECT * FROM audit ORDER BY id DESC LIMIT 20');
  await page(q, r, 'Admin', `<h1>Admin</h1>${VERCEL && !TURSO ? '<p class="card err">Temporary storage: data resets on cold start. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.</p>' : ''}${q.query.msg ? `<p class="card"><b>${esc(String(q.query.msg).slice(0, 200))}</b></p>` : ''}<div class="grid">${st.map(([k, v]) => `<div class="card"><span class="m">${k}</span><div class="price">${v}</div></div>`).join('')}</div>
<h2>Orders</h2><form method="get"><input name="q" placeholder="Search order ID or email" value="${esc(q.query.q || '')}"></form><table>${os.map(o => `<tr><td>${esc(o.order_id)}<br><span class="m">${esc(o.email)} · ${esc(o.discord)}</span></td><td>${money(o.total)}</td><td colspan="2">${form(q, '/admin/order', `<input type="hidden" name="id" value="${o.id}">${sel('payment_status', PAY, o.payment_status)}${sel('status', ORD, o.status)}<input type="date" name="expires" value="${esc(o.expires || '')}"><input name="panel_url" placeholder="Panel URL" value="${esc(o.panel_url || '')}"><button>Update</button>`, 'data-confirm="Update this order?"')}</td></tr>`).join('')}</table>
<h2>Categories</h2>${form(q, '/admin/category', '<input name="name" placeholder="Name" required><input name="description" placeholder="Description"><button>Add category</button>')}<table>${cats.map(c => `<tr><td><details><summary>${esc(c.name)}</summary>${form(q, '/admin/category/edit', `<input type="hidden" name="id" value="${c.id}"><input name="name" value="${esc(c.name)}"><input name="description" value="${esc(c.description)}"><input name="icon" placeholder="icon (emoji)" value="${esc(c.icon || '')}"><input name="banner" placeholder="banner text" value="${esc(c.banner || '')}"><input name="tagline" placeholder="tagline (best for...)" value="${esc(c.tagline || '')}"><textarea name="bullets" rows="4" placeholder="one feature per line">${esc(c.bullets || '')}</textarea><button>Save</button>`)}</details></td><td>${form(q, '/admin/category/delete', `<input type="hidden" name="id" value="${c.id}"><button class="btn o">Delete</button>`, 'data-confirm="Delete category and its plans?"')}</td></tr>`).join('')}</table>
<h2>Plans</h2>${form(q, '/admin/product', pf(q, cats) + '<button>Add plan</button>')}<table>${ps.map(p => `<tr><td colspan="4"><details><summary>${esc(p.name)} <span class="m">(${esc(p.cn)}) ${money(p.price_inr)} · stock ${p.stock}</span></summary>${form(q, '/admin/product/edit', `<input type="hidden" name="id" value="${p.id}">` + pf(q, cats, p) + `<label><input type="checkbox" name="active" value="1" style="width:auto"${p.active ? ' checked' : ''}> Active</label><button>Save</button>`)}${form(q, '/admin/product/delete', `<input type="hidden" name="id" value="${p.id}"><button class="btn o">Delete</button>`, 'data-confirm="Delete plan?"')}</details></td></tr>`).join('')}</table>
<h2>Coupons</h2>${form(q, '/admin/coupon', '<input name="code" placeholder="CODE" required><input name="pct" type="number" min="1" max="100" placeholder="% off" required><button>Add coupon</button>')}<table>${(await all('SELECT * FROM coupons')).map(c => `<tr><td>${esc(c.code)}</td><td>${c.pct}%</td><td>${form(q, '/admin/coupon/delete', `<input type="hidden" name="code" value="${esc(c.code)}"><button class="btn o">Delete</button>`)}</td></tr>`).join('')}</table>
<h2>Content</h2>${form(q, '/admin/content', `<select name="kind">${KINDS.map(k => `<option>${k}</option>`).join('')}</select><input name="title" placeholder="Title / question / name" required><textarea name="body" placeholder="Body / answer / quote"></textarea><input name="extra" placeholder="Extra (role, rating, region)"><button>Add</button>`)}<table>${(await all('SELECT * FROM content ORDER BY kind,id')).map(x => `<tr><td>${esc(x.kind)}</td><td>${esc(x.title)}</td><td>${form(q, '/admin/content/delete', `<input type="hidden" name="id" value="${x.id}"><button class="btn o">Delete</button>`, 'data-confirm="Delete?"')}</td></tr>`).join('')}</table>
<h2>Customers</h2><table>${(await all('SELECT u.id,u.name,u.email,u.discord,u.disabled,(SELECT COUNT(*) FROM orders o WHERE o.user_id=u.id) n FROM users u WHERE is_admin=0 ORDER BY u.id DESC LIMIT 100')).map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.discord)}</td><td>${u.n} orders</td><td>${form(q, '/admin/user/toggle', `<input type="hidden" name="id" value="${u.id}"><button class="btn o">${u.disabled ? 'Enable' : 'Suspend'}</button>`, 'data-confirm="Change account state?"')}${u.n === 0 ? form(q, '/admin/user/delete', `<input type="hidden" name="id" value="${u.id}"><button class="btn o">Delete</button>`, 'data-confirm="Delete customer?"') : ''}</td></tr>`).join('')}</table>
<h2>Invoices</h2>${form(q, '/admin/invoice', '<input type="email" name="email" placeholder="Customer email" required><input name="amount" type="number" step="0.01" min="0" placeholder="Amount INR" required><input name="description" placeholder="Description" required><button>Create invoice</button>')}<table>${(await all('SELECT i.*,u.email FROM invoices i JOIN users u ON u.id=i.user_id ORDER BY i.id DESC LIMIT 50')).map(i => `<tr><td>${esc(i.number)}</td><td>${esc(i.email)}</td><td>${money(i.amount)}</td><td>${form(q, '/admin/invoice/status', `<input type="hidden" name="id" value="${i.id}"><select name="status">${['Unpaid', 'Paid', 'Void'].map(x => `<option${x === i.status ? ' selected' : ''}>${x}</option>`).join('')}</select><button>Set</button>`)}</td></tr>`).join('')}</table>
<h2>Messages</h2><table>${(await all('SELECT * FROM messages ORDER BY id DESC LIMIT 50')).map(m => `<tr><td>${esc(m.type)}</td><td>${esc(m.name)}<br><span class="m">${esc(m.email)}</span></td><td>${esc(m.body)}</td><td>${form(q, '/admin/message/delete', `<input type="hidden" name="id" value="${m.id}"><button class="btn o">Done</button>`)}</td></tr>`).join('')}</table>
<h2>Settings</h2>${form(q, '/admin/settings', Object.keys(s).map(k => `<label>${k}<textarea name="${k}" rows="2">${esc(s[k])}</textarea></label>`).join('') + '<button>Save settings</button>')}
<h2>Audit log</h2><table>${lg.map(l => `<tr><td>${esc(l.created)}</td><td>${esc(l.admin)}</td><td>${esc(l.action)}</td></tr>`).join('')}</table>`);
}));
const post = (path, f) => app.post(A + path, H(async (q, r) => { try { const m = await f(q); await audit(q, m); r.redirect(A + '?msg=' + encodeURIComponent('Done: ' + m)); } catch (e) { r.redirect(A + '?msg=' + encodeURIComponent('Error: ' + (/UNIQUE/.test(e.message) ? 'already exists' : e.message))); } }));
post('/order', async q => {
  const { id, payment_status, status, expires = '', panel_url = '' } = q.body; if (!PAY.includes(payment_status) || !ORD.includes(status)) throw new Error('bad status');
  await run(`UPDATE orders SET expires=?,panel_url=?,payment_status=?,status=?,paid_at=CASE WHEN ?='Payment Confirmed' THEN COALESCE(paid_at,CURRENT_TIMESTAMP) ELSE paid_at END WHERE id=?`, [expires || null, panel_url.slice(0, 300), payment_status, status, payment_status, id]); return `order ${id}: ${payment_status}/${status}`;
});
post('/category', async q => { await run('INSERT INTO categories(slug,name,description) VALUES(?,?,?)', [slug(q.body.name) || crypto.randomBytes(3).toString('hex'), q.body.name.slice(0, 80), String(q.body.description || '').slice(0, 300)]); return 'add category ' + q.body.name; });
post('/category/delete', async q => { await run('DELETE FROM categories WHERE id=?', [q.body.id]); return 'delete category ' + q.body.id; });
const prodVals = b => [...NUM.map(k => Math.max(0, Number(b[k]) || 0)), ...TXT.map(k => String(b[k] || '').slice(0, 300)), b.featured ? 1 : 0];
post('/product', async q => { const c = [...NUM, ...TXT]; await run(`INSERT INTO products(category_id,${c.join(',')},featured) VALUES(?,${c.map(() => '?').join(',')},?)`, [q.body.category_id, ...prodVals(q.body)]); return 'add plan ' + q.body.name; });
post('/product/edit', async q => { const c = [...NUM, ...TXT]; await run(`UPDATE products SET category_id=?,${c.map(k => k + '=?').join(',')},featured=?,active=? WHERE id=?`, [q.body.category_id, ...prodVals(q.body), q.body.active ? 1 : 0, q.body.id]); return 'edit plan ' + q.body.id; });
post('/category/edit', async q => { await run('UPDATE categories SET name=?,description=?,icon=?,banner=?,tagline=?,bullets=? WHERE id=?', [q.body.name.slice(0, 80), String(q.body.description || '').slice(0, 300), String(q.body.icon || '').slice(0, 8), String(q.body.banner || '').slice(0, 200), String(q.body.tagline || '').slice(0, 200), String(q.body.bullets || '').slice(0, 600), q.body.id]); return 'edit category ' + q.body.id; });
post('/content', async q => { if (!KINDS.includes(q.body.kind)) throw new Error('bad kind'); await run('INSERT INTO content(kind,title,body,extra) VALUES(?,?,?,?)', [q.body.kind, String(q.body.title).slice(0, 200), String(q.body.body || '').slice(0, 2000), String(q.body.extra || '').slice(0, 200)]); return 'add ' + q.body.kind; });
post('/content/delete', async q => { await run('DELETE FROM content WHERE id=?', [q.body.id]); return 'delete content ' + q.body.id; });
post('/product/stock', async q => { await run('UPDATE products SET stock=? WHERE id=?', [Math.max(0, parseInt(q.body.stock, 10) || 0), q.body.id]); return 'stock plan ' + q.body.id; });
post('/product/delete', async q => { await run('DELETE FROM products WHERE id=?', [q.body.id]); return 'delete plan ' + q.body.id; });
post('/coupon', async q => { await run('INSERT OR REPLACE INTO coupons(code,pct) VALUES(?,?)', [String(q.body.code).trim().toUpperCase(), Math.min(100, Number(q.body.pct) || 1)]); return 'coupon ' + q.body.code; });
post('/settings', async q => { for (const k of Object.keys(await S())) if (typeof q.body[k] === 'string') await run('UPDATE settings SET v=? WHERE k=?', [q.body[k].slice(0, 5000), k]); return 'update settings'; });

post('/user/toggle', async q => { await run('UPDATE users SET disabled=1-COALESCE(disabled,0) WHERE id=? AND is_admin=0', [q.body.id]); return 'toggle user ' + q.body.id; });
post('/user/delete', async q => { await run('DELETE FROM users WHERE id=? AND is_admin=0 AND NOT EXISTS(SELECT 1 FROM orders WHERE user_id=users.id) AND NOT EXISTS(SELECT 1 FROM invoices WHERE user_id=users.id)', [q.body.id]); return 'delete user ' + q.body.id; });
post('/invoice', async q => { const u = await get('SELECT id FROM users WHERE email=?', [String(q.body.email).toLowerCase()]); if (!u) throw new Error('no such user'); const n = 'INV-' + crypto.randomBytes(4).toString('hex').toUpperCase(); await run('INSERT INTO invoices(number,user_id,amount,description) VALUES(?,?,?,?)', [n, u.id, Math.max(0, Number(q.body.amount) || 0), String(q.body.description || '').slice(0, 300)]); return 'invoice ' + n; });
post('/invoice/status', async q => { const st = ['Unpaid', 'Paid', 'Void'].includes(q.body.status) ? q.body.status : 'Unpaid'; await run('UPDATE invoices SET status=? WHERE id=?', [st, q.body.id]); return 'invoice ' + q.body.id + ' ' + st; });
post('/coupon/delete', async q => { await run('DELETE FROM coupons WHERE code=?', [q.body.code]); return 'delete coupon ' + q.body.code; });
post('/message/delete', async q => { await run('DELETE FROM messages WHERE id=?', [q.body.id]); return 'delete message ' + q.body.id; });

// ---------- errors ----------
app.use((q, r) => { r.status(404); return page(q, r, '404', '<section class="hero"><h1>404</h1><p class="m">Page not found.</p><a class="btn" href="/">Home</a></section>').then(() => {}).catch(() => r.send('Not found')); });
app.use((e, q, r, n) => { console.error(e); if (r.headersSent) return n(e); r.status(500).send('<h1>500</h1><p>Something went wrong.</p>' + (process.env.DEBUG_ERRORS ? '<pre>' + esc(e && e.message) + '</pre>' : '<p>Owner: set DEBUG_ERRORS=1 to see the cause, or check the server logs.</p>')); });

ready = init();
ready.catch(e => { console.error(e); if (!VERCEL) process.exit(1); });
if (!VERCEL && require.main === module) ready.then(() => app.listen(PORT, '0.0.0.0', () => console.log('APEX on ' + PORT)));
module.exports = app; // Vercel uses this export
