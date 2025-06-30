import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX,
  Shuffle,
  Repeat,
  Music
} from 'lucide-react';
import { MobileMusic } from '@/lib/mobile-music-loader';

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
}

interface MobileMusicPlayerProps {
  queue: QueueItem[];
  currentTrackIndex: number;
  onNext?: () => void;
  onPrevious?: () => void;
  onTrackChange?: (index: number) => void;
  onPlaybackUpdate?: (position: number, isPlaying: boolean) => void;
}

export function MobileMusicPlayer({ 
  queue, 
  currentTrackIndex, 
  onNext, 
  onPrevious,
  onTrackChange,
  onPlaybackUpdate
}: MobileMusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(75);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'none' | 'all' | 'one'>('none');
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = queue[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current && currentTrack) {
      // Convert file path to server URL for streaming
      const serverUrl = `/api/stream/${encodeURIComponent(currentTrack.filePath)}`;
      audioRef.current.src = serverUrl;
      audioRef.current.load();
      console.log('🎵 Loading audio:', serverUrl);
    }
  }, [currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration || 0);
    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play();
      } else {
        handleNext();
      }
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('durationchange', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('durationchange', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [repeatMode]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    onPlaybackUpdate?.(currentTime, isPlaying);
  }, [currentTime, isPlaying, onPlaybackUpdate]);

  const togglePlay = async () => {
    if (!audioRef.current || !currentTrack) return;

    try {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        await audioRef.current.play();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Playback error:', error);
    }
  };

  const handleNext = () => {
    if (queue.length === 0) return;
    
    let nextIndex;
    if (isShuffled) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else {
      nextIndex = (currentTrackIndex + 1) % queue.length;
    }
    
    onTrackChange?.(nextIndex);
    onNext?.();
  };

  const handlePrevious = () => {
    if (queue.length === 0) return;
    
    let prevIndex;
    if (isShuffled) {
      prevIndex = Math.floor(Math.random() * queue.length);
    } else {
      prevIndex = currentTrackIndex === 0 ? queue.length - 1 : currentTrackIndex - 1;
    }
    
    onTrackChange?.(prevIndex);
    onPrevious?.();
  };

  const handleSeek = (value: number[]) => {
    if (audioRef.current) {
      const newTime = (value[0] / 100) * duration;
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const toggleShuffle = () => {
    setIsShuffled(!isShuffled);
  };

  const toggleRepeat = () => {
    const modes: ('none' | 'all' | 'one')[] = ['none', 'all', 'one'];
    const currentIndex = modes.indexOf(repeatMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setRepeatMode(nextMode);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  if (!currentTrack) {
    return (
      <Card className="bg-gray-50 dark:bg-gray-900">
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <Music className="h-16 w-16 text-gray-400 mx-auto" />
            <div className="space-y-2">
              <p className="text-lg font-medium text-gray-600 dark:text-gray-300">
                No music in queue
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Add songs to start playing
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-800 dark:to-gray-700">
      <CardContent className="p-4 space-y-4">
        <audio ref={audioRef} preload="metadata" />
        
        {/* Track Info */}
        <div className="text-center space-y-2">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-800 dark:to-blue-800 rounded-xl flex items-center justify-center">
            {currentTrack.albumArt ? (
              <img 
                src={currentTrack.albumArt} 
                alt="Album art"
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <Music className="h-10 w-10 text-purple-600 dark:text-purple-300" />
            )}
          </div>
          
          <div className="space-y-1">
            <h3 className="font-semibold text-lg text-gray-900 dark:text-white line-clamp-1">
              {currentTrack.songTitle}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 line-clamp-1">
              {currentTrack.songArtist}
            </p>
            {currentTrack.songAlbum && (
              <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">
                {currentTrack.songAlbum}
              </p>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <Slider
            value={[duration > 0 ? (currentTime / duration) * 100 : 0]}
            onValueChange={handleSeek}
            max={100}
            step={0.1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Main Controls */}
        <div className="flex items-center justify-center space-x-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-12 w-12"
            onClick={handlePrevious}
            disabled={queue.length <= 1}
          >
            <SkipBack className="h-6 w-6" />
          </Button>
          
          <Button
            variant="default"
            size="icon"
            className="h-16 w-16 rounded-full bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600"
            onClick={togglePlay}
          >
            {isPlaying ? (
              <Pause className="h-8 w-8 text-white" />
            ) : (
              <Play className="h-8 w-8 text-white ml-1" />
            )}
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            className="h-12 w-12"
            onClick={handleNext}
            disabled={queue.length <= 1}
          >
            <SkipForward className="h-6 w-6" />
          </Button>
        </div>

        {/* Secondary Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              className={`h-10 w-10 ${isShuffled ? 'text-purple-600 dark:text-purple-400' : 'text-gray-500'}`}
              onClick={toggleShuffle}
            >
              <Shuffle className="h-4 w-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className={`h-10 w-10 ${repeatMode !== 'none' ? 'text-purple-600 dark:text-purple-400' : 'text-gray-500'}`}
              onClick={toggleRepeat}
            >
              <Repeat className="h-4 w-4" />
              {repeatMode === 'one' && (
                <Badge className="absolute -top-1 -right-1 h-4 w-4 rounded-full p-0 text-xs">
                  1
                </Badge>
              )}
            </Button>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10"
              onClick={toggleMute}
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </Button>
            
            <div className="w-20">
              <Slider
                value={[volume]}
                onValueChange={(value) => setVolume(value[0])}
                max={100}
                step={1}
                className="w-full"
                disabled={isMuted}
              />
            </div>
          </div>
        </div>

        {/* Queue Info */}
        <div className="text-center">
          <Badge variant="secondary" className="text-xs">
            {currentTrackIndex + 1} of {queue.length} • Requested by {currentTrack.requestedBy}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}