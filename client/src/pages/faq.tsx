import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Music, Smartphone, Users, Wifi, HelpCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';

export default function FAQ() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <Link href="/">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <div className="flex justify-center">
            <div className="bg-purple-600 rounded-full p-4">
              <HelpCircle className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            📱 Mobile DJ - WiFi Jukebox
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Turn any spare phone into a collaborative music player
          </p>
        </div>

        {/* What is this app */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Music className="h-6 w-6" />
              <span>What is Mobile DJ - WiFi Jukebox?</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-700 dark:text-gray-300">
              Mobile DJ is a collaborative music streaming app that turns your spare Android phone into a WiFi-connected jukebox. 
              Anyone on the same WiFi network can connect with their phone, tablet, or computer to browse your music library, 
              add songs to a shared queue, and vote on what plays next.
            </p>
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              <div className="text-center">
                <Smartphone className="h-12 w-12 mx-auto text-purple-600 mb-2" />
                <h3 className="font-semibold">Host Phone</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Your spare Android phone becomes the music server
                </p>
              </div>
              <div className="text-center">
                <Wifi className="h-12 w-12 mx-auto text-blue-600 mb-2" />
                <h3 className="font-semibold">WiFi Network</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Everyone connects through your home WiFi
                </p>
              </div>
              <div className="text-center">
                <Users className="h-12 w-12 mx-auto text-green-600 mb-2" />
                <h3 className="font-semibold">Guests Join</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Friends use web browsers to add songs and vote
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Host Guide */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Smartphone className="h-6 w-6" />
              <span>📱 Host Setup Guide (Android Phone)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <h3 className="font-semibold text-lg">Step-by-Step Instructions:</h3>
            
            <div className="space-y-4">
              <div className="border-l-4 border-purple-500 pl-4">
                <h4 className="font-semibold">1. Download & Install</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  <a 
                    href="https://github.com/your-username/mobile-dj-wifi-jukebox/releases/latest/download/app-debug.apk" 
                    className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium mr-3 mb-2"
                    download
                  >
                    📱 Download Mobile DJ APK
                  </a>
                  <br />
                  Download and install the Mobile DJ APK file on your spare Android phone. 
                  You may need to enable "Install from Unknown Sources" in your phone's security settings.
                </p>
              </div>

              <div className="border-l-4 border-purple-500 pl-4">
                <h4 className="font-semibold">2. Add Your Music</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  Copy your music files (MP3, FLAC, M4A, etc.) to the <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">Documents/Music</code> folder on your phone. 
                  You can do this by connecting your phone to a computer via USB or using cloud storage.
                </p>
              </div>

              <div className="border-l-4 border-purple-500 pl-4">
                <h4 className="font-semibold">3. Connect to WiFi</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  Make sure your phone is connected to your home WiFi network. All guests will need to be on the same network to connect.
                </p>
              </div>

              <div className="border-l-4 border-purple-500 pl-4">
                <h4 className="font-semibold">4. Open the App</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  Launch Mobile DJ on your phone. The app will automatically scan your music library and start the server.
                </p>
              </div>

              <div className="border-l-4 border-purple-500 pl-4">
                <h4 className="font-semibold">5. Create a Room</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  Tap "Host a Room" to create a new music session. You'll get a 4-digit room code (like 1234) that guests can use to join.
                </p>
              </div>

              <div className="border-l-4 border-purple-500 pl-4">
                <h4 className="font-semibold">6. Share the Room Code</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  Tell your friends the room code and your phone's IP address. The app will show both on screen. 
                  Guests can visit that IP address in their web browser and enter the room code.
                </p>
              </div>

              <div className="border-l-4 border-purple-500 pl-4">
                <h4 className="font-semibold">7. Control Playback</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  Use your phone to control music playback - play, pause, skip, adjust volume. 
                  Monitor the queue and see what songs guests are adding in real-time.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Guest Guide */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-6 w-6" />
              <span>👥 Guest Guide (Any Device)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <h3 className="font-semibold text-lg">How to Join a Music Session:</h3>
            
            <div className="space-y-4">
              <div className="border-l-4 border-blue-500 pl-4">
                <h4 className="font-semibold">1. Connect to WiFi</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  Make sure your phone, tablet, or computer is connected to the same WiFi network as the host's phone.
                </p>
              </div>

              <div className="border-l-4 border-blue-500 pl-4">
                <h4 className="font-semibold">2. Open Your Web Browser</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  Open any web browser (Chrome, Safari, Firefox, etc.) on your device. No app installation required!
                </p>
              </div>

              <div className="border-l-4 border-blue-500 pl-4">
                <h4 className="font-semibold">3. Visit the Host's Address</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  Type the IP address shown on the host's phone into your browser's address bar. 
                  It will look something like: <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">192.168.1.100:5000</code>
                </p>
              </div>

              <div className="border-l-4 border-blue-500 pl-4">
                <h4 className="font-semibold">4. Enter the Room Code</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  You'll see a page asking for a 4-digit room code. Enter the code the host shared with you and tap "Join Room".
                </p>
              </div>

              <div className="border-l-4 border-blue-500 pl-4">
                <h4 className="font-semibold">5. Browse & Add Music</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  Browse the host's music library, search for songs, and add your favorites to the shared queue. 
                  You can also vote on songs that others have added.
                </p>
              </div>

              <div className="border-l-4 border-blue-500 pl-4">
                <h4 className="font-semibold">6. Enjoy the Party!</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  Watch the queue update in real-time as everyone adds songs. The most popular songs will play first!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FAQ Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <HelpCircle className="h-6 w-6" />
              <span>❓ Frequently Asked Questions</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Q: What devices can I use as a host?</h4>
              <p className="text-gray-700 dark:text-gray-300 mt-1">
                Currently, only Android phones are supported as hosts. You'll need to install the APK file directly on your Android device.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Q: What devices can guests use?</h4>
              <p className="text-gray-700 dark:text-gray-300 mt-1">
                Any device with a web browser! iPhones, Android phones, tablets, laptops, computers - they all work as guest devices.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Q: What music formats are supported?</h4>
              <p className="text-gray-700 dark:text-gray-300 mt-1">
                MP3, FLAC, M4A, AAC, OGG, and WAV files are all supported. The app will automatically scan and organize your music library.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Q: Do I need internet for this to work?</h4>
              <p className="text-gray-700 dark:text-gray-300 mt-1">
                No! The app works entirely over your local WiFi network. However, you do need all devices connected to the same WiFi router.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Q: How many people can join a room?</h4>
              <p className="text-gray-700 dark:text-gray-300 mt-1">
                There's no hard limit, but performance depends on your WiFi network and phone capabilities. Most home networks can easily handle 10-20 guests.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Q: Can I use this without WiFi?</h4>
              <p className="text-gray-700 dark:text-gray-300 mt-1">
                Yes! The app includes a WiFi hotspot mode. Your host phone can create its own WiFi network that guests can connect to directly.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Q: What if I don't have any music files?</h4>
              <p className="text-gray-700 dark:text-gray-300 mt-1">
                The app includes some sample music files to get you started. You can also rip CDs, purchase music downloads, or transfer files from your computer.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Troubleshooting */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Wifi className="h-6 w-6" />
              <span>🔧 Troubleshooting</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-red-600 dark:text-red-400">Guests can't connect to my room</h4>
              <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 mt-2 space-y-1">
                <li>Make sure all devices are on the same WiFi network</li>
                <li>Check that your phone's firewall isn't blocking connections</li>
                <li>Try restarting the app on the host phone</li>
                <li>Verify the IP address and room code are correct</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-red-600 dark:text-red-400">The app won't find my music</h4>
              <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 mt-2 space-y-1">
                <li>Ensure music files are in the Documents/Music folder</li>
                <li>Check that files are in supported formats (MP3, FLAC, etc.)</li>
                <li>Try manually refreshing the music library in the app</li>
                <li>Restart the app to trigger a new scan</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-red-600 dark:text-red-400">Music playback is choppy or stops</h4>
              <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 mt-2 space-y-1">
                <li>Check your WiFi signal strength</li>
                <li>Close other apps on the host phone to free up memory</li>
                <li>Make sure the host phone is plugged in or has sufficient battery</li>
                <li>Try moving closer to your WiFi router</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-red-600 dark:text-red-400">Room code isn't working</h4>
              <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 mt-2 space-y-1">
                <li>Double-check that you entered all 4 digits correctly</li>
                <li>Make sure the host's room is still active</li>
                <li>Try creating a new room with a fresh code</li>
                <li>Verify you're connected to the correct WiFi network</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center py-6">
          <Link href="/">
            <Button className="bg-purple-600 hover:bg-purple-700">
              Get Started Now
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}