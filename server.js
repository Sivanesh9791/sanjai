// ============================================================
//  EcoTrack — Waste Management System  |  Node.js Backend
//  server.js
// ============================================================

const express    = require('express');
const cors       = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
const path       = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve the frontend HTML from /frontend folder
app.use(express.static(path.join(__dirname, '../frontend')));

// ─── In-Memory Database (replace with real DB in production) ──
let wasteRecords = [
  { id:'WR-001', date:'2025-03-24', dept:'IT Department', cat:'E-Waste',    qty:12.5, disposal:'Third-party Pickup', status:'done',   employeeName:'Rajan Kumar',  employeeId:'EMP-042', priority:'normal', notes:'' },
  { id:'WR-002', date:'2025-03-24', dept:'Cafeteria',     cat:'Organic',    qty:28.0, disposal:'Composting',         status:'pend',   employeeName:'Priya Sharma', employeeId:'EMP-018', priority:'normal', notes:'Daily kitchen waste' },
  { id:'WR-003', date:'2025-03-23', dept:'R&D Lab',       cat:'Hazardous',  qty:8.2,  disposal:'Incineration',       status:'high',   employeeName:'Aisha Bose',   employeeId:'EMP-031', priority:'high',   notes:'Chemical solvents — handle with care' },
  { id:'WR-004', date:'2025-03-23', dept:'Operations',    cat:'Recyclable', qty:45.0, disposal:'Recycling Bin',      status:'done',   employeeName:'Suresh Nair',  employeeId:'EMP-055', priority:'normal', notes:'' },
  { id:'WR-005', date:'2025-03-22', dept:'HR & Admin',    cat:'General',    qty:5.5,  disposal:'Landfill',           status:'done',   employeeName:'Meena Patel',  employeeId:'EMP-009', priority:'low',    notes:'' },
  { id:'WR-006', date:'2025-03-22', dept:'Warehouse',     cat:'Recyclable', qty:62.0, disposal:'Recycling Bin',      status:'pend',   employeeName:'Arun Das',     employeeId:'EMP-067', priority:'normal', notes:'Cardboard boxes from shipment' },
  { id:'WR-007', date:'2025-03-21', dept:'Finance',       cat:'General',    qty:3.1,  disposal:'Landfill',           status:'done',   employeeName:'Kavya Iyer',   employeeId:'EMP-022', priority:'low',    notes:'' },
  { id:'WR-008', date:'2025-03-21', dept:'Marketing',     cat:'Recyclable', qty:9.0,  disposal:'Recycling Bin',      status:'done',   employeeName:'Vikram Singh', employeeId:'EMP-038', priority:'normal', notes:'' },
];

let settings = {
  orgName: 'EcoTech Solutions Pvt. Ltd.',
  industry: 'Technology',
  employees: 350,
  monthlyTarget: 4000
};

// ─── Helper: next record ID ────────────────────────────────────
function nextRecordId() {
  const nums = wasteRecords.map(r => parseInt(r.id.replace('WR-', ''), 10));
  const max  = nums.length ? Math.max(...nums) : 0;
  return 'WR-' + String(max + 1).padStart(3, '0');
}

// ─── Helper: compute dashboard stats ──────────────────────────
function computeStats() {
  const total    = wasteRecords.reduce((s, r) => s + r.qty, 0);
  const recycled = wasteRecords
    .filter(r => ['Recycling Bin','Composting'].includes(r.disposal))
    .reduce((s, r) => s + r.qty, 0);
  const recycleRate = total > 0 ? Math.round((recycled / total) * 100) : 0;
  const critical    = wasteRecords.filter(r => r.status === 'high').length;

  // Weekly breakdown (last 7 days)
  const weekly = {};
  const today  = new Date();
  for (let i = 6; i >= 0; i--) {
    const d   = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    weekly[key] = 0;
  }
  wasteRecords.forEach(r => {
    if (weekly[r.date] !== undefined) weekly[r.date] += r.qty;
  });

  // Department breakdown
  const deptMap = {};
  wasteRecords.forEach(r => {
    deptMap[r.dept] = (deptMap[r.dept] || 0) + r.qty;
  });
  const byDept = Object.entries(deptMap)
    .map(([dept, qty]) => ({ dept, qty }))
    .sort((a, b) => b.qty - a.qty);

  // Category breakdown
  const catMap = {};
  wasteRecords.forEach(r => {
    catMap[r.cat] = (catMap[r.cat] || 0) + r.qty;
  });
  const byCategory = Object.entries(catMap)
    .map(([cat, qty]) => ({ cat, qty }));

  return {
    totalWaste: Math.round(total * 10) / 10,
    recycleRate,
    criticalCount: critical,
    activeDepts: Object.keys(deptMap).length,
    weekly,
    byDept,
    byCategory
  };
}

// ════════════════════════════════════════════════════════════════
//  ROUTES
// ════════════════════════════════════════════════════════════════

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Dashboard stats ───────────────────────────────────────────
app.get('/api/dashboard', (req, res) => {
  res.json({ success: true, data: computeStats() });
});

// ── GET all waste records (with optional filters) ─────────────
app.get('/api/records', (req, res) => {
  let data = [...wasteRecords];
  const { dept, status, cat, search } = req.query;

  if (dept)   data = data.filter(r => r.dept   === dept);
  if (status) data = data.filter(r => r.status === status);
  if (cat)    data = data.filter(r => r.cat    === cat);
  if (search) {
    const q = search.toLowerCase();
    data = data.filter(r =>
      Object.values(r).join(' ').toLowerCase().includes(q)
    );
  }

  res.json({ success: true, count: data.length, data });
});

// ── GET a single record by ID ─────────────────────────────────
app.get('/api/records/:id', (req, res) => {
  const record = wasteRecords.find(r => r.id === req.params.id);
  if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
  res.json({ success: true, data: record });
});

// ── POST — create new waste record ───────────────────────────
app.post('/api/records', (req, res) => {
  const { employeeName, employeeId, dept, cat, qty, disposal, date, priority, notes } = req.body;

  // Validation
  if (!employeeName || !dept || !cat || !qty) {
    return res.status(400).json({
      success: false,
      message: 'Required fields missing: employeeName, dept, cat, qty'
    });
  }

  const newRecord = {
    id:           nextRecordId(),
    date:         date || new Date().toISOString().split('T')[0],
    dept,
    cat,
    qty:          parseFloat(qty),
    disposal:     disposal || 'Landfill',
    status:       priority === 'high' ? 'high' : 'pend',
    employeeName: employeeName.trim(),
    employeeId:   employeeId || '',
    priority:     priority   || 'normal',
    notes:        notes      || ''
  };

  wasteRecords.unshift(newRecord);
  res.status(201).json({ success: true, message: 'Waste record created', data: newRecord });
});

// ── PUT — update a record ─────────────────────────────────────
app.put('/api/records/:id', (req, res) => {
  const idx = wasteRecords.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Record not found' });

  const allowed = ['dept','cat','qty','disposal','status','priority','notes','date'];
  const updates = {};
  allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
  if (updates.qty) updates.qty = parseFloat(updates.qty);

  wasteRecords[idx] = { ...wasteRecords[idx], ...updates };
  res.json({ success: true, message: 'Record updated', data: wasteRecords[idx] });
});

// ── DELETE — remove a record ───────────────────────────────────
app.delete('/api/records/:id', (req, res) => {
  const idx = wasteRecords.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Record not found' });

  wasteRecords.splice(idx, 1);
  res.json({ success: true, message: `Record ${req.params.id} deleted` });
});

// ── GET settings ───────────────────────────────────────────────
app.get('/api/settings', (req, res) => {
  res.json({ success: true, data: settings });
});

// ── PUT settings ───────────────────────────────────────────────
app.put('/api/settings', (req, res) => {
  const { orgName, industry, employees, monthlyTarget } = req.body;
  if (orgName)       settings.orgName       = orgName;
  if (industry)      settings.industry      = industry;
  if (employees)     settings.employees     = parseInt(employees);
  if (monthlyTarget) settings.monthlyTarget = parseInt(monthlyTarget);
  res.json({ success: true, message: 'Settings saved', data: settings });
});

// ── GET alerts (derived from records) ─────────────────────────
app.get('/api/alerts', (req, res) => {
  const alerts = [];
  const critical = wasteRecords.filter(r => r.status === 'high');
  const pending  = wasteRecords.filter(r => r.status === 'pend');
  const stats    = computeStats();

  if (critical.length > 0) {
    alerts.push({
      type: 'critical',
      level: 'red',
      title: `${critical.length} Critical Waste Disposal Alert${critical.length > 1 ? 's' : ''}`,
      message: `Hazardous/critical records require immediate attention: ${critical.map(r => r.id).join(', ')}`,
      timestamp: new Date().toISOString()
    });
  }
  if (pending.length > 3) {
    alerts.push({
      type: 'warning',
      level: 'yellow',
      title: `${pending.length} Pending Disposals`,
      message: 'Several waste entries are awaiting disposal confirmation.',
      timestamp: new Date().toISOString()
    });
  }
  if (stats.totalWaste > settings.monthlyTarget) {
    alerts.push({
      type: 'warning',
      level: 'yellow',
      title: 'Monthly Waste Target Exceeded',
      message: `Current waste (${stats.totalWaste} kg) exceeds the ${settings.monthlyTarget} kg monthly target.`,
      timestamp: new Date().toISOString()
    });
  }
  if (stats.recycleRate >= 65) {
    alerts.push({
      type: 'success',
      level: 'green',
      title: 'Recycling Target Achieved!',
      message: `Current recycling rate is ${stats.recycleRate}% — above the 65% benchmark. Great work!`,
      timestamp: new Date().toISOString()
    });
  }

  res.json({ success: true, count: alerts.length, data: alerts });
});

// ── Fallback: serve frontend for all non-API routes ───────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ─── Start Server ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('  🌿  EcoTrack Backend Running');
  console.log(`  🚀  http://localhost:${PORT}`);
  console.log(`  📡  API Base: http://localhost:${PORT}/api`);
  console.log('');
});

module.exports = app;
