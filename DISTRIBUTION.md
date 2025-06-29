# Mobile DJ - WiFi Jukebox Distribution Guide

## Cross-Platform Mobile App Distribution

This guide covers building and distributing your Mobile DJ app for both Android and iOS platforms, with zero-configuration network discovery and professional app store deployment.

## Prerequisites

- **Android**: Android Studio installed
- **iOS**: Xcode and Apple Developer Account ($99/year)
- **Network Discovery**: mDNS support for automatic host discovery

## Build Process

### 1. Prepare Cross-Platform Build
```bash
# Build the web application
npm run build

# Sync with both platforms
npx cap sync

# Build for Android
npx cap open android

# Build for iOS (macOS only)
npx cap open ios
```

### 2. Android Distribution

#### APK Build (Direct Distribution)
1. **Open Android Studio**: `npx cap open android`
2. **Configure signing**: Create keystore for release builds
3. **Build APK**: Build → Build Bundle(s) / APK(s) → Build APK(s)
4. **Locate APK**: `android/app/build/outputs/apk/debug/app-debug.apk`

#### Google Play Store Distribution
1. **Create Play Console account** ($25 one-time fee)
2. **Build AAB**: Build → Build Bundle(s) / APK(s) → Build App Bundle(s)
3. **Upload to Play Console** with app details and screenshots
4. **Review process**: Usually 1-3 days for approval

### 3. iOS Distribution

#### App Store Distribution
1. **Apple Developer Account**: Required ($99/year)
2. **Configure in Xcode**: Set bundle ID, certificates, and provisioning profiles
3. **Add PrivacyInfo.xcprivacy**: Required for file system access
4. **Archive and upload**: Product → Archive → Distribute App
5. **App Store Connect**: Add metadata, screenshots, and submit for review

#### TestFlight Beta Testing
1. **Upload via Xcode** or Application Loader
2. **Add beta testers** via email or public link
3. **Distribute builds** for testing before store submission

### 3. Distribution Package
Create a distribution folder with:
- `MusicQueueServer.apk` - The main app file
- `README.txt` - Installation instructions
- `SETUP.txt` - Music library setup guide

## User Installation Guide

### For End Users:

1. **Download and Install**
   - Download `MusicQueueServer.apk`
   - Enable "Install from Unknown Sources" in Android settings
   - Install the APK file

2. **Setup Music Library**
   - Create a `Music` folder in your phone's Documents
   - Copy your music files (MP3, FLAC, M4A, etc.) to this folder
   - Supported formats: MP3, FLAC, M4A, OGG, WAV, AAC

3. **Start Hosting**
   - Open the Music Queue Server app
   - Tap "Start Music Server"
   - Share the 4-digit room code with guests
   - Connect your phone to speakers via 3.5mm or Bluetooth

4. **Guest Access**
   - Guests connect to same WiFi network
   - Open web browser and go to the displayed server address
   - Enter the room code to join

## App Features

### For the Host Phone:
- Browse and play music from local storage
- Generate room codes for guest access
- Control playback with volume, shuffle, repeat
- Manage queue with drag-and-drop reordering
- View connected guests count
- Mobile-optimized interface

### For Guests:
- Browse the host's music library
- Add songs to the shared queue
- Vote on queue items
- Search and filter music
- Real-time queue updates

## Technical Requirements

### Host Phone Requirements:
- Android 7.0+ (API level 24)
- At least 1GB free storage for music
- WiFi capability
- Optional: Bluetooth for wireless speaker connection

### Guest Device Requirements:
- Any device with web browser
- WiFi connection to same network as host

## Troubleshooting

### Common Issues:
1. **App won't install**: Enable "Unknown Sources" in Security settings
2. **No music showing**: Check Music folder permissions and file formats
3. **Guests can't connect**: Ensure all devices on same WiFi network
4. **Audio not playing**: Check audio output and volume settings

### Network Setup:
- **Home WiFi**: All devices connect to same home network
- **Mobile Hotspot**: Enable hotspot on host phone, guests connect to it
- **Public WiFi**: May require additional network configuration

## Distribution Strategy

### Phase 1: Direct Distribution
- Share APK file directly via file sharing services
- Host on GitHub releases for easy download
- Create simple website with download link

### Phase 2: Community Distribution
- Reddit/Discord communities for testing and feedback
- Tech forums and maker communities
- Music enthusiast groups

### Phase 3: Official Distribution
- Google Play Store submission (requires developer account)
- F-Droid open source repository
- Alternative app stores

## Marketing Materials

### Description Template:
"Turn your spare phone into a collaborative music server! Music Queue Server lets you host music sessions where friends can browse your music library and add songs to a shared queue. Perfect for parties, gatherings, or any time you want to let everyone contribute to the playlist."

### Key Features for Marketing:
- ✅ Use your own music collection
- ✅ Works completely offline
- ✅ Guests join via web browser (no app needed)
- ✅ Real-time voting and queue management
- ✅ Professional audio controls
- ✅ Mobile hotspot support for anywhere use

## Version Control

### Release Numbering:
- v1.0.0 - Initial release with core features
- v1.1.0 - Bug fixes and stability improvements
- v1.2.0 - Additional audio formats and UI enhancements
- v2.0.0 - Advanced features (playlists, themes, etc.)

### Update Distribution:
- APK updates via same distribution channels
- In-app update notifications (future feature)
- Backward compatibility considerations

This approach creates a truly distributable solution that transforms any spare Android phone into a powerful, collaborative music server that groups can use anywhere.