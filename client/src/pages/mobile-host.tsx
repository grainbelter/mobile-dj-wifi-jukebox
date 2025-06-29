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
import { wsManager } from '@/lib/websocket';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Wifi, Users, Music, Smartphone, Volume2, FileMusic, Settings, WifiOff, Radio } from 'lucide-react';
import { wifiHotspotManager } from '@/lib/wifi-hotspot';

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
  const [connectionMode, setConnectionMode] = useState<'wifi' | 'hotspot'>('wifi');
  const [isHotspotActive, setIsHotspotActive] = useState(false);
  const [hotspotConfig, setHotspotConfig] = useState<{ ssid: string; password: string } | null>(null);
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

  // API Queries and Mutations
  const createRoomMutation = useMutation({
    mutationFn: () => apiRequest({ url: '/api/rooms', method: 'POST' }),
    onSuccess: (data: any) => {
      setRoomCode(data.code);
      setIsServerRunning(true);
      setNetworkInfo({ ip: '192.168.1.100', ssid: 'WiFi Network' });
      wsManager.connect();
      toast({
        title: "Server Started",
        description: `Room ${data.code} is now active`,
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to start server",
        description: "Please try again",
        variant: "destructive",
      });
    }
  });

  const loadMusicLibrary = async () => {
    setIsLoadingMusic(true);
    setLoadingProgress(0);
    
    try {
      const library = await mobileMusicLoader.scanMusicLibrary(
        (progress, current) => {
          setLoadingProgress(progress);
          setLoadingFile(current);
        }
      );
      
      setMusicLibrary(library);
      toast({
        title: "Music Library Loaded",
        description: `Found ${library.length} songs`,
      });
    } catch (error) {
      console.error('Failed to load music:', error);
      toast({
        title: "Failed to load music",
        description: "Check your Music folder permissions",
        variant: "destructive",
      });
    } finally {
      setIsLoadingMusic(false);
      setLoadingProgress(0);
      setLoadingFile('');
    }
  };

  const startServer = async () => {
    if (musicLibrary.length === 0) {
      toast({
        title: "Load music first",
        description: "You need to load your music library before starting the server",
        variant: "destructive",
      });
      return;
    }

    try {
      // Handle hotspot mode if selected
      if (connectionMode === 'hotspot') {
        const config = await wifiHotspotManager.enableHotspot();
        setHotspotConfig({ ssid: config.ssid, password: config.password });
        setIsHotspotActive(true);
        setNetworkInfo({ ip: '192.168.43.1:8080', ssid: config.ssid });
        
        toast({
          title: "Hotspot Setup",
          description: "Enable WiFi hotspot in your system settings",
        });
      } else {
        // Regular WiFi network mode
        setNetworkInfo({ ip: '192.168.1.100:8080', ssid: 'WiFi Network' });
      }

      createRoomMutation.mutate();
    } catch (error) {
      toast({
        title: "Connection setup failed",
        description: connectionMode === 'hotspot' ? "Could not set up hotspot" : "Network error",
        variant: "destructive",
      });
    }
  };

  const stopServer = async () => {
    setIsServerRunning(false);
    setRoomCode('');
    setConnectedGuests(0);
    setQueue([]);
    wsManager.disconnect();

    // Disable hotspot if it was enabled
    if (connectionMode === 'hotspot' && isHotspotActive) {
      try {
        await wifiHotspotManager.disableHotspot();
        setIsHotspotActive(false);
        setHotspotConfig(null);
      } catch (error) {
        console.warn('Failed to disable hotspot:', error);
      }
    }
  };

  // Music and Queue Management
  const addToQueue = (song: MobileMusic) => {
    const queueItem: QueueItem = {
      id: song.id,
      songTitle: song.title,
      songArtist: song.artist,
      songAlbum: song.album,
      filePath: song.filePath,
      duration: song.duration,
      albumArt: song.albumArt,
      requestedBy: 'Host',
      position: queue.length,
      votes: 0
    };
    
    setQueue([...queue, queueItem]);
    setAddedSongs(prev => new Set(prev).add(song.id));
    
    toast({
      title: "Added to queue",
      description: `${song.title} by ${song.artist}`,
    });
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

  const handleTrackChange = (index: number) => {
    setCurrentTrackIndex(index);
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    const newQueue = [...queue];
    const [movedItem] = newQueue.splice(fromIndex, 1);
    newQueue.splice(toIndex, 0, movedItem);
    setQueue(newQueue);
  };

  const handleRemove = (itemId: string) => {
    setQueue(queue.filter(item => item.id !== itemId));
    setAddedSongs(prev => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
  };

  const handleClearQueue = () => {
    setQueue([]);
    setAddedSongs(new Set());
    setCurrentTrackIndex(0);
  };

  // Load music library on component mount
  useEffect(() => {
    loadMusicLibrary();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Navigation Bar */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="flex items-center justify-around p-2">
          {(['server', 'library', 'queue'] as const).map((view) => (
            <Button
              key={view}
              variant={currentView === view ? 'default' : 'ghost'}
              size="sm"
              className="h-12 px-6 flex-1 mx-1"
              onClick={() => setCurrentView(view)}
            >
              {view === 'server' && <Smartphone className="h-4 w-4 mr-2" />}
              {view === 'library' && <FileMusic className="h-4 w-4 mr-2" />}
              {view === 'queue' && <Music className="h-4 w-4 mr-2" />}
              {view.charAt(0).toUpperCase() + view.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      <div className="p-4">
        <div className="max-w-md mx-auto space-y-4">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2">
              <Music className="h-8 w-8 text-purple-600" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Mobile DJ
              </h1>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              WiFi Jukebox Server
            </p>
          </div>

          {/* Connection Status */}
          <ConnectionStatus />

          {/* Server View */}
          {currentView === 'server' && (
            <>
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
                          Load music library, then start the server
                        </p>
                      </div>

                      {/* Connection Mode Selection */}
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Connection Method:</p>
                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            variant={connectionMode === 'wifi' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setConnectionMode('wifi')}
                            className="flex-col h-auto py-3"
                          >
                            <Wifi className="h-4 w-4 mb-1" />
                            <span className="text-xs">WiFi Network</span>
                            <span className="text-xs text-gray-500">(Recommended)</span>
                          </Button>
                          <Button
                            variant={connectionMode === 'hotspot' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setConnectionMode('hotspot')}
                            className="flex-col h-auto py-3"
                          >
                            <Radio className="h-4 w-4 mb-1" />
                            <span className="text-xs">WiFi Hotspot</span>
                            <span className="text-xs text-gray-500">(No WiFi needed)</span>
                          </Button>
                        </div>
                        
                        {/* Connection Mode Info */}
                        <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-2 text-xs text-blue-700 dark:text-blue-300">
                          {connectionMode === 'wifi' ? (
                            <div className="flex items-start gap-2">
                              <Wifi className="h-3 w-3 mt-0.5 flex-shrink-0" />
                              <div>
                                <strong>WiFi Network:</strong> Host and guests connect to same WiFi network. Better range and stability.
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start gap-2">
                              <Radio className="h-3 w-3 mt-0.5 flex-shrink-0" />
                              <div>
                                <strong>WiFi Hotspot:</strong> Your phone creates its own network. Works anywhere, but limited range.
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {!isLoadingMusic && musicLibrary.length === 0 && (
                        <Button onClick={loadMusicLibrary} className="w-full" variant="outline">
                          <FileMusic className="h-4 w-4 mr-2" />
                          Load Music Library
                        </Button>
                      )}
                      
                      {isLoadingMusic && (
                        <div className="text-center space-y-2">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                          <p className="text-sm text-gray-600">Loading music... {loadingProgress}%</p>
                          <p className="text-xs text-gray-500 truncate">{loadingFile}</p>
                        </div>
                      )}
                      
                      {musicLibrary.length > 0 && (
                        <Button onClick={startServer} className="w-full" disabled={createRoomMutation.isPending}>
                          {connectionMode === 'wifi' ? <Wifi className="h-4 w-4 mr-2" /> : <Radio className="h-4 w-4 mr-2" />}
                          {createRoomMutation.isPending ? 'Starting...' : `Start ${connectionMode === 'wifi' ? 'WiFi' : 'Hotspot'} Server`}
                        </Button>
                      )}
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
                        <div className="flex justify-between text-sm items-center">
                          <span className="text-gray-600 dark:text-gray-300">Mode:</span>
                          <div className="flex items-center gap-1">
                            {connectionMode === 'wifi' ? <Wifi className="h-3 w-3" /> : <Radio className="h-3 w-3" />}
                            <span className="font-medium">{connectionMode === 'wifi' ? 'WiFi Network' : 'WiFi Hotspot'}</span>
                          </div>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-300">Network:</span>
                          <span className="font-medium">{networkInfo.ssid}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-300">Server:</span>
                          <span className="font-mono text-xs">{networkInfo.ip}</span>
                        </div>
                        
                        {/* Hotspot specific info */}
                        {connectionMode === 'hotspot' && hotspotConfig && (
                          <div className="border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-300">WiFi Name:</span>
                              <span className="font-medium">{hotspotConfig.ssid}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-300">Password:</span>
                              <span className="font-mono text-xs">{hotspotConfig.password}</span>
                            </div>
                          </div>
                        )}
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
                          <div className="text-lg font-semibold">{musicLibrary.length}</div>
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
            </>
          )}

          {/* Library View */}
          {currentView === 'library' && (
            <MobileMusicBrowser
              musicLibrary={musicLibrary}
              onAddToQueue={addToQueue}
              addedSongs={addedSongs}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              isLoading={isLoadingMusic}
            />
          )}

          {/* Queue View */}
          {currentView === 'queue' && (
            <>
              {/* Music Player */}
              {queue.length > 0 && (
                <MobileMusicPlayer
                  queue={queue}
                  currentTrackIndex={currentTrackIndex}
                  onNext={handleNext}
                  onPrevious={handlePrevious}
                  onTrackChange={handleTrackChange}
                />
              )}

              {/* Queue Management */}
              <MobileQueue
                queue={queue}
                currentTrackId={queue[currentTrackIndex]?.id}
                isHost={true}
                connectedGuests={connectedGuests}
                onTrackSelect={handleTrackChange}
                onReorder={handleReorder}
                onRemove={handleRemove}
                onClear={handleClearQueue}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}