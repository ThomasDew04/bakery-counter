import { useState, useEffect } from 'react'
import './App.css'

interface BakeryItem {
  id: string;
  name: string;
  count: number;
}

interface LogbookEntry {
  dateKey: string;
  date: string;
  timestamp: string;
  items: { name: string; count: number }[];
  total: number;
}

// Use window.location.hostname to work on both localhost and network
const API_URL = `http://${window.location.hostname}:3001/api`;

function App() {
  const [items, setItems] = useState<BakeryItem[]>([
    { id: 'croissants', name: '🥐 Croissants', count: 0 },
    { id: 'butterCookies', name: '🧈 Boterkoeken', count: 0 },
    { id: 'chocolateCookies', name: '🍪 Chocoladekoeken', count: 0 },
    { id: 'bread', name: '🍞 Brood', count: 0 },
    { id: 'donuts', name: '🍩 Donuts', count: 0 },
    { id: 'muffins', name: '🧁 Muffins', count: 0 },
    { id: 'cookies', name: '🍪 Koekjes', count: 0 },
    { id: 'cake', name: '🎂 Taart', count: 0 },
    { id: 'baguette', name: '🥖 Stokbrood', count: 0 },
    { id: 'sandwich', name: '🥪 Sandwiches', count: 0 },
    { id: 'pistolets', name: '🫓 Pistolets', count: 0 },
  ]);
  const [isOnline, setIsOnline] = useState(false);
  const [lastSync, setLastSync] = useState<number>(0);
  const [showLogbook, setShowLogbook] = useState(false);
  const [logbookEntries, setLogbookEntries] = useState<LogbookEntry[]>([]);

  // Fetch data from server
  const fetchData = async () => {
    try {
      const response = await fetch(`${API_URL}/data`);
      if (response.ok) {
        const data = await response.json();
        if (data.lastUpdated > lastSync) {
          setItems(data.items);
          setLastSync(data.lastUpdated);
        }
        setIsOnline(true);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
      setIsOnline(false);
    }
  };

  // Save data to server
  const saveData = async (newItems: BakeryItem[]) => {
    try {
      const response = await fetch(`${API_URL}/data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items: newItems }),
      });
      if (response.ok) {
        const data = await response.json();
        setLastSync(data.data.lastUpdated);
        setIsOnline(true);
      }
    } catch (error) {
      console.error('Failed to save data:', error);
      setIsOnline(false);
    }
  };

  // Poll for updates every 2 seconds
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, [lastSync]);

  const incrementCount = (id: string) => {
    const newItems = items.map(item => 
      item.id === id ? { ...item, count: item.count + 1 } : item
    );
    setItems(newItems);
    saveData(newItems);
  };

  const decrementCount = (id: string) => {
    const newItems = items.map(item => 
      item.id === id ? { ...item, count: Math.max(0, item.count - 1) } : item
    );
    setItems(newItems);
    saveData(newItems);
  };

  const resetAll = async () => {
    try {
      const response = await fetch(`${API_URL}/reset`, {
        method: 'POST',
      });
      if (response.ok) {
        const data = await response.json();
        setItems(data.data.items);
        setLastSync(data.data.lastUpdated);
        setIsOnline(true);
      }
    } catch (error) {
      console.error('Failed to reset data:', error);
      setIsOnline(false);
    }
  };

  const saveToFile = async () => {
    const date = new Date().toLocaleString('nl-NL');
    const content = `Bakkerij Teller - ${date}\n\n` +
      items.map(item => `${item.name}: ${item.count}`).join('\n') +
      `\n\nTotaal: ${items.reduce((sum, item) => sum + item.count, 0)}`;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bakkerij-teller-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);

    // Save to logbook (one entry per day)
    try {
      await fetch(`${API_URL}/logbook/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items }),
      });
    } catch (error) {
      console.error('Failed to save to logbook:', error);
    }
  };

  const fetchLogbook = async () => {
    try {
      const response = await fetch(`${API_URL}/logbook`);
      if (response.ok) {
        const data = await response.json();
        setLogbookEntries(data.entries);
        setShowLogbook(true);
      }
    } catch (error) {
      console.error('Failed to fetch logbook:', error);
    }
  };

  const totalCount = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="app">
      <header className="header">
        <h1>🥐 Bakkerij Teller</h1>
        <p className="subtitle">Houd bij hoeveel producten er besteld zijn</p>
        <div className="status-indicator">
          <span className={`status-dot ${isOnline ? 'online' : 'offline'}`}></span>
          <span className="status-text">{isOnline ? '🟢 Online - Synced' : '🔴 Offline'}</span>
        </div>
      </header>

      <div className="container">
        {!showLogbook ? (
          <>
            <div className="items-grid">
              {items.map(item => (
                <div key={item.id} className="item-card">
                  <h2 className="item-name">{item.name}</h2>
                  <div className="counter">
                    <button 
                      className="btn btn-decrement" 
                      onClick={() => decrementCount(item.id)}
                      disabled={item.count === 0}
                    >
                      −
                    </button>
                    <span className="count-display">{item.count}</span>
                    <button 
                      className="btn btn-increment" 
                      onClick={() => incrementCount(item.id)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="footer">
              <div className="total">
                <span className="total-label">Totaal:</span>
                <span className="total-count">{totalCount}</span>
              </div>
              <div className="actions">
                <button className="btn btn-reset" onClick={resetAll}>
                  Reset Alles
                </button>
                <button className="btn btn-save" onClick={saveToFile}>
                  💾 Opslaan als Bestand
                </button>
                <button className="btn btn-logbook" onClick={fetchLogbook}>
                  📖 Bekijk Logboek
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="logbook-view">
            <div className="logbook-header">
              <h2>📖 Logboek</h2>
              <button className="btn btn-back" onClick={() => setShowLogbook(false)}>
                ← Terug
              </button>
            </div>
            <div className="logbook-entries">
              {logbookEntries.length === 0 ? (
                <p className="no-entries">Nog geen logboek entries</p>
              ) : (
                logbookEntries.map((entry) => (
                  <div key={entry.dateKey} className="logbook-entry">
                    <div className="entry-header">
                      <h3>{entry.date}</h3>
                      <span className="entry-time">{entry.timestamp}</span>
                    </div>
                    <div className="entry-items">
                      {entry.items.map((item, idx) => (
                        <div key={idx} className="entry-item">
                          <span className="item-name">{item.name}</span>
                          <span className="item-count">{item.count}</span>
                        </div>
                      ))}
                    </div>
                    <div className="entry-total">
                      <strong>Totaal: {entry.total}</strong>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
