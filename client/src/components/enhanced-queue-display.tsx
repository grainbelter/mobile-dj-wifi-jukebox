import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { albumArtManager } from '@/lib/album-art';
import { 
  Music, 
  Trash2, 
  GripVertical, 
  ThumbsUp, 
  ThumbsDown,
  Play,
  Clock,
  Users,
  X,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Mic
} from 'lucide-react';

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

interface EnhancedQueueDisplayProps {
  queue: QueueItem[];
  currentTrackId?: string;
  isHost?: boolean;
  currentUserId?: string;
  onReorder?: (fromIndex: number, toIndex: number) => void;
  onRemove?: (itemId: string) => void;
  onVote?: (itemId: string, vote: 'up' | 'down') => void;
  onClear?: () => void;
  onTrackSelect?: (index: number) => void;
  connectedGuests?: number;
  queueLocked?: boolean;
  onLockToggle?: () => void;
  showLyrics?: boolean;
  showKaraoke?: boolean;
  onLyricsToggle?: () => void;
  onKaraokeToggle?: () => void;
}

export function EnhancedQueueDisplay({
  queue,
  currentTrackId,
  isHost = false,
  currentUserId = 'anonymous',
  onReorder,
  onRemove,
  onVote,
  onClear,
  onTrackSelect,
  connectedGuests = 0,
  queueLocked = false,
  onLockToggle,
  showLyrics = false,
  showKaraoke = false,
  onLyricsToggle,
  onKaraokeToggle
}: EnhancedQueueDisplayProps) {
  const [showFullQueue, setShowFullQueue] = useState(false);
  const [albumArts, setAlbumArts] = useState<{[key: string]: string}>({});
  const PREVIEW_COUNT = 5;

  const currentTrackIndex = queue.findIndex(item => item.id === currentTrackId);
  const upcomingQueue = queue.slice(currentTrackIndex + 1);
  const totalDuration = queue.reduce((sum, item) => sum + (item.duration || 0), 0);
  const displayQueue = showFullQueue ? upcomingQueue : upcomingQueue.slice(0, PREVIEW_COUNT);
  const hasMoreItems = upcomingQueue.length > PREVIEW_COUNT;

  // Load album art for all queue items
  useEffect(() => {
    const loadAlbumArt = async () => {
      const artPromises = queue.map(async (item) => {
        const art = await albumArtManager.getAlbumArt(item.songTitle, item.songArtist, item.albumArt);
        return { id: item.id, art };
      });
      
      const results = await Promise.all(artPromises);
      const artMap = results.reduce((acc, { id, art }) => {
        acc[id] = art;
        return acc;
      }, {} as {[key: string]: string});
      
      setAlbumArts(artMap);
    };

    if (queue.length > 0) {
      loadAlbumArt();
    }
  }, [queue]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const currentTrack = queue[currentTrackIndex];

  return (
    <div className="space-y-4">
      {/* Now Playing Display with Album Art */}
      {currentTrack && (
        <Card className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <img
                  src={albumArts[currentTrack.id] || albumArtManager.generateAlbumArt(currentTrack.songTitle, currentTrack.songArtist)}
                  alt={`${currentTrack.songTitle} album art`}
                  className="w-16 h-16 rounded-lg object-cover shadow-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = albumArtManager.generateAlbumArt(currentTrack.songTitle, currentTrack.songArtist);
                  }}
                />
                <div className="absolute inset-0 bg-black bg-opacity-20 rounded-lg flex items-center justify-center">
                  <Play className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg truncate">{currentTrack.songTitle}</h3>
                <p className="text-purple-100 truncate">{currentTrack.songArtist}</p>
                {currentTrack.songAlbum && (
                  <p className="text-purple-200 text-sm truncate">{currentTrack.songAlbum}</p>
                )}
              </div>
              <Badge variant="secondary" className="bg-white/20 text-white">
                Now Playing
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Host Controls */}
      {isHost && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Queue Controls</CardTitle>
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="flex items-center">
                  <Users className="h-3 w-3 mr-1" />
                  {connectedGuests}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={queueLocked ? "destructive" : "outline"}
                size="sm"
                onClick={onLockToggle}
                className="flex items-center"
              >
                {queueLocked ? <Lock className="h-4 w-4 mr-1" /> : <Unlock className="h-4 w-4 mr-1" />}
                {queueLocked ? "Locked" : "Open"}
              </Button>
              
              <Button
                variant={showLyrics ? "default" : "outline"}
                size="sm"
                onClick={onLyricsToggle}
                className="flex items-center"
              >
                {showLyrics ? <Eye className="h-4 w-4 mr-1" /> : <EyeOff className="h-4 w-4 mr-1" />}
                Lyrics
              </Button>
              
              <Button
                variant={showKaraoke ? "default" : "outline"}
                size="sm"
                onClick={onKaraokeToggle}
                className="flex items-center"
              >
                <Mic className="h-4 w-4 mr-1" />
                Karaoke
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={onClear}
                className="flex items-center text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Queue Display */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Up Next</CardTitle>
              <CardDescription>
                {upcomingQueue.length} songs • {formatTime(totalDuration)} total
              </CardDescription>
            </div>
            {hasMoreItems && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFullQueue(!showFullQueue)}
                className="flex items-center"
              >
                {showFullQueue ? (
                  <>
                    <ChevronUp className="h-4 w-4 mr-1" />
                    Show Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4 mr-1" />
                    Show All ({upcomingQueue.length})
                  </>
                )}
              </Button>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          {displayQueue.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <Music className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Queue is empty</p>
              <p className="text-sm">Add some songs to get started!</p>
            </div>
          ) : (
            <ScrollArea className="h-auto">
              <div className="space-y-1">
                {displayQueue.map((item, index) => (
                  <QueueItemDisplay
                    key={item.id}
                    item={item}
                    index={index + 1}
                    albumArt={albumArts[item.id]}
                    isHost={isHost}
                    currentUserId={currentUserId}
                    queueLocked={queueLocked}
                    onRemove={() => onRemove?.(item.id)}
                    onVote={(vote) => onVote?.(item.id, vote)}
                    onSelect={() => onTrackSelect?.(currentTrackIndex + 1 + index)}
                  />
                ))}
              </div>
            </ScrollArea>
          )}
          
          {hasMoreItems && !showFullQueue && (
            <div className="p-3 border-t bg-gray-50 dark:bg-gray-800">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFullQueue(true)}
                className="w-full flex items-center justify-center"
              >
                <ChevronDown className="h-4 w-4 mr-1" />
                Show {upcomingQueue.length - PREVIEW_COUNT} more songs
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

interface QueueItemDisplayProps {
  item: QueueItem;
  index: number;
  albumArt?: string;
  isHost: boolean;
  currentUserId: string;
  queueLocked: boolean;
  onRemove: () => void;
  onVote: (vote: 'up' | 'down') => void;
  onSelect: () => void;
}

function QueueItemDisplay({ 
  item, 
  index, 
  albumArt, 
  isHost, 
  currentUserId, 
  queueLocked,
  onRemove, 
  onVote, 
  onSelect 
}: QueueItemDisplayProps) {
  const isUserRequest = item.requestedBy === currentUserId;
  
  return (
    <div className="flex items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-b last:border-b-0">
      {/* Position Number */}
      <div className="w-8 text-center text-sm font-medium text-gray-500">
        {index}
      </div>
      
      {/* Album Art */}
      <div className="relative mr-3">
        <img
          src={albumArt || albumArtManager.generateAlbumArt(item.songTitle, item.songArtist)}
          alt={`${item.songTitle} album art`}
          className="w-12 h-12 rounded-md object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = albumArtManager.generateAlbumArt(item.songTitle, item.songArtist);
          }}
        />
      </div>
      
      {/* Song Info */}
      <div className="flex-1 min-w-0 mr-3">
        <h4 className="font-medium text-sm truncate">{item.songTitle}</h4>
        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{item.songArtist}</p>
        <div className="flex items-center mt-1 space-x-2">
          <Badge variant="outline" className="text-xs">
            {item.requestedBy}
          </Badge>
          {item.duration && (
            <span className="text-xs text-gray-500">
              {Math.floor(item.duration / 60)}:{(item.duration % 60).toString().padStart(2, '0')}
            </span>
          )}
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex items-center space-x-1">
        {/* Voting buttons */}
        {!queueLocked && (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onVote('up')}
              className="h-8 w-8 p-0"
            >
              <ThumbsUp className="h-3 w-3" />
            </Button>
            <span className="text-xs text-gray-500 min-w-[1rem] text-center">
              {item.votes || 0}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onVote('down')}
              className="h-8 w-8 p-0"
            >
              <ThumbsDown className="h-3 w-3" />
            </Button>
          </>
        )}
        
        {/* Play button for host */}
        {isHost && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onSelect}
            className="h-8 w-8 p-0"
          >
            <Play className="h-3 w-3" />
          </Button>
        )}
        
        {/* Remove button */}
        {(isHost || isUserRequest) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>
    </div>
  );
}