# Manual APK Build - Gradle Sync Issues

## Problem
Android Studio's Gradle sync is failing, preventing APK build.

## Solution 1: Force Gradle Sync in Android Studio

### Try These Steps:
1. **File → Invalidate Caches and Restart**
2. **Select "Invalidate and Restart"**
3. **Wait for restart**
4. **File → Sync Project with Gradle Files**

### If That Doesn't Work:
1. **File → Settings → Build, Execution, Deployment → Gradle**
2. **Select "Use Gradle from: 'gradle-wrapper.properties file'"**
3. **Click OK**
4. **Try sync again**

## Solution 2: Command Line Build

If Android Studio continues to have issues, build from command line:

### On Windows:
```bash
cd android
gradlew.bat assembleDebug
```

### On Mac/Linux:
```bash
cd android
./gradlew assembleDebug
```

The APK will be created at:
`android/app/build/outputs/apk/debug/app-debug.apk`

## Solution 3: Alternative Testing Method

While fixing the Android build, test the core functionality:

### Web Browser Testing:
1. **Find your computer's IP address**
2. **On your phone, connect to same WiFi**
3. **Open browser → go to http://[your-ip]:5000**
4. **Test music queue functionality**

This lets you verify the app works while solving the mobile installation.

## Solution 4: Use Different IDE

If Android Studio continues to have issues:
1. **Try Android Studio Canary** (newer version)
2. **Or use VS Code with Android extensions**
3. **Or build via command line only**

## Next Steps

1. **Try Solution 1 first** (Invalidate Caches)
2. **If that fails, try command line build**
3. **Test core functionality via web browser**
4. **Once you have working APK, proceed with mobile testing**

The important thing is getting the app running for testing, regardless of the build method.