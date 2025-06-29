import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronUp, ChevronDown, X, ThumbsUp, ThumbsDown, GripVertical, Music } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface QueueItem {
  id: number;
  songTitle: string;
  songArtist: string;
  songAlbum?: string;
  filePath: string;
  duration?: number;
  albumArt?: string;
  requestedBy: string;
  position: number;
  votes?: number;
  trackNumber?: number;
  genre?: string;
}

interface EnhancedQueueProps {
  queue: QueueItem[];
  currentTrackId?: number;
  isHost?: boolean;
  currentUserId?: string;
  onReorder?: (fromIndex: number, toIndex: number) => void;
  onRemove?: (itemId: number) => void;
  onVote?: (itemId: number, vote: 'up' | 'down') => void;
  onClear?: () => void;
  onTrackSelect?: (index: number) => void;
}

export function EnhancedQueue({
  queue,
  currentTrackId,
  isHost = false,
  currentUserId = 'guest',
  onReorder,
  onRemove,
  onVote,
  onClear,
  onTrackSelect
}: EnhancedQueueProps) {
  const [draggedItem, setDraggedItem] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedItem(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedItem !== null && draggedItem !== dropIndex) {
      onReorder?.(draggedItem, dropIndex);
    }
    setDraggedItem(null);
  };

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      onReorder?.(index, index - 1);
    }
  };

  const handleMoveDown = (index: number) => {
    if (index < queue.length - 1) {
      onReorder?.(index, index + 1);
    }
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const sortedQueue = queue.sort((a, b) => {
    // If voting is enabled, sort by votes (descending), then by position
    if (a.votes !== undefined && b.votes !== undefined) {
      if (a.votes !== b.votes) {
        return b.votes - a.votes;
      }
    }
    return a.position - b.position;
  });

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Queue ({queue.length} songs)</CardTitle>
          {isHost && queue.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={onClear}
              className="text-red-600 hover:text-red-700"
            >
              Clear Queue
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-2">
        {queue.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Music className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No songs in queue</p>
            <p className="text-sm">Add songs from the library to get started</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {sortedQueue.map((item, index) => {
              const isCurrentTrack = item.id === currentTrackId;
              const canMoveUp = index > 0;
              const canMoveDown = index < queue.length - 1;
              
              return (
                <div
                  key={item.id}
                  className={`
                    flex items-center p-3 border rounded-xl transition-all
                    ${isCurrentTrack 
                      ? 'bg-blue-50 border-blue-200 shadow-sm' 
                      : 'hover:bg-gray-50 border-gray-200'
                    }
                    ${draggedItem === index ? 'opacity-50' : ''}
                  `}
                  draggable={!isCurrentTrack}
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, index)}
                >
                  {/* Drag Handle */}
                  {!isCurrentTrack && (
                    <div className="cursor-move text-gray-400 mr-2">
                      <GripVertical className="w-4 h-4" />
                    </div>
                  )}
                  
                  {/* Album Art */}
                  <div className="flex-shrink-0 mr-3">
                    {item.albumArt ? (
                      <img 
                        src={item.albumArt} 
                        alt="Album art"
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                        <Music className="w-5 h-5 text-gray-400" />
                      </div>
                    )}
                  </div>
                  
                  {/* Song Info */}
                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onTrackSelect?.(index)}>
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-medium text-sm truncate">{item.songTitle}</h4>
                      {isCurrentTrack && (
                        <Badge variant="default" className="text-xs">Playing</Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 truncate">{item.songArtist}</p>
                    {item.songAlbum && (
                      <p className="text-xs text-gray-500 truncate">{item.songAlbum}</p>
                    )}
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-gray-500">by {item.requestedBy}</span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500">{formatDuration(item.duration)}</span>
                      {item.votes !== undefined && item.votes > 0 && (
                        <>
                          <span className="text-xs text-gray-400">•</span>
                          <Badge variant="secondary" className="text-xs">
                            {item.votes} votes
                          </Badge>
                        </>
                      )}
                    </div>
                  </div>
                  
                  {/* Controls */}
                  <div className="flex items-center space-x-1 ml-2">
                    {/* Voting Buttons */}
                    {!isCurrentTrack && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => onVote?.(item.id, 'up')}
                        >
                          <ThumbsUp className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => onVote?.(item.id, 'down')}
                        >
                          <ThumbsDown className="w-3 h-3" />
                        </Button>
                      </>
                    )}
                    
                    {/* Reorder Buttons */}
                    {(isHost || item.requestedBy === currentUserId) && !isCurrentTrack && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleMoveUp(index)}
                          disabled={!canMoveUp}
                        >
                          <ChevronUp className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleMoveDown(index)}
                          disabled={!canMoveDown}
                        >
                          <ChevronDown className="w-3 h-3" />
                        </Button>
                      </>
                    )}
                    
                    {/* Remove Button */}
                    {(isHost || item.requestedBy === currentUserId) && !isCurrentTrack && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                        onClick={() => onRemove?.(item.id)}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}