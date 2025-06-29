# Run Mobile DJ Server Locally

## The Issue
The Replit environment has network restrictions that prevent external device access. You need to run the server locally on your computer.

## Quick Solution

### Step 1: Download Project
1. **In Replit:** Click the three dots (⋯) → "Download as ZIP"
2. **Extract to your computer** (e.g., Desktop/MobileDJ)

### Step 2: Install Node.js
1. **Download Node.js** from: https://nodejs.org
2. **Install with default settings**
3. **Restart Command Prompt**

### Step 3: Run Local Server
1. **Open Command Prompt**
2. **Navigate to project folder:**
   ```bash
   cd "C:\Users\Dell\Desktop\MobileDJ"
   ```
3. **Install dependencies:**
   ```bash
   npm install
   ```
4. **Start server:**
   ```bash
   npm run dev
   ```

### Step 4: Test Connection
1. **Server should start on http://localhost:5000**
2. **Test on your computer:** http://localhost:5000
3. **Test from phone:** http://192.168.254.122:5000

## Alternative: Quick Test Setup

If you want to test immediately without full setup:

### Simple Static Server
1. **Download project as ZIP**
2. **Extract the client/public folder**
3. **Use any simple HTTP server** to serve the files
4. **Note:** This won't have full functionality but will show the interface

## Expected Results

Once running locally:
- **http://localhost:5000** → Mobile DJ interface
- **http://192.168.254.122:5000** → Same interface, accessible from phone
- **Both connection modes available** (WiFi Network & Hotspot)
- **Music library scanning** (from local files)
- **Real-time queue management**

## Troubleshooting

**Port already in use:**
```bash
npm run dev -- --port 3000
```
Then use http://192.168.254.122:3000

**Node.js not found:**
- Restart Command Prompt after Node.js installation
- Check: `node --version` and `npm --version`

**Still connection refused:**
- Check Windows Firewall (run fix-firewall.bat as admin)
- Try different port: `npm run dev -- --port 8080`

The local server will have full access to your network and allow phone connections for proper testing.