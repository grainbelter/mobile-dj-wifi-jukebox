# Mobile DJ - Build Instructions

## Current Status: ✅ Ready to Build

Your app is now fully prepared for mobile distribution! All the necessary files have been generated and synced.

## Production Android APK (Signed for Distribution)

### Step 1: Create Release Keystore
```bash
# Navigate to android directory
cd android

# Generate signing keystore (choose secure password)
keytool -genkeypair \
  -alias myappkey \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -keystore release-keystore.jks
```

### Step 2: Build Signed APK
```bash
# Open in Android Studio
npx cap open android
```

In Android Studio:
1. **Build** → **Generate Signed Bundle / APK...**
2. Select **APK** → **Next**
3. **Key store path**: Select your `release-keystore.jks`
4. Enter passwords and alias (`myappkey`)
5. Choose **Release** build type
6. Enable **V1** and **V2** signatures
7. **Finish**

**Your signed APK**: `android/app/build/outputs/apk/release/app-release.apk`

### Step 3: Verify APK (Optional)
```bash
# Verify signature
apksigner verify --print-certs app-release.apk
```

## Google Play Store Bundle (AAB)

For Google Play Store distribution:
1. Follow same keystore steps above
2. In **Generate Signed Bundle / APK**, choose **Android App Bundle**
3. **Your AAB file**: `android/app/build/outputs/bundle/release/app-release.aab`
4. Upload AAB to Google Play Console

## Quick Test Build (Development)
```bash
# Test on connected Android device/emulator
npx cap run android
```

## Production iOS App (Signed for Distribution)

### Prerequisites
- macOS with Xcode 14+ installed
- Apple Developer Account ($99/year)

### Step 1: Prepare iOS Build
```bash
# Install Xcode command-line tools
xcode-select --install

# Sync and open iOS project
npx cap sync ios
npx cap open ios
```

### Step 2: Configure Signing in Xcode
1. Select **App** target
2. Choose **Generic iOS Device** or connected device
3. In **Signing & Capabilities**, select your Apple Developer team
4. Xcode will handle provisioning automatically

### Step 3: Create Archive for Distribution
1. **Product** → **Archive**
2. When complete, Xcode Organizer opens
3. Click **Distribute App**
4. Choose distribution method:
   - **App Store Connect** (for TestFlight/App Store)
   - **Ad Hoc** (for internal testing)
   - **Enterprise** (for organization distribution)

### Step 4: Upload or Export
- **TestFlight**: Choose **Upload** - app goes to App Store Connect
- **Ad Hoc**: Choose **Export** - creates .ipa file for direct install

## Version Management
Before each release, update version numbers:

**Android** (`android/app/build.gradle`):
```gradle
versionCode 2        // Increment for each release
versionName "1.1.0"  // Update version string
```

**iOS** (Xcode → General):
- **CFBundleShortVersionString**: "1.1.0" 
- **CFBundleVersion**: "2"

## Generated Files Structure

```
📱 Your Mobile App Files:
├── android/                    # Android project
│   ├── app/build/outputs/      # APK files generated here
│   └── app/src/main/assets/    # Your web app files
├── ios/                        # iOS project  
│   └── App/App/public/         # Your web app files
└── dist/public/                # Built web assets
    ├── index.html              # Main app entry
    ├── assets/                 # CSS, JS bundles
    └── manifest.json           # PWA manifest
```

## Distribution Options

### 1. Direct APK Sharing (Easiest)
- Build debug APK in Android Studio
- Share APK file directly with users
- Users enable "Install from unknown sources"
- Install directly on Android devices

### 2. Google Play Store
- Create Google Play Developer account ($25)
- Build signed release AAB (Android App Bundle)
- Upload to Play Console with app details
- 1-3 day review process

### 3. Apple App Store
- Apple Developer Program membership ($99/year)
- Build signed iOS app in Xcode
- Upload to App Store Connect
- 1-7 day review process

## Testing Your App

### Web Version (Already Working)
- Currently running at http://localhost:5000
- Test host and guest functionality
- Verify music queue operations

### Android Testing
```bash
# Run on connected device or emulator
npx cap run android

# View device logs
npx cap run android --verbose
```

### iOS Testing (macOS only)
```bash
# Run on simulator
npx cap run ios

# Run on device (requires provisioning profile)
npx cap run ios --device
```

## User Instructions for Your App

### Host Setup (Person with Music)
1. Install Mobile DJ app on spare phone
2. Copy music files to Documents/Music folder
3. Start app and create room (generates 4-digit code)
4. Connect phone to speakers via 3.5mm or Bluetooth
5. Share room code with guests

### Guest Experience (Anyone)
1. Connect to same WiFi network as host
2. Open any web browser
3. Go to host's IP address (displayed in app)
4. Enter 4-digit room code
5. Browse music and add songs to queue

## Security & Keystore Management

### ⚠️ Important: Secure Your Keys
- **Store keystore safely**: Back up `release-keystore.jks` securely
- **Remember passwords**: Write down keystore and key passwords
- **Never commit**: Add `*.jks` to `.gitignore`
- **Same keystore forever**: Use same keystore for all app updates

### Production Checklist
- [ ] Keystore created and backed up securely
- [ ] Passwords documented and stored safely  
- [ ] App icon and metadata configured
- [ ] Privacy policy created (required for app stores)
- [ ] Version codes incremented for updates
- [ ] APK/AAB tested on real devices

## Troubleshooting

### Build Issues
- Ensure Android Studio and Xcode are updated
- Run `npx cap sync` after any code changes
- Clear build cache if issues persist
- Check Java version (Android requires JDK 11+)

### Signing Issues
- Verify keystore path and passwords are correct
- Ensure alias name matches (`myappkey`)
- Check keystore validity period
- Re-create keystore if corrupted

### Runtime Issues
- Check WiFi connectivity between devices
- Verify file permissions for music folder access
- Test with different music file formats
- Enable developer options for USB debugging

## Next Steps After Building

1. **Test thoroughly** on real devices
2. **Create app store listings** with screenshots
3. **Prepare privacy policy** for app stores
4. **Set up signing keys** for release builds
5. **Plan update strategy** for future versions

## Summary: You're Ready to Build!

Your Mobile DJ app is production-ready with all files in place:

**Android Distribution (APK)**:
```bash
cd android
keytool -genkeypair -alias myappkey -keyalg RSA -keysize 2048 -validity 10000 -keystore release-keystore.jks
npx cap open android
# Build → Generate Signed Bundle / APK → APK → Release
```

**iOS Distribution** (macOS only):
```bash
npx cap open ios  
# Product → Archive → Distribute App → App Store Connect
```

**Test Build** (development):
```bash
npx cap run android    # Android test
npx cap run ios        # iOS test  
```

Your Mobile DJ app is now ready to bring people together through music!