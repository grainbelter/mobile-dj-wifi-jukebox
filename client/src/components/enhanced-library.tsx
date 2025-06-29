import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Music, Clock, Plus, Filter } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Song {
  title: string;
  artist: string;
  album?: string;
  filePath: string;
  fileName: string;
  duration?: number;
  trackNumber?: number;
  genre?: string;
  year?: number;
  albumArt?: string;
}

interface EnhancedLibraryProps {
  library: Song[];
  isLoading?: boolean;
  onAddToQueue: (song: Song) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  addedSongs?: Set<string>;
}

export function EnhancedLibrary({
  library,
  isLoading = false,
  onAddToQueue,
  searchQuery,
  onSearchChange,
  addedSongs = new Set()
}: EnhancedLibraryProps) {
  const [sortBy, setSortBy] = useState<'title' | 'artist' | 'album' | 'year' | 'duration'>('title');
  const [filterGenre, setFilterGenre] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  // Get unique genres for filter
  const genres = useMemo(() => {
    const uniqueGenres = [...new Set(library.map(song => song.genre).filter(Boolean))];
    return uniqueGenres.sort();
  }, [library]);

  // Filter and sort library
  const filteredAndSortedLibrary = useMemo(() => {
    let filtered = library;

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(song =>
        song.title.toLowerCase().includes(query) ||
        song.artist.toLowerCase().includes(query) ||
        song.album?.toLowerCase().includes(query) ||
        song.genre?.toLowerCase().includes(query)
      );
    }

    // Apply genre filter
    if (filterGenre !== 'all') {
      filtered = filtered.filter(song => song.genre === filterGenre);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'artist':
          return a.artist.localeCompare(b.artist);
        case 'album':
          return (a.album || '').localeCompare(b.album || '');
        case 'year':
          return (b.year || 0) - (a.year || 0);
        case 'duration':
          return (b.duration || 0) - (a.duration || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [library, searchQuery, filterGenre, sortBy]);

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getSongKey = (song: Song) => `${song.title} - ${song.artist}`;

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="text-center py-8 text-gray-500">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p>Loading music library...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between mb-4">
          <CardTitle className="text-lg">Music Library ({library.length} songs)</CardTitle>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
            >
              {viewMode === 'list' ? 'Grid' : 'List'}
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            type="text"
            placeholder="Search songs, artists, albums, genres..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 min-h-[48px]"
          />
        </div>

        {/* Filters and Sort */}
        <div className="flex flex-wrap gap-2 mb-4">
          <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="artist">Artist</SelectItem>
              <SelectItem value="album">Album</SelectItem>
              <SelectItem value="year">Year</SelectItem>
              <SelectItem value="duration">Duration</SelectItem>
            </SelectContent>
          </Select>

          {genres.length > 0 && (
            <Select value={filterGenre} onValueChange={setFilterGenre}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Genre" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Genres</SelectItem>
                {genres.map(genre => (
                  <SelectItem key={genre} value={genre || ''}>{genre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </CardHeader>

      <CardContent>
        {filteredAndSortedLibrary.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Music className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No songs found</p>
            {searchQuery && <p className="text-sm mt-1">Try a different search term</p>}
          </div>
        ) : viewMode === 'grid' ? (
          /* Grid View */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredAndSortedLibrary.map((song) => {
              const songKey = getSongKey(song);
              const isAdded = addedSongs.has(songKey);

              return (
                <Card key={songKey} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    {/* Album Art */}
                    <div className="aspect-square mb-3 bg-gray-100 rounded-lg overflow-hidden">
                      {song.albumArt ? (
                        <img 
                          src={song.albumArt} 
                          alt={`${song.title} album art`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Music className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Song Info */}
                    <div className="space-y-1 mb-3">
                      <h3 className="font-medium text-sm line-clamp-2">{song.title}</h3>
                      <p className="text-xs text-gray-600 line-clamp-1">{song.artist}</p>
                      {song.album && (
                        <p className="text-xs text-gray-500 line-clamp-1">{song.album}</p>
                      )}
                      
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span>{formatDuration(song.duration)}</span>
                        {song.year && <span>{song.year}</span>}
                      </div>
                      
                      {song.genre && (
                        <Badge variant="secondary" className="text-xs">
                          {song.genre}
                        </Badge>
                      )}
                    </div>

                    <Button
                      onClick={() => onAddToQueue(song)}
                      disabled={isAdded}
                      className="w-full min-h-[40px] text-xs"
                      variant={isAdded ? "secondary" : "default"}
                    >
                      {isAdded ? "Added" : <><Plus className="w-3 h-3 mr-1" /> Add</>}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          /* List View */
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredAndSortedLibrary.map((song) => {
              const songKey = getSongKey(song);
              const isAdded = addedSongs.has(songKey);

              return (
                <div
                  key={songKey}
                  className="flex items-center p-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  {/* Album Art */}
                  <div className="flex-shrink-0 mr-3">
                    {song.albumArt ? (
                      <img 
                        src={song.albumArt} 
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
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-medium text-sm truncate">{song.title}</h3>
                      {song.trackNumber && (
                        <Badge variant="outline" className="text-xs">
                          #{song.trackNumber}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 truncate">{song.artist}</p>
                    {song.album && (
                      <p className="text-xs text-gray-500 truncate">{song.album}</p>
                    )}
                    
                    <div className="flex items-center space-x-2 mt-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">{formatDuration(song.duration)}</span>
                      {song.year && (
                        <>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-500">{song.year}</span>
                        </>
                      )}
                      {song.genre && (
                        <>
                          <span className="text-xs text-gray-400">•</span>
                          <Badge variant="secondary" className="text-xs">
                            {song.genre}
                          </Badge>
                        </>
                      )}
                    </div>
                  </div>

                  <Button
                    onClick={() => onAddToQueue(song)}
                    disabled={isAdded}
                    className="min-h-[48px] ml-3"
                    variant={isAdded ? "secondary" : "default"}
                  >
                    {isAdded ? "Added" : <><Plus className="w-4 h-4 mr-1" /> Add</>}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}