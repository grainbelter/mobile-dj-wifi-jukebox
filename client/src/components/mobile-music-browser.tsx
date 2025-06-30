import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Search, 
  Music, 
  Plus, 
  Clock, 
  User, 
  Disc,
  Filter,
  Check
} from 'lucide-react';
import { MobileMusic } from '@/lib/mobile-music-loader';

interface MobileMusicBrowserProps {
  musicLibrary: MobileMusic[];
  onAddToQueue: (song: MobileMusic) => void;
  addedSongs?: Set<string>;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isLoading?: boolean;
}

export function MobileMusicBrowser({
  musicLibrary,
  onAddToQueue,
  addedSongs = new Set(),
  searchQuery,
  onSearchChange,
  isLoading = false
}: MobileMusicBrowserProps) {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'artist' | 'album'>('all');
  const [sortBy, setSortBy] = useState<'title' | 'artist' | 'album'>('title');

  const filteredMusic = musicLibrary.filter(song => {
    if (!searchQuery.trim()) return true;
    
    const query = searchQuery.toLowerCase();
    const matchesTitle = song.title.toLowerCase().includes(query);
    const matchesArtist = song.artist.toLowerCase().includes(query);
    const matchesAlbum = song.album?.toLowerCase().includes(query);
    
    switch (selectedFilter) {
      case 'artist':
        return matchesArtist;
      case 'album':
        return matchesAlbum;
      default:
        return matchesTitle || matchesArtist || matchesAlbum;
    }
  });

  const sortedMusic = [...filteredMusic].sort((a, b) => {
    switch (sortBy) {
      case 'artist':
        return a.artist.localeCompare(b.artist);
      case 'album':
        return (a.album || '').localeCompare(b.album || '');
      default:
        return a.title.localeCompare(b.title);
    }
  });

  const handleAddToQueue = (song: MobileMusic) => {
    onAddToQueue(song);
  };

  const groupedByArtist = sortedMusic.reduce((acc, song) => {
    const artist = song.artist;
    if (!acc[artist]) {
      acc[artist] = [];
    }
    acc[artist].push(song);
    return acc;
  }, {} as Record<string, MobileMusic[]>);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <div className="space-y-2">
              <p className="text-lg font-medium text-gray-600 dark:text-gray-300">
                Loading Music Library
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Scanning your music files...
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  console.log('🎵 MobileMusicBrowser received:', musicLibrary.length, 'songs');
  console.log('📊 MobileMusicBrowser props:', { 
    musicLibrary, 
    length: musicLibrary?.length,
    isLoading,
    searchQuery 
  });

  if (musicLibrary.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <Music className="h-16 w-16 text-gray-400 mx-auto" />
            <div className="space-y-2">
              <p className="text-lg font-medium text-gray-600 dark:text-gray-300">
                No Music Found
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Add music files to your Music folder to get started
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search songs, artists, or albums..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 h-12 text-base"
          />
        </div>

        {/* Filter and Sort Controls */}
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-lg border overflow-hidden">
            {(['all', 'artist', 'album'] as const).map((filter) => (
              <Button
                key={filter}
                variant={selectedFilter === filter ? 'default' : 'ghost'}
                size="sm"
                className="rounded-none border-0 h-10 px-4"
                onClick={() => setSelectedFilter(filter)}
              >
                {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </Button>
            ))}
          </div>
          
          <div className="flex rounded-lg border overflow-hidden">
            {(['title', 'artist', 'album'] as const).map((sort) => (
              <Button
                key={sort}
                variant={sortBy === sort ? 'default' : 'ghost'}
                size="sm"
                className="rounded-none border-0 h-10 px-4"
                onClick={() => setSortBy(sort)}
              >
                {sort.charAt(0).toUpperCase() + sort.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="flex justify-between items-center">
          <Badge variant="secondary">
            {sortedMusic.length} song{sortedMusic.length !== 1 ? 's' : ''}
          </Badge>
          {searchQuery && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSearchChange('')}
              className="text-xs"
            >
              Clear search
            </Button>
          )}
        </div>

        <Separator />

        {/* Music List */}
        <ScrollArea className="h-96">
          <div className="space-y-2">
            {sortBy === 'artist' ? (
              // Grouped by Artist View
              Object.entries(groupedByArtist).map(([artist, songs]) => (
                <div key={artist} className="space-y-2">
                  <div className="flex items-center gap-2 px-2 py-1">
                    <User className="h-4 w-4 text-gray-500" />
                    <span className="font-medium text-sm text-gray-700 dark:text-gray-300">
                      {artist}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {songs.length}
                    </Badge>
                  </div>
                  {songs.map((song) => (
                    <SongItem
                      key={song.id}
                      song={song}
                      onAddToQueue={handleAddToQueue}
                      isAdded={addedSongs.has(song.id)}
                    />
                  ))}
                </div>
              ))
            ) : (
              // Regular List View
              sortedMusic.map((song) => (
                <SongItem
                  key={song.id}
                  song={song}
                  onAddToQueue={handleAddToQueue}
                  isAdded={addedSongs.has(song.id)}
                />
              ))
            )}
          </div>
        </ScrollArea>

        {sortedMusic.length === 0 && searchQuery && (
          <div className="text-center py-8 space-y-2">
            <Search className="h-12 w-12 text-gray-400 mx-auto" />
            <p className="text-sm text-gray-600 dark:text-gray-300">
              No songs found for "{searchQuery}"
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSearchChange('')}
            >
              Clear search
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface SongItemProps {
  song: MobileMusic;
  onAddToQueue: (song: MobileMusic) => void;
  isAdded: boolean;
}

function SongItem({ song, onAddToQueue, isAdded }: SongItemProps) {
  return (
    <Card className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
      <CardContent className="p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {/* Album Art or Music Icon */}
            <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-800 dark:to-blue-800 rounded-lg flex items-center justify-center flex-shrink-0">
              {song.albumArt ? (
                <img 
                  src={song.albumArt} 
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
                {song.title}
              </h4>
              <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                <span className="line-clamp-1">{song.artist}</span>
                {song.album && (
                  <>
                    <span>•</span>
                    <span className="line-clamp-1">{song.album}</span>
                  </>
                )}
              </div>
              {song.duration && (
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Clock className="h-3 w-3" />
                  <span>{Math.floor(song.duration / 60)}:{(song.duration % 60).toString().padStart(2, '0')}</span>
                </div>
              )}
            </div>
          </div>
          
          {/* Add Button */}
          <Button
            variant={isAdded ? "secondary" : "default"}
            size="sm"
            className="h-10 w-10 rounded-full flex-shrink-0"
            onClick={() => onAddToQueue(song)}
            disabled={isAdded}
          >
            {isAdded ? (
              <Check className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}