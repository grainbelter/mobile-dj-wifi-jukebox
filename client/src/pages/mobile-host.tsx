import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ConnectionStatus } from '@/components/ui/connection-status';
import { MobileMusicPlayer } from '@/components/mobile-music-player';
import { MobileQueue } from '@/components/mobile-queue';
import { MobileMusicBrowser } from '@/components/mobile-music-browser';
import { mobileMusicLoader, MobileMusic } from '@/lib/mobile-music-loader';
import { wsManager, WSMessage } from '@/lib/websocket';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Wifi, Users, Music, Smartphone, Volume2, FolderMusic, Settings } from 'lucide-react';

interface QueueItem {
  id: string;
  songTitle: string;
  songArtist: string;
  songAlbum?: string;
  filePath: string;
  duration?: number;
  albumArt?: string;
  requestedBy: string;
  position: number;
  votes?: number;
}

export default function MobileHost() {
  const [currentView, setCurrentView] = useState<'server' | 'library' | 'queue'>('server');
  const [isServerRunning, setIsServerRunning] = useState(false);
  const [roomCode, setRoomCode] = useState('');
  const [networkInfo, setNetworkInfo] = useState({ ip: '', ssid: '' });
  const [connectedGuests, setConnectedGuests] = useState(0);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [musicLibrary, setMusicLibrary] = useState<MobileMusic[]>([]);
  const [isLoadingMusic, setIsLoadingMusic] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingFile, setLoadingFile] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [addedSongs, setAddedSongs] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const startServer = async () => {
    try {
      // This would interface with the mobile server
      const mockRoomCode = Math.floor(1000 + Math.random() * 9000).toString();
      setRoomCode(mockRoomCode);
      setServerUrl('http://192.168.1.100:8080');
      setNetworkInfo({ ip: '192.168.1.100', ssid: 'Home WiFi' });
      setIsServerRunning(true);
      setMusicLibraryCount(25); // Mock count
    } catch (error) {
      console.error('Failed to start server:', error);
    }
  };

  const stopServer = () => {
    setIsServerRunning(false);
    setRoomCode('');
    setServerUrl('');
    setConnectedGuests(0);
  };

  const handleNext = () => {
    if (currentTrackIndex < queue.length - 1) {
      setCurrentTrackIndex(currentTrackIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentTrackIndex > 0) {
      setCurrentTrackIndex(currentTrackIndex - 1);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-md mx-auto space-y-4">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Music className="h-8 w-8 text-purple-600" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Music Queue Server
            </h1>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Turn your phone into a music server
          </p>
        </div>

        {/* Connection Status */}
        <ConnectionStatus />

        {/* Server Control */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Server Status</CardTitle>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isServerRunning ? 'bg-green-500' : 'bg-gray-400'}`} />
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  {isServerRunning ? 'Running' : 'Stopped'}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {!isServerRunning ? (
              <div className="space-y-3">
                <div className="text-center space-y-2">
                  <Smartphone className="h-12 w-12 text-gray-400 mx-auto" />
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Start the server to begin hosting music
                  </p>
                </div>
                <Button onClick={startServer} className="w-full">
                  <Wifi className="h-4 w-4 mr-2" />
                  Start Music Server
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Room Code */}
                <div className="text-center space-y-2">
                  <div className="text-3xl font-mono font-bold text-purple-600 dark:text-purple-400 tracking-wider">
                    {roomCode}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-300">
                    Share this code with guests
                  </p>
                </div>

                {/* Network Info */}
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-300">Network:</span>
                    <span className="font-medium">{networkInfo.ssid}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-300">Server:</span>
                    <span className="font-mono text-xs">{networkInfo.ip}:8080</span>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Users className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="text-lg font-semibold">{connectedGuests}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-300">Guests</div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Music className="h-4 w-4 text-green-600" />
                    </div>
                    <div className="text-lg font-semibold">{musicLibraryCount}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-300">Songs</div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Volume2 className="h-4 w-4 text-orange-600" />
                    </div>
                    <div className="text-lg font-semibold">{queue.length}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-300">Queued</div>
                  </div>
                </div>

                <Separator />

                <Button onClick={stopServer} variant="outline" className="w-full">
                  Stop Server
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Music Player */}
        {isServerRunning && queue.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Now Playing</CardTitle>
            </CardHeader>
            <CardContent>
              <EnhancedMusicPlayer
                queue={queue}
                currentTrackIndex={currentTrackIndex}
                onNext={handleNext}
                onPrevious={handlePrevious}
                onTrackChange={setCurrentTrackIndex}
              />
            </CardContent>
          </Card>
        )}

        {/* Queue Management */}
        {isServerRunning && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Queue</CardTitle>
                <Badge variant="secondary">{queue.length} songs</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {queue.length === 0 ? (
                <div className="text-center py-8 space-y-2">
                  <Music className="h-12 w-12 text-gray-400 mx-auto" />
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Guests can add songs to the queue
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Share room code: <span className="font-mono font-semibold">{roomCode}</span>
                  </p>
                </div>
              ) : (
                <EnhancedQueue
                  queue={queue}
                  currentTrackId={queue[currentTrackIndex]?.id}
                  isHost={true}
                  onTrackSelect={setCurrentTrackIndex}
                  onReorder={(from, to) => {
                    const newQueue = [...queue];
                    const [movedItem] = newQueue.splice(from, 1);
                    newQueue.splice(to, 0, movedItem);
                    setQueue(newQueue);
                  }}
                  onRemove={(id) => {
                    setQueue(queue.filter(item => item.id !== id));
                  }}
                  onClear={() => setQueue([])}
                />
              )}
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        {isServerRunning && (
          <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  For guests to join:
                </p>
                <ol className="text-sm text-blue-800 dark:text-blue-200 space-y-1 ml-4">
                  <li>1. Connect to the same WiFi network</li>
                  <li>2. Open a web browser</li>
                  <li>3. Go to: <span className="font-mono bg-white dark:bg-gray-800 px-1 rounded">{networkInfo.ip}:8080</span></li>
                  <li>4. Enter room code: <span className="font-semibold">{roomCode}</span></li>
                </ol>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}