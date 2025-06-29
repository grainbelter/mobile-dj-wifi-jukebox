# Android Studio Build Issues - Solutions

## The Problem
Android Studio is showing Capacitor plugin dependency errors. This is common with complex Capacitor projects.

## Quick Solution: APK Method

### Step 1: Fix the Build (On Your Computer)
1. **Close Android Studio**
2. **Delete the android folder** in your project
3. **Open terminal in project folder**
4. **Run these commands:**
   ```bash
   npx cap add android
   npx cap sync android
   ```

### Step 2: Simplify the Build
If that doesn't work, try this simpler approach:

1. **Open Android Studio**
2. **Go to File → New → Import Project**
3. **Select the android folder** (not the whole project)
4. **Wait for Gradle sync**
5. **Try to build again**

### Step 3: Build APK Instead of Running
If device connection is still problematic:

1. **In Android Studio:** Build → Build Bundle(s) / APK(s) → Build APK(s)
2. **Wait for build to complete**
3. **Click "locate"** to find APK file
4. **Copy APK to your phone**
5. **Install manually**

## Manual APK Installation

### On Your Phone:
1. **Enable Unknown Sources:**
   - Settings → Security → Unknown Sources (enable)
   - Or Settings → Apps → Special Access → Install Unknown Apps → Chrome/Files (enable)

2. **Install APK:**
   - Open file manager
   - Navigate to APK file
   - Tap to install
   - Allow installation when prompted

3. **Grant Permissions:**
   - Storage (for music files)
   - Network (for connections)
   - Location (for WiFi discovery)

## Alternative: Test Without Mobile App

You can test the core functionality without the mobile app:

### Web Testing Mode:
1. **Start the development server** (npm run dev)
2. **Open browser on your phone**
3. **Go to your computer's IP address:5000**
4. **Test the web version**

This lets you test the music queue functionality while you work on the mobile app installation.

## Common Android Studio Issues

### Issue 1: Gradle Version Mismatch
**Solution:** Update gradle wrapper:
```bash
cd android
./gradlew wrapper --gradle-version=8.5
```

### Issue 2: Plugin Compatibility
**Solution:** Check capacitor.config.ts for correct plugin versions

### Issue 3: Java/Kotlin Version
**Solution:** In android/build.gradle, ensure:
```gradle
compileSdkVersion 34
targetSdkVersion 34
```

## Next Steps

1. **Try the APK method first** (easiest)
2. **Test core functionality** via web browser
3. **Fix Android Studio issues** if needed for development
4. **Once working, proceed with full testing**

The important thing is getting the app running on your phone to test the music functionality. The installation method (direct from Android Studio vs APK) doesn't matter for testing purposes.