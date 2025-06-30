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

interface MobileQueueProps {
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
}

export function MobileQueue({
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
  showKaraoke = false
}: MobileQueueProps) {
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [showFullQueue, setShowFullQueue] = useState(false);
  const PREVIEW_COUNT = 5;

  const currentTrackIndex = queue.findIndex(item => item.id === currentTrackId);
  const upcomingQueue = queue.slice(currentTrackIndex + 1);
  const totalDuration = queue.reduce((sum, item) => sum + (item.duration || 0), 0);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    setDraggedItem(itemId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem === targetId) return;
    
    const fromIndex = queue.findIndex(item => item.id === draggedItem);
    const toIndex = queue.findIndex(item => item.id === targetId);
    
    if (fromIndex !== -1 && toIndex !== -1) {
      onReorder?.(fromIndex, toIndex);
    }
    
    setDraggedItem(null);
  };

  const handleVote = (itemId: string, vote: 'up' | 'down') => {
    onVote?.(itemId, vote);
  };

  const handleRemove = (itemId: string) => {
    onRemove?.(itemId);
  };

  const handleTrackSelect = (index: number) => {
    onTrackSelect?.(index);
  };

  if (queue.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <Music className="h-16 w-16 text-gray-400 mx-auto" />
            <div className="space-y-2">
              <p className="text-lg font-medium text-gray-600 dark:text-gray-300">
                Queue is empty
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {isHost ? 'Load music and start adding songs' : 'Browse the library to add songs'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Queue</CardTitle>
            <CardDescription className="flex items-center gap-4 mt-1">
              <span>{queue.length} song{queue.length !== 1 ? 's' : ''}</span>
              {totalDuration > 0 && (
                <>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{formatTime(totalDuration)}</span>
                  </div>
                </>
              )}
              {isHost && connectedGuests > 0 && (
                <>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    <span>{connectedGuests} guest{connectedGuests !== 1 ? 's' : ''}</span>
                  </div>
                </>
              )}
            </CardDescription>
          </div>
          
          {isHost && queue.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={onClear}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="p-4 pt-0">
        <ScrollArea className="h-96">
          <div className="space-y-2">
            {queue.map((item, index) => {
              const isCurrentTrack = item.id === currentTrackId;
              const isPast = currentTrackIndex >= 0 && index < currentTrackIndex;
              
              return (
                <Card 
                  key={item.id}
                  className={`
                    transition-all duration-200 cursor-pointer
                    ${isCurrentTrack ? 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-700' : ''}
                    ${isPast ? 'opacity-60' : ''}
                    ${draggedItem === item.id ? 'opacity-50 scale-95' : ''}
                    hover:bg-gray-50 dark:hover:bg-gray-800
                  `}
                  draggable={isHost && !isPast}
                  onDragStart={(e) => handleDragStart(e, item.id)}
                  onDragEnd={handleDragEnd}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, item.id)}
                  onClick={() => isHost && !isPast && handleTrackSelect(index)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center gap-3">
                      {/* Position Number */}
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex-shrink-0">
                        {isCurrentTrack ? (
                          <Play className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                        ) : (
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                            {index + 1}
                          </span>
                        )}
                      </div>
                      
                      {/* Album Art */}
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-800 dark:to-blue-800 rounded-lg flex items-center justify-center flex-shrink-0">
                        {item.albumArt ? (
                          <img 
                            src={item.albumArt} 
                            alt="Album art"
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <Music className="h-6 w-6 text-purple-600 dark:text-purple-300" />
                        )}
                      </div>
                      
                      {/* Song Info */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <h4 className="font-medium text-sm text-gray-900 dark:text-white line-clamp-1">
                          {item.songTitle}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                          <span className="line-clamp-1">{item.songArtist}</span>
                          {item.songAlbum && (
                            <>
                              <span>•</span>
                              <span className="line-clamp-1">{item.songAlbum}</span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <Badge variant="secondary" className="text-xs">
                            {item.requestedBy}
                          </Badge>
                          {item.duration && (
                            <div className="flex items-center gap-1 text-gray-500">
                              <Clock className="h-3 w-3" />
                              <span>{formatTime(item.duration)}</span>
                            </div>
                          )}
                          {typeof item.votes === 'number' && (
                            <Badge 
                              variant={item.votes > 0 ? 'default' : item.votes < 0 ? 'destructive' : 'secondary'}
                              className="text-xs"
                            >
                              {item.votes > 0 ? `+${item.votes}` : item.votes}
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {/* Voting Buttons for Guests */}
                        {!isHost && !isPast && (
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleVote(item.id, 'up');
                              }}
                            >
                              <ThumbsUp className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleVote(item.id, 'down');
                              }}
                            >
                              <ThumbsDown className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                        
                        {/* Remove Button for Host */}
                        {isHost && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemove(item.id);
                            }}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        )}
                        
                        {/* Drag Handle for Host */}
                        {isHost && !isPast && (
                          <div className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600">
                            <GripVertical className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
        
        {/* Queue Instructions */}
        {isHost && queue.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-xs text-blue-800 dark:text-blue-200">
              Tap songs to play • Drag to reorder • Guests can vote with 👍👎
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}