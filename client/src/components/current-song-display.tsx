import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { albumArtManager } from '@/lib/album-art';
import { Music, Heart, Share2, Mic, Eye } from 'lucide-react';

interface CurrentSongDisplayProps {
  songTitle?: string;
  songArtist?: string;
  songAlbum?: string;
  albumArt?: string;
  isPlaying?: boolean;
  showLyrics?: boolean;
  showKaraoke?: boolean;
  roomCode?: string;
}

export function CurrentSongDisplay({
  songTitle,
  songArtist,
  songAlbum,
  albumArt,
  isPlaying = false,
  showLyrics = false,
  showKaraoke = false,
  roomCode
}: CurrentSongDisplayProps) {
  const [generatedAlbumArt, setGeneratedAlbumArt] = useState<string>('');

  useEffect(() => {
    if (songTitle && songArtist && !albumArt) {
      albumArtManager.getAlbumArt(songTitle, songArtist).then(setGeneratedAlbumArt);
    }
  }, [songTitle, songArtist, albumArt]);

  const displayArt = albumArt || generatedAlbumArt;

  if (!songTitle || !songArtist) {
    return (
      <Card className="w-full">
        <CardContent className="p-6 text-center">
          <Music className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-600 dark:text-gray-300">
            No song playing
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {roomCode ? `Connected to room ${roomCode}` : 'Waiting for music...'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Song Display */}
      <Card className="w-full overflow-hidden">
        <div className="relative">
          {/* Album Art Background */}
          <div className="relative h-64 bg-gradient-to-br from-purple-900 to-pink-900">
            {displayArt && (
              <img
                src={displayArt}
                alt={`${songTitle} album art`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = albumArtManager.generateAlbumArt(songTitle, songArtist);
                }}
              />
            )}
            
            {/* Overlay */}
            <div className="absolute inset-0 bg-black bg-opacity-40" />
            
            {/* Playing indicator */}
            {isPlaying && (
              <div className="absolute top-4 right-4">
                <Badge className="bg-green-500 text-white animate-pulse">
                  <Music className="h-3 w-3 mr-1" />
                  Now Playing
                </Badge>
              </div>
            )}
          </div>
          
          {/* Song Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <h1 className="text-2xl font-bold mb-2 text-shadow-lg">{songTitle}</h1>
            <p className="text-lg text-gray-200 text-shadow-md">{songArtist}</p>
            {songAlbum && (
              <p className="text-sm text-gray-300 text-shadow-md">{songAlbum}</p>
            )}
          </div>
        </div>
      </Card>

      {/* Lyrics/Karaoke Display */}
      {(showLyrics || showKaraoke) && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                {showKaraoke ? (
                  <Mic className="h-5 w-5 text-purple-600" />
                ) : (
                  <Eye className="h-5 w-5 text-blue-600" />
                )}
                <h3 className="font-medium">
                  {showKaraoke ? 'Karaoke Mode' : 'Lyrics'}
                </h3>
              </div>
              <Badge variant="outline">
                {songTitle} - {songArtist}
              </Badge>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 min-h-32">
              {showKaraoke ? (
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600 mb-4">
                    🎤 Karaoke Mode Active
                  </div>
                  <p className="text-gray-600 dark:text-gray-400">
                    Lyrics display with highlighting would appear here.
                    Perfect for singing along to "{songTitle}"!
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <div className="text-lg font-medium text-blue-600 mb-4">
                    📝 Lyrics Display
                  </div>
                  <p className="text-gray-600 dark:text-gray-400">
                    Song lyrics for "{songTitle}" by {songArtist} would be displayed here.
                    Follow along with the music!
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Room Info */}
      {roomCode && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Connected to Room</h4>
                <p className="text-2xl font-bold text-purple-600">{roomCode}</p>
              </div>
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-1" />
                Share
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}