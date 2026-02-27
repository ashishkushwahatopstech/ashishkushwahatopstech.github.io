import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("gym.db");
const JWT_SECRET = "gym-secret-key-123";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT CHECK(role IN ('admin', 'member')),
    theme_color TEXT DEFAULT '#ef4444'
  );

  CREATE TABLE IF NOT EXISTS plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    price REAL,
    duration_months INTEGER,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    full_name TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    photo_url TEXT,
    weight REAL,
    height REAL,
    plan_id INTEGER,
    start_date TEXT,
    expiry_date TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(plan_id) REFERENCES plans(id)
  );
`);

// Ensure columns exist for existing databases
try { db.exec("ALTER TABLE members ADD COLUMN weight REAL"); } catch (e) {}
try { db.exec("ALTER TABLE members ADD COLUMN height REAL"); } catch (e) {}
try { db.exec("ALTER TABLE members ADD COLUMN download_count INTEGER DEFAULT 0"); } catch (e) {}
try { db.exec("ALTER TABLE users ADD COLUMN theme_color TEXT DEFAULT '#ef4444'"); } catch (e) {}

db.exec(`
  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER,
    amount REAL,
    date TEXT,
    status TEXT,
    FOREIGN KEY(member_id) REFERENCES members(id)
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER,
    date TEXT,
    time TEXT,
    status TEXT,
    verified INTEGER DEFAULT 0,
    FOREIGN KEY(member_id) REFERENCES members(id)
  );

  CREATE TABLE IF NOT EXISTS gym_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT,
    contact TEXT,
    address TEXT,
    email TEXT,
    whatsapp TEXT
  );

  CREATE TABLE IF NOT EXISTS gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT,
    caption TEXT
  );
`);

// Seed Admin, default plans, and settings
const seed = () => {
  const admin = db.prepare("SELECT * FROM users WHERE username = ?").get("admin");
  if (!admin) {
    const hashedPassword = bcrypt.hashSync("admin123", 10);
    db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run("admin", hashedPassword, "admin");
  }

  const settings = db.prepare("SELECT * FROM gym_settings WHERE id = 1").get();
  if (!settings) {
    db.prepare("INSERT INTO gym_settings (id, name, contact, address, email, whatsapp) VALUES (1, ?, ?, ?, ?, ?)").run(
      "Goman's GYM", "+91 1234567890", "123 Fitness Street, Gym City", "info@gomansgym.com", "911234567890"
    );
  }

  const planCount = db.prepare("SELECT COUNT(*) as count FROM plans").get() as { count: number };
  if (planCount.count === 0) {
    const plans = [
      { name: "Monthly Basic", price: 1500, duration: 1, desc: "Access to gym floor" },
      { name: "Quarterly Pro", price: 4000, duration: 3, desc: "Gym + Cardio" },
      { name: "Yearly Elite", price: 12000, duration: 12, desc: "Full access + Personal Trainer" }
    ];
    const insertPlan = db.prepare("INSERT INTO plans (name, price, duration_months, description) VALUES (?, ?, ?, ?)");
    plans.forEach(p => insertPlan.run(p.name, p.price, p.duration, p.desc));
  }
};
seed();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // Auth Routes
  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username) as any;
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  });

  // Admin Routes
  app.get("/api/admin/stats", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    
    const totalMembers = db.prepare("SELECT COUNT(*) as count FROM members").get() as any;
    const activeMembers = db.prepare("SELECT COUNT(*) as count FROM members WHERE expiry_date >= date('now')").get() as any;
    const expiredMembers = db.prepare("SELECT COUNT(*) as count FROM members WHERE expiry_date < date('now')").get() as any;
    const todayAttendance = db.prepare("SELECT COUNT(*) as count FROM attendance WHERE date = date('now')").get() as any;
    const totalRevenue = db.prepare("SELECT SUM(amount) as sum FROM payments").get() as any;
    
    // Monthly revenue for chart
    const monthlyRevenue = db.prepare(`
      SELECT strftime('%Y-%m', date) as month, SUM(amount) as total 
      FROM payments 
      GROUP BY month 
      ORDER BY month DESC 
      LIMIT 6
    `).all();

    res.json({
      totalMembers: totalMembers.count,
      activeMembers: activeMembers.count,
      expiredMembers: expiredMembers.count,
      todayAttendance: todayAttendance.count,
      totalRevenue: totalRevenue.sum || 0,
      monthlyRevenue: monthlyRevenue.reverse()
    });
  });

  // Gym Settings Routes
  app.get("/api/public/settings", (req, res) => {
    const settings = db.prepare("SELECT * FROM gym_settings WHERE id = 1").get();
    res.json(settings);
  });

  app.put("/api/admin/settings", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const { name, contact, address, email, whatsapp } = req.body;
    db.prepare("UPDATE gym_settings SET name = ?, contact = ?, address = ?, email = ?, whatsapp = ? WHERE id = 1")
      .run(name, contact, address, email, whatsapp);
    res.json({ success: true });
  });

  // Gallery Routes
  app.get("/api/public/gallery", (req, res) => {
    const images = db.prepare("SELECT * FROM gallery").all();
    res.json(images);
  });

  app.post("/api/admin/gallery", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const { url, caption } = req.body;
    db.prepare("INSERT INTO gallery (url, caption) VALUES (?, ?)").run(url, caption);
    res.json({ success: true });
  });

  app.delete("/api/admin/gallery/:id", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    db.prepare("DELETE FROM gallery WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Plans Management
  app.post("/api/admin/plans", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const { name, price, duration_months, description } = req.body;
    db.prepare("INSERT INTO plans (name, price, duration_months, description) VALUES (?, ?, ?, ?)")
      .run(name, price, duration_months, description);
    res.json({ success: true });
  });

  app.delete("/api/admin/plans/:id", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    db.prepare("DELETE FROM plans WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/admin/members", authenticate, (req: any, res) => {
    const members = db.prepare(`
      SELECT m.*, p.name as plan_name 
      FROM members m 
      LEFT JOIN plans p ON m.plan_id = p.id
    `).all();
    res.json(members);
  });

  app.post("/api/admin/members", authenticate, (req: any, res) => {
    const { full_name, phone, email, address, photo_url, weight, height, plan_id, start_date, username, password, payment_amount, payment_status } = req.body;
    
    // Create user first
    const hashedPassword = bcrypt.hashSync(password, 10);
    const userResult = db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run(username, hashedPassword, "member");
    const userId = userResult.lastInsertRowid;

    // Calculate expiry based on plan
    const plan = db.prepare("SELECT duration_months, price FROM plans WHERE id = ?").get(plan_id) as any;
    const startDate = new Date(start_date);
    const expiryDate = new Date(startDate);
    expiryDate.setMonth(expiryDate.getMonth() + plan.duration_months);
    const expiryDateStr = expiryDate.toISOString().split('T')[0];

    const memberResult = db.prepare(`
      INSERT INTO members (user_id, full_name, phone, email, address, photo_url, weight, height, plan_id, start_date, expiry_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(userId, full_name, phone, email, address, photo_url, weight || null, height || null, plan_id, start_date, expiryDateStr);
    
    const memberId = memberResult.lastInsertRowid;

    // Record initial payment
    const amount = payment_amount || plan.price;
    const status = payment_status || 'paid';
    db.prepare("INSERT INTO payments (member_id, amount, date, status) VALUES (?, ?, ?, ?)").run(memberId, amount, start_date, status);

    res.json({ success: true });
  });

  app.get("/api/admin/plans", authenticate, (req, res) => {
    const plans = db.prepare("SELECT * FROM plans").all();
    res.json(plans);
  });

  app.post("/api/admin/payments", authenticate, (req, res) => {
    const { member_id, amount, date, status } = req.body;
    db.prepare("INSERT INTO payments (member_id, amount, date, status) VALUES (?, ?, ?, ?)").run(member_id, amount, date, status);
    res.json({ success: true });
  });

  app.get("/api/admin/payments", authenticate, (req, res) => {
    const payments = db.prepare(`
      SELECT pay.*, m.full_name as member_name 
      FROM payments pay 
      JOIN members m ON pay.member_id = m.id
    `).all();
    res.json(payments);
  });

  app.post("/api/admin/attendance", authenticate, (req, res) => {
    const { member_id, date, status } = req.body;
    db.prepare("INSERT INTO attendance (member_id, date, status) VALUES (?, ?, ?, ?)").run(member_id, date, status);
    res.json({ success: true });
  });

  app.get("/api/admin/attendance", authenticate, (req, res) => {
    const attendance = db.prepare(`
      SELECT att.*, m.full_name as member_name 
      FROM attendance att 
      JOIN members m ON att.member_id = m.id
      ORDER BY att.date DESC, att.time DESC
    `).all();
    res.json(attendance);
  });

  app.delete("/api/admin/attendance/:id", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    db.prepare("DELETE FROM attendance WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.put("/api/admin/attendance/verify/:id", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    db.prepare("UPDATE attendance SET verified = 1 WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Member Routes
  app.get("/api/member/profile", authenticate, (req: any, res) => {
    const member = db.prepare(`
      SELECT m.*, p.name as plan_name, p.price as plan_price, u.theme_color, u.username
      FROM members m 
      JOIN plans p ON m.plan_id = p.id 
      JOIN users u ON m.user_id = u.id
      WHERE m.user_id = ?
    `).get(req.user.id);
    res.json(member);
  });

  app.post("/api/member/download-id", authenticate, (req: any, res) => {
    db.prepare("UPDATE members SET download_count = download_count + 1 WHERE user_id = ?").run(req.user.id);
    const member = db.prepare("SELECT download_count FROM members WHERE user_id = ?").get(req.user.id);
    res.json(member);
  });

  app.get("/api/admin/members", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const members = db.prepare(`
      SELECT m.*, p.name as plan_name, u.username
      FROM members m 
      JOIN plans p ON m.plan_id = p.id
      JOIN users u ON m.user_id = u.id
    `).all();
    res.json(members);
  });

  app.post("/api/admin/download-id/:id", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    db.prepare("UPDATE members SET download_count = download_count + 1 WHERE id = ?").run(req.params.id);
    const member = db.prepare("SELECT download_count FROM members WHERE id = ?").get(req.params.id);
    res.json(member);
  });
  app.put("/api/member/profile", authenticate, (req: any, res) => {
    const { full_name, email, address, photo_url, weight, height, theme_color } = req.body;
    
    db.prepare(`
      UPDATE members 
      SET full_name = ?, email = ?, address = ?, photo_url = ?, weight = ?, height = ?
      WHERE user_id = ?
    `).run(full_name, email, address, photo_url, weight, height, req.user.id);

    if (theme_color) {
      db.prepare("UPDATE users SET theme_color = ? WHERE id = ?").run(theme_color, req.user.id);
    }

    res.json({ success: true });
  });

  app.put("/api/user/theme", authenticate, (req: any, res) => {
    const { theme_color } = req.body;
    db.prepare("UPDATE users SET theme_color = ? WHERE id = ?").run(theme_color, req.user.id);
    res.json({ success: true });
  });

  app.post("/api/member/checkin", authenticate, (req: any, res) => {
    try {
      const member = db.prepare("SELECT id FROM members WHERE user_id = ?").get(req.user.id) as any;
      if (!member) {
        return res.status(404).json({ error: "Member profile not found" });
      }

      const date = new Date().toISOString().split('T')[0];
      const time = new Date().toLocaleTimeString('en-US', { hour12: false });
      
      // Check if already checked in today
      const existing = db.prepare("SELECT * FROM attendance WHERE member_id = ? AND date = ?").get(member.id, date);
      if (existing) {
        return res.status(400).json({ error: "Already checked in today" });
      }

      db.prepare("INSERT INTO attendance (member_id, date, time, status, verified) VALUES (?, ?, ?, 'present', 0)")
        .run(member.id, date, time);
      res.json({ success: true });
    } catch (err) {
      console.error("Check-in error:", err);
      res.status(500).json({ error: "Internal server error during check-in" });
    }
  });

  app.get("/api/member/payments", authenticate, (req: any, res) => {
    const member = db.prepare("SELECT id FROM members WHERE user_id = ?").get(req.user.id) as any;
    const payments = db.prepare("SELECT * FROM payments WHERE member_id = ?").all(member.id);
    res.json(payments);
  });

  app.get("/api/member/attendance", authenticate, (req: any, res) => {
    const member = db.prepare("SELECT id FROM members WHERE user_id = ?").get(req.user.id) as any;
    const attendance = db.prepare("SELECT * FROM attendance WHERE member_id = ? ORDER BY date DESC, time DESC").all(member.id);
    res.json(attendance);
  });

  // Public Routes
  app.get("/api/public/plans", (req, res) => {
    const plans = db.prepare("SELECT * FROM plans").all();
    res.json(plans);
  });

  app.delete("/api/admin/members/:id", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const member = db.prepare("SELECT user_id FROM members WHERE id = ?").get(req.params.id) as any;
    if (member) {
      db.prepare("DELETE FROM attendance WHERE member_id = ?").run(req.params.id);
      db.prepare("DELETE FROM payments WHERE member_id = ?").run(req.params.id);
      db.prepare("DELETE FROM members WHERE id = ?").run(req.params.id);
      db.prepare("DELETE FROM users WHERE id = ?").run(member.user_id);
    }
    res.json({ success: true });
  });

  app.post("/api/admin/mark-attendance", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const { member_id, status } = req.body;
    const date = new Date().toISOString().split('T')[0];
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    
    // Check if already marked
    const existing = db.prepare("SELECT * FROM attendance WHERE member_id = ? AND date = ?").get(member_id, date);
    if (existing) {
      db.prepare("UPDATE attendance SET status = ?, time = ?, verified = 1 WHERE id = ?").run(status, time, (existing as any).id);
    } else {
      db.prepare("INSERT INTO attendance (member_id, date, time, status, verified) VALUES (?, ?, ?, ?, 1)").run(member_id, date, time, status);
    }
    res.json({ success: true });
  });

  app.put("/api/admin/members/:id", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const { full_name, phone, email, address, photo_url, plan_id, start_date, expiry_date } = req.body;
    db.prepare(`
      UPDATE members 
      SET full_name = ?, phone = ?, email = ?, address = ?, photo_url = ?, plan_id = ?, start_date = ?, expiry_date = ?
      WHERE id = ?
    `).run(full_name, phone, email, address, photo_url, plan_id, start_date, expiry_date, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/admin/expiring-soon", authenticate, (req: any, res) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const members = db.prepare(`
      SELECT m.*, p.name as plan_name 
      FROM members m 
      LEFT JOIN plans p ON m.plan_id = p.id
      WHERE expiry_date >= date('now') AND expiry_date <= date('now', '+3 days')
    `).all();
    res.json(members);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
