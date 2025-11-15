# 🥐 Bakkerij Teller - Synced Version

A beautiful glassmorphic bakery counter app that syncs between devices on your local network!

## ✨ Features

- 🔄 **Real-time sync** between PC and phone
- 💎 Glassmorphic design
- 📱 Fully responsive
- 💾 Data persisted to file
- 🌐 Works on local network

## 🚀 How to Use

### Step 1: Start the app

```bash
npm run dev:full
```

This will start both the backend server (port 3001) and frontend (port 5173).

Alternatively, you can run them separately:

```bash
# Terminal 1
npm run server

# Terminal 2
npm run dev
```

### Step 2: Find your PC's IP address

**On Windows (PowerShell):**
```powershell
ipconfig
```

Look for "IPv4 Address" under your WiFi/Ethernet adapter (e.g., `192.168.1.100`)

### Step 3: Access from your phone

Make sure your phone is on the **same WiFi network** as your PC.

Then open your phone's browser and go to:
```
http://[YOUR-PC-IP]:5173
```

For example: `http://192.168.1.100:5173`

### Step 4: Use the app!

Any changes you make on your phone will sync to your PC (and vice versa) within 2 seconds! 🎉

## 📡 How it Works

- Backend server runs on port **3001** (saves data to `bakery-data.json`)
- Frontend runs on port **5173** (Vite dev server)
- App polls server every 2 seconds for updates
- Status indicator shows if you're connected (🟢 Online / 🔴 Offline)

## 🔥 Tips

- Keep both terminal windows open while using the app
- The status indicator will turn green when connected to the server
- Data is saved in `bakery-data.json` - you can check this file to see the data
- If the server crashes, just restart it with `npm run server`

## 🛠️ Troubleshooting

**Can't connect from phone?**
- Make sure both devices are on the same WiFi
- Check your PC's firewall settings (allow port 3001 and 5173)
- Verify the IP address is correct

**Status shows offline?**
- Make sure the server is running (`npm run server`)
- Check if port 3001 is not blocked by firewall

## 📦 Data File

All counter data is saved in `bakery-data.json` in the project root. You can:
- Backup this file
- Edit it manually
- Share it with others
