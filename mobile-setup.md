# Mobile Hosting Setup Guide

## Option A: Replit Deployment (Recommended)
1. Click "Deploy" in Replit
2. Share the deployment URL with your spare phone
3. Host creates room, guests join with code
4. Works anywhere with internet connection

## Option B: Android Termux Setup (Advanced)
For completely offline mobile hosting:

### Prerequisites
- Install Termux from F-Droid (not Google Play)
- Spare Android phone with at least 2GB RAM

### Setup Steps
1. Install Termux and required packages:
```bash
pkg update && pkg upgrade
pkg install nodejs npm git
```

2. Clone and setup the project:
```bash
git clone [your-repo-url]
cd music-queue-app
npm install
```

3. Create music directory and add files:
```bash
mkdir songs
# Transfer music files to ~/songs/ directory
```

4. Start the server:
```bash
npm run build
npm start
```

5. Find your phone's IP address:
```bash
ifconfig wlan0
```

6. Access from other devices:
```
http://[PHONE_IP]:5000
```

### Mobile Hotspot Setup
1. Enable mobile hotspot on host phone
2. Connect guest devices to the hotspot
3. Access via http://192.168.43.1:5000 (typical hotspot IP)

## Benefits of Each Approach

### Replit Deployment:
- ✅ Works anywhere with internet
- ✅ No technical setup required
- ✅ Automatic updates and scaling
- ❌ Requires internet connection

### Termux Setup:
- ✅ Completely offline operation
- ✅ Full control over music files
- ✅ Works in remote locations
- ❌ Requires technical knowledge
- ❌ Manual setup and maintenance

## Recommended Workflow
1. Use Replit deployment for most situations
2. Use Termux setup for camping, remote locations, or privacy