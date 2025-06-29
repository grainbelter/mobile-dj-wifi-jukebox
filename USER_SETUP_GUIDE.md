# Mobile DJ - User Setup Guide

## Setting Up Your Android Phone as a Music Server

This guide shows how to install and set up the Mobile DJ app on your Android phone to host music for others to enjoy.

## Step 1: Download the Mobile DJ App

### Option A: From Google Play Store (When Available)
1. Open **Google Play Store** on your Android phone
2. Search for "Mobile DJ WiFi Jukebox"
3. Tap **Install**
4. Wait for download to complete

### Option B: Direct APK Download (Sideloading)
1. **Enable Unknown Sources**:
   - Go to **Settings** → **Security** (or **Privacy**)
   - Find **Unknown Sources** or **Install Unknown Apps**
   - Enable for your browser or file manager

2. **Download APK File**:
   - Open your phone's web browser
   - Download the `app-release.apk` file from the provided link
   - File will appear in your **Downloads** folder

3. **Install APK**:
   - Open **File Manager** or **Downloads**
   - Tap on `app-release.apk`
   - Tap **Install** when prompted
   - Tap **Open** when installation completes

## Step 2: Prepare Your Music Collection

### Add Music Files to Your Phone
1. **Connect phone to computer** via USB cable
2. **Enable File Transfer** mode when prompted
3. **Navigate to Documents folder** on your phone
4. **Create Music folder** if it doesn't exist: `Documents/Music/`
5. **Copy your music files** into this folder

### Supported Audio Formats
- MP3 (most common)
- FLAC (high quality)
- M4A (iTunes format)
- OGG (open source)
- WAV (uncompressed)
- AAC (Apple/Android)

### File Organization Tips
- **Use clear filenames**: "Artist - Song Title.mp3"
- **Keep folder organized**: Group by artist or album if desired
- **Test file playback**: Ensure files play on your phone first

## Step 3: Launch the Mobile DJ App

### First Time Setup
1. **Open Mobile DJ app** from your app drawer
2. **Grant permissions** when prompted:
   - **Storage/Files**: Required to access your music
   - **Network**: Required to create WiFi server
   - **Location** (Android 10+): Required for WiFi network detection

### App Permissions Explained
- **Storage Access**: Lets app find your music files
- **Network Access**: Creates local server for guests to connect
- **Location Services**: Helps with WiFi network detection (no GPS tracking)

## Step 4: Choose Connection Method

Mobile DJ offers two ways to share music with guests:

### Option 1: WiFi Network Mode (Recommended)
**Best for:** Home parties, venues with reliable WiFi

**Setup:**
1. **Connect your phone to WiFi network**
2. **Tap "WiFi Network" connection mode**
3. **Start server** - guests join same WiFi network
4. **Better range and stability**

### Option 2: WiFi Hotspot Mode
**Best for:** Outdoor events, places without WiFi

**Setup:**
1. **Tap "WiFi Hotspot" connection mode**
2. **Start server** - app opens hotspot settings
3. **Enable WiFi hotspot** in system settings
4. **Share hotspot name and password** with guests

## Step 5: Start Your Music Server

### Create Your Room
1. **Select connection mode** (WiFi Network or Hotspot)
2. **Tap "Start Server"**
3. **Wait for music scanning** (may take 1-2 minutes for large collections)
4. **Your room code appears** (4-digit number like "1234")
5. **Your connection info displays**

### Share Connection Info

**WiFi Network Mode:**
- Share your **IP address** (like 192.168.1.100:8080) and **room code**
- Guests connect to same WiFi, then browse to your IP

**Hotspot Mode:**
- Share **WiFi hotspot name** (like "MobileDJ-Jukebox")
- Share **WiFi password** (like "music123")
- Share **room code** (4-digit number)
- Guests connect to your hotspot, then browse to 192.168.43.1:8080

### Guest Connection Methods
**Auto Discovery:** Guests use "Discover Jukebox" (WiFi network mode only)
**Manual Entry:** Guests type IP address and room code

## Step 6: Connect to Sound System

### Wired Connection (Recommended)
1. **Use 3.5mm audio cable** (headphone jack to AUX input)
2. **Connect phone to speakers/stereo**
3. **Set phone volume to 80-90%**
4. **Adjust speaker volume as needed**

### Bluetooth Connection
1. **Pair phone with Bluetooth speaker**
2. **Select speaker in phone's Bluetooth settings**
3. **Test audio playback**
4. **Note: Bluetooth may have slight delay**

### Sound System Tips
- **Use powered speakers** for best quality
- **Keep phone plugged in** to prevent battery drain
- **Test volume levels** before guests arrive
- **Have backup cable** in case of connection issues

## Step 6: Guest Instructions

### For Your Guests
Share these simple steps with people who want to add songs:

1. **Connect to same WiFi** as the host phone
2. **Open any web browser** (Chrome, Safari, Firefox, etc.)
3. **Two connection options**:
   
   **Option A - Auto Discovery:**
   - Go to the host's IP address (you'll provide this)
   - Use "Discover Jukebox" button
   - Select your music server
   
   **Option B - Manual Entry:**
   - Go to the host's IP address (like 192.168.1.100:8080)
   - Enter the 4-digit room code
   
4. **Browse music library**
5. **Add songs to queue**
6. **Vote on songs** (optional)

### Guest Device Compatibility
- **Any smartphone** (iPhone, Android)
- **Tablets** (iPad, Android tablets)
- **Laptops/computers** (Windows, Mac, Chromebook)
- **Smart TVs** with web browsers

## Troubleshooting

### App Won't Install
- **Check Android version**: Requires Android 7.0+
- **Free up storage space**: Need at least 100MB available
- **Restart phone** and try again
- **Re-download APK** if file seems corrupted

### Music Not Found
- **Check folder location**: Must be in `Documents/Music/`
- **Verify file formats**: Use MP3, FLAC, M4A, OGG, WAV, AAC
- **Restart app** to re-scan music library
- **Check file permissions**: Ensure files aren't protected

### Guests Can't Connect
- **Verify same WiFi**: Host and guests must use same network
- **Check IP address**: Make sure you're sharing correct address
- **Try manual connection**: Use IP:Port format (192.168.1.100:8080)
- **Restart WiFi router** if problems persist
- **Disable VPN** on guest devices

### Audio Issues
- **Check cable connections**: Ensure 3.5mm cable is fully inserted
- **Test with headphones**: Verify phone audio works
- **Adjust volume levels**: Phone volume and speaker volume
- **Try different audio cable**: Cable might be faulty

### Performance Issues
- **Keep phone plugged in**: Prevents battery optimization from stopping app
- **Close other apps**: Free up phone's memory
- **Use 2.4GHz WiFi**: Better range than 5GHz for large areas
- **Move closer to router**: Improve WiFi signal strength

## Pro Tips

### For Best Experience
- **Charge phone fully** before the event
- **Keep charger connected** during use
- **Test setup beforehand** with a friend
- **Have backup music** on another device
- **Create WiFi hotspot** if venue WiFi is unreliable

### Managing the Queue
- **Monitor song requests** through the host interface
- **Skip inappropriate songs** if needed
- **Clear queue** to start fresh
- **Add your own songs** to keep music flowing

### Party Mode Tips
- **Announce room code** to the group
- **Post IP address** where people can see it
- **Encourage voting** on songs
- **Take song requests** verbally as backup

## Security Notes

### Keeping Your Setup Safe
- **Use private WiFi** when possible
- **Don't share room code publicly** online
- **Close app** when event is over
- **Monitor connected guests** count
- **Restart app** if behavior seems unusual

Your Mobile DJ app is now ready to turn any gathering into a collaborative music experience!

## Need Help?

If you encounter issues not covered in this guide:
1. **Restart the app** and try again
2. **Check WiFi connection** is working properly
3. **Verify music files** are in correct format and location
4. **Try with just one guest** to isolate the problem
5. **Restart your phone** if app becomes unresponsive