import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

import { MobileMusicPlayer } from '@/components/mobile-music-player';
import { MobileQueue } from '@/components/mobile-queue';
import { EnhancedQueueDisplay } from '@/components/enhanced-queue-display';
import { MobileMusicBrowser } from '@/components/mobile-music-browser';
import { FolderBrowser } from '@/components/folder-browser';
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
  const [musicFolderPath, setMusicFolderPath] = useState('./songs');
  const [showFolderBrowser, setShowFolderBrowser] = useState(false);
  const [queueLocked, setQueueLocked] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const [showKaraoke, setShowKaraoke] = useState(false);
  const { toast } = useToast();

  // Auto-load default music library on mount
  useEffect(() => {
    const loadDefaultLibrary = async () => {
      try {
        console.log('🔄 Loading music library...');
        const response = await fetch('/api/music/library?' + Date.now()); // Force cache bust
        if (response.ok) {
          const serverLibrary = await response.json();
          console.log('📥 Server response:', serverLibrary);
          // Transform server format to mobile format
          const mobileLibrary: MobileMusic[] = serverLibrary.map((song: any) => ({
            id: song.fileName || `${song.title}-${song.artist}`,
            title: song.title,
            artist: song.artist,
            album: song.album,
            fileName: song.fileName,
            filePath: song.filePath,
            duration: song.duration,
            albumArt: song.albumArt
          }));
          console.log('🎵 Transformed to mobile format:', mobileLibrary);
          setMusicLibrary([...mobileLibrary]); // Create new array reference for React
          console.log(`📚 Set music library state with ${mobileLibrary.length} songs`);
        } else {
          console.error('❌ Failed to load library, response not ok:', response.status);
        }
      } catch (error) {
        console.error('❌ Error loading library:', error);
      }
    };
    loadDefaultLibrary();
  }, []);
  const queryClient = useQueryClient();

  // API Queries and Mutations
  const createRoomMutation = useMutation({
    mutationFn: async () => {
      console.log('Attempting to create room...');
      try {
        // Make a direct fetch request without credentials
        const response = await fetch('/api/rooms', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({})
        });
        
        console.log('Response status:', response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('API error response:', errorText);
          throw new Error(`HTTP ${response.status}: ${errorText}`);
        }
        
        const data = await response.json();
        console.log('Room creation response:', data);
        return data;
      } catch (error) {
        console.error('API request failed:', error);
        throw error;
      }
    },
    onSuccess: (data: any) => {
      console.log('Room created successfully:', data);
      setRoomCode(data.code);
      setIsServerRunning(true);
      setNetworkInfo({ 
        ip: window.location.host, 
        ssid: 'Current Network' 
      });
      
      // Try to connect websocket but don't fail if it doesn't work
      try {
        wsManager.connect();
      } catch (wsError) {
        console.warn('WebSocket connection failed:', wsError);
      }
      
      toast({
        title: "Server Started",
        description: `Room ${data.code} is now active`,
      });
    },
    onError: (error) => {
      console.error('Room creation error:', error);
      toast({
        title: "Failed to start server",
        description: error?.message || "Please try again",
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

  const handleBrowseFolder = () => {
    setShowFolderBrowser(true);
  };

  const handleFolderSelect = (selectedPath: string) => {
    setMusicFolderPath(selectedPath);
    setShowFolderBrowser(false);
    toast({
      title: "Folder selected",
      description: `Selected: ${selectedPath}`,
    });
  };

  const handleBrowserCancel = () => {
    setShowFolderBrowser(false);
  };

  const handleScanFolder = async () => {
    setIsLoadingMusic(true);
    setLoadingProgress(0);
    
    try {
      // Tell the server to scan a specific folder
      const response = await fetch('/api/scan-folder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folderPath: musicFolderPath })
      });
      
      if (!response.ok) {
        throw new Error('Failed to scan folder');
      }
      
      const serverLibrary = await response.json();
      // Transform server format to mobile format
      const mobileLibrary: MobileMusic[] = serverLibrary.map((song: any) => ({
        id: song.fileName || `${song.title}-${song.artist}`,
        title: song.title,
        artist: song.artist,
        album: song.album,
        fileName: song.fileName,
        filePath: song.filePath,
        duration: song.duration,
        albumArt: song.albumArt
      }));
      setMusicLibrary(mobileLibrary);
      
      toast({
        title: "Folder scanned successfully",
        description: `Found ${mobileLibrary.length} songs in ${musicFolderPath}`,
      });
    } catch (error) {
      console.error('Error scanning folder:', error);
      toast({
        title: "Scan failed",
        description: "Could not scan the specified folder",
        variant: "destructive",
      });
    } finally {
      setIsLoadingMusic(false);
      setLoadingProgress(0);
    }
  };

  const handleRefreshLibrary = async () => {
    if (musicFolderPath) {
      await handleScanFolder();
    } else {
      await loadMusicLibrary();
    }
  };

  const startServer = async () => {
    try {
      // For web testing, use the server's built-in music library
      // In a real mobile app, we'd check the loaded music library
      
      // Set network info for current environment
      const currentHost = window.location.hostname;
      const currentPort = window.location.port;
      setNetworkInfo({ 
        ip: `${currentHost}:${currentPort}`, 
        ssid: 'Current Network' 
      });

      // Create room on the server
      createRoomMutation.mutate();
    } catch (error) {
      console.error('Error starting server:', error);
      toast({
        title: "Connection setup failed",
        description: "Could not start the server",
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

  const handleVote = (itemId: string, vote: 'up' | 'down') => {
    setQueue(prevQueue => 
      prevQueue.map(item => {
        if (item.id === itemId) {
          const currentVotes = item.votes || 0;
          return {
            ...item,
            votes: vote === 'up' ? currentVotes + 1 : currentVotes - 1
          };
        }
        return item;
      })
    );
  };

  const handleClearQueue = () => {
    setQueue([]);
    setAddedSongs(new Set());
    setCurrentTrackIndex(0);
  };

  // Debug: Monitor musicLibrary state changes
  useEffect(() => {
    console.log('🔄 musicLibrary state updated:', musicLibrary.length, musicLibrary);
  }, [musicLibrary]);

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
                          Ready to start music server
                        </p>
                        <p className="text-xs text-gray-500">
                          Server will use built-in music library
                        </p>
                      </div>

                      <Button onClick={startServer} className="w-full" disabled={createRoomMutation.isPending}>
                        <Wifi className="h-4 w-4 mr-2" />
                        {createRoomMutation.isPending ? 'Starting...' : 'Start Server'}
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
                        <li>1. Open a web browser on any device</li>
                        <li>2. Go to: <a href="/guest" target="_blank" className="font-mono bg-white dark:bg-gray-800 px-1 rounded text-blue-600 hover:text-blue-800 underline">{window.location.origin}/guest</a></li>
                        <li>3. Enter room code: <span className="font-semibold">{roomCode}</span></li>
                        <li>4. Start adding songs to the queue!</li>
                      </ol>
                      <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-700">
                        <Button 
                          onClick={() => window.open(`${window.location.origin}/guest?room=${roomCode}`, '_blank')}
                          variant="outline" 
                          size="sm"
                          className="w-full"
                        >
                          Open Guest Interface
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Library View */}
          {currentView === 'library' && (
            <>
              {/* Folder Selection */}
              <Card className="mb-4">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Music Library Settings</CardTitle>
                  <CardDescription>
                    Configure where the server looks for music files
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Music Folder Path
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={musicFolderPath}
                        onChange={(e) => setMusicFolderPath(e.target.value)}
                        placeholder="/path/to/music/folder"
                        className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      />
                      <Button
                        onClick={handleBrowseFolder}
                        variant="outline"
                        size="sm"
                        disabled={isLoadingMusic}
                      >
                        <FileMusic className="h-4 w-4 mr-1" />
                        Browse
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      onClick={handleScanFolder}
                      disabled={isLoadingMusic || !musicFolderPath}
                      className="flex-1"
                    >
                      {isLoadingMusic ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                          Scanning... {Math.round(loadingProgress)}%
                        </>
                      ) : (
                        <>
                          <FileMusic className="h-4 w-4 mr-2" />
                          Scan Folder
                        </>
                      )}
                    </Button>
                    
                    <Button
                      onClick={handleRefreshLibrary}
                      variant="outline"
                      disabled={isLoadingMusic}
                    >
                      <Radio className="h-4 w-4" />
                    </Button>
                  </div>

                  {musicLibrary.length > 0 && (
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Found {musicLibrary.length} songs in library
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Music Browser */}
              <div>
                <p className="text-xs text-gray-500 mb-2">Debug: Library has {musicLibrary.length} songs</p>
                <p className="text-xs text-blue-500 mb-2">Current tab: {currentView}</p>
                <p className="text-xs text-green-500 mb-2">Component mounted: {Date.now()}</p>
                
                {currentView === 'library' ? (
                  <div>
                    <p className="text-xs text-yellow-500 mb-2">📱 Rendering MobileMusicBrowser with {musicLibrary.length} songs</p>
                    <MobileMusicBrowser
                      key={`library-${musicLibrary.length}`} // Force re-render when library changes
                      musicLibrary={musicLibrary}
                      onAddToQueue={addToQueue}
                      addedSongs={addedSongs}
                      searchQuery={searchQuery}
                      onSearchChange={setSearchQuery}
                      isLoading={isLoadingMusic}
                    />
                  </div>
                ) : (
                  <p className="text-xs text-red-500 mb-2">❌ MobileMusicBrowser not rendered - currentView is '{currentView}', need 'library'</p>
                )}
              </div>
            </>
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

              {/* Enhanced Queue Management */}
              <EnhancedQueueDisplay
                queue={queue}
                currentTrackId={queue[currentTrackIndex]?.id}
                isHost={true}
                connectedGuests={connectedGuests}
                queueLocked={queueLocked}
                showLyrics={showLyrics}
                showKaraoke={showKaraoke}
                onTrackSelect={handleTrackChange}
                onReorder={handleReorder}
                onRemove={handleRemove}
                onVote={handleVote}
                onClear={handleClearQueue}
                onLockToggle={() => setQueueLocked(!queueLocked)}
                onLyricsToggle={() => setShowLyrics(!showLyrics)}
                onKaraokeToggle={() => setShowKaraoke(!showKaraoke)}
              />
            </>
          )}
        </div>
      </div>

      {/* Folder Browser Modal */}
      {showFolderBrowser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-2xl">
            <FolderBrowser
              onFolderSelect={handleFolderSelect}
              onCancel={handleBrowserCancel}
              initialPath={musicFolderPath}
            />
          </div>
        </div>
      )}
    </div>
  );
}