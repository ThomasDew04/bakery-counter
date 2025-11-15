import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'bakery-data.json');
const LOGBOOK_FILE = path.join(__dirname, 'bakery-logbook.json');

// Middleware
app.use(cors());
app.use(express.json());

// Helper function to get today's date string (YYYY-MM-DD)
function getTodayDateString() {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

// Helper function to format date for display (DD-MM-YYYY)
function formatDate(dateString) {
  const [year, month, day] = dateString.split('-');
  return `${day}-${month}-${year}`;
}

// Load or initialize logbook
function loadLogbook() {
  if (!fs.existsSync(LOGBOOK_FILE)) {
    return {};
  }
  try {
    return JSON.parse(fs.readFileSync(LOGBOOK_FILE, 'utf8'));
  } catch (error) {
    return {};
  }
}

// Save entry to logbook (one per day)
function saveToLogbook(items) {
  const logbook = loadLogbook();
  const today = getTodayDateString();
  const timestamp = new Date().toLocaleString('nl-NL');
  
  // Calculate total
  const total = items.reduce((sum, item) => sum + item.count, 0);
  
  // Create or update today's entry
  logbook[today] = {
    date: formatDate(today),
    timestamp,
    items: items.map(item => ({
      name: item.name,
      count: item.count
    })),
    total
  };
  
  fs.writeFileSync(LOGBOOK_FILE, JSON.stringify(logbook, null, 2));
  return logbook[today];
}

// Initialize data file if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
  const initialData = {
    items: [
      { id: 'croissants', name: '🥐 Croissants', count: 0 },
      { id: 'butterCookies', name: '🧈 Boterkoeken', count: 0 },
      { id: 'chocolateCookies', name: '🍪 Chocoladekoeken', count: 0 },
      { id: 'bread', name: '🍞 Brood', count: 0 },
      { id: 'donuts', name: '🍩 Donuts', count: 0 },
      { id: 'muffins', name: '🧁 Muffins', count: 0 },
      { id: 'cookies', name: '🍪 Koekjes', count: 0 },
      { id: 'cake', name: '🎂 Taart', count: 0 },
      { id: 'baguette', name: '🥖 Stokbrood', count: 0 },
      { id: 'sandwich', name: '� Sandwiches', count: 0 },
      { id: 'pistolets', name: '� Pistolets', count: 0 },
    ],
    lastUpdated: Date.now()
  };
  fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
}

// Get current data
app.get('/api/data', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read data' });
  }
});

// Update data
app.post('/api/data', (req, res) => {
  try {
    const newData = {
      ...req.body,
      lastUpdated: Date.now()
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(newData, null, 2));
    res.json({ success: true, data: newData });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save data' });
  }
});

// Reset all counters
app.post('/api/reset', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    data.items = data.items.map(item => ({ ...item, count: 0 }));
    data.lastUpdated = Date.now();
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reset data' });
  }
});

// Save to logbook (called when downloading)
app.post('/api/logbook/save', (req, res) => {
  try {
    const { items } = req.body;
    const logEntry = saveToLogbook(items);
    res.json({ success: true, entry: logEntry });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save to logbook' });
  }
});

// Get logbook entries
app.get('/api/logbook', (req, res) => {
  try {
    const logbook = loadLogbook();
    // Convert to array and sort by date (newest first)
    const entries = Object.entries(logbook)
      .map(([dateKey, entry]) => ({ dateKey, ...entry }))
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
    res.json({ entries });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load logbook' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Bakery Counter Server running on http://localhost:${PORT}`);
  console.log(`📱 Access from your phone using: http://[YOUR-PC-IP]:${PORT}`);
  console.log(`💾 Data stored in: ${DATA_FILE}`);
  console.log(`📖 Logbook stored in: ${LOGBOOK_FILE}`);
});
