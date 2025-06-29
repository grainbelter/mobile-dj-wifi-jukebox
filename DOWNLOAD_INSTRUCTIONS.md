# Download and Setup Instructions

## Quick Setup on Your Computer

### Step 1: Download Project Files
1. **Download as ZIP** from Replit:
   - Click the three dots menu (⋯) in the file explorer
   - Select "Download as ZIP"
   - Extract to your computer

### Step 2: Install Android Studio
1. **Download Android Studio** from: https://developer.android.com/studio
2. **Install with default settings**
3. **Open Android Studio**

### Step 3: Open Project
1. **Open Android Studio**
2. **Click "Open"** (not "New Project")
3. **Navigate to extracted folder** → **Select the `android` folder**
4. **Wait for Gradle sync** to complete (may take 5-10 minutes first time)

### Step 4: Prepare Your Phone
1. **Enable Developer Options**:
   - Settings → About Phone → Tap "Build Number" 7 times
   - You'll see "You are now a developer!"

2. **Enable USB Debugging**:
   - Settings → Developer Options → USB Debugging → Enable
   - If prompted, allow USB debugging from your computer

3. **Connect via USB cable**

### Step 5: Install and Test
1. **In Android Studio**: Select your device from dropdown
2. **Click the green play button** (Run)
3. **App will install and launch** on your phone

## Alternative: Manual APK Build

If you prefer an APK file:

1. **In Android Studio**: Build → Build Bundle(s) / APK(s) → Build APK(s)
2. **Wait for build to complete**
3. **Click "locate"** to find APK file
4. **Transfer to phone** and install manually

## Test Music Setup

Create this folder structure on your phone:
```
Documents/
  Music/
    artist1-song1.mp3
    artist2-song2.mp3
    ...
```

Add 5-10 MP3 files for testing.

## Testing Process

1. **Open Mobile DJ app** on your phone
2. **Grant all permissions** when prompted
3. **Let music library scan** (1-2 minutes)
4. **Choose connection mode**:
   - WiFi Network (recommended)
   - WiFi Hotspot (if no WiFi available)
5. **Start server**
6. **Connect with guest device** using the displayed instructions

## Troubleshooting

**App won't install**: Check that phone has Android 7.0+
**Music not found**: Ensure files are in Documents/Music folder
**Can't connect**: Both devices must be on same WiFi network
**Audio issues**: Use 3.5mm cable to speakers, check volume levels

Your app is ready for comprehensive testing!