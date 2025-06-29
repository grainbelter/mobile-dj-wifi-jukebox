import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import { Play, Pause, SkipForward, Volume2, VolumeX, Shuffle, Repeat, Repeat1 } from 'lucide-react';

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
}

interface EnhancedMusicPlayerProps {
  queue: QueueItem[];
  currentTrackIndex: number;
  onNext?: () => void;
  onPrevious?: () => void;
  onTrackChange?: (index: number) => void;
  onPlaybackUpdate?: (position: number, isPlaying: boolean) => void;
}

type RepeatMode = 'none' | 'all' | 'one';

export function EnhancedMusicPlayer({ 
  queue, 
  currentTrackIndex, 
  onNext, 
  onPrevious, 
  onTrackChange,
  onPlaybackUpdate 
}: EnhancedMusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffleMode, setShuffleMode] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('none');
  const [isLoading, setIsLoading] = useState(false);

  const currentTrack = queue[currentTrackIndex];

  // Update audio source when track changes
  useEffect(() => {
    if (audioRef.current && currentTrack) {
      const audio = audioRef.current;
      audio.src = `/api/music/file/${currentTrack.filePath.split('/').pop()}`;
      audio.load();
      setIsLoading(true);
      
      const handleCanPlay = () => {
        setIsLoading(false);
        if (isPlaying) {
          audio.play().catch(console.error);
        }
      };
      
      audio.addEventListener('canplay', handleCanPlay);
      return () => audio.removeEventListener('canplay', handleCanPlay);
    }
  }, [currentTrack, isPlaying]);

  // Audio event handlers
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play().catch(console.error);
      } else {
        handleNext();
      }
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [repeatMode]);

  // Volume control
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Broadcast playback updates
  useEffect(() => {
    onPlaybackUpdate?.(currentTime, isPlaying);
  }, [currentTime, isPlaying, onPlaybackUpdate]);

  const togglePlayPause = async () => {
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

  const handleSeek = (value: number[]) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0]);
    setIsMuted(false);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleShuffle = () => {
    setShuffleMode(!shuffleMode);
  };

  const toggleRepeat = () => {
    const modes: RepeatMode[] = ['none', 'all', 'one'];
    const currentIndex = modes.indexOf(repeatMode);
    setRepeatMode(modes[(currentIndex + 1) % modes.length]);
  };

  const handleNext = () => {
    if (shuffleMode) {
      const randomIndex = Math.floor(Math.random() * queue.length);
      onTrackChange?.(randomIndex);
    } else if (currentTrackIndex < queue.length - 1) {
      onTrackChange?.(currentTrackIndex + 1);
    } else if (repeatMode === 'all') {
      onTrackChange?.(0);
    }
    onNext?.();
  };

  const handlePrevious = () => {
    if (currentTime > 3) {
      // If more than 3 seconds played, restart current track
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
    } else if (currentTrackIndex > 0) {
      onTrackChange?.(currentTrackIndex - 1);
    }
    onPrevious?.();
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getRepeatIcon = () => {
    switch (repeatMode) {
      case 'one': return <Repeat1 className="w-5 h-5" />;
      case 'all': return <Repeat className="w-5 h-5" />;
      default: return <Repeat className="w-5 h-5 opacity-50" />;
    }
  };

  if (!currentTrack) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            <p>No track selected</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <audio ref={audioRef} preload="metadata" />
        
        {/* Album Art and Track Info */}
        <div className="flex items-center space-x-4 mb-6">
          {currentTrack.albumArt ? (
            <img 
              src={currentTrack.albumArt} 
              alt={`${currentTrack.songTitle} album art`}
              className="w-16 h-16 rounded-lg object-cover"
            />
          ) : (
            <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
              <span className="text-gray-400 text-sm">♪</span>
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg truncate">{currentTrack.songTitle}</h3>
            <p className="text-gray-600 truncate">{currentTrack.songArtist}</p>
            {currentTrack.songAlbum && (
              <p className="text-gray-500 text-sm truncate">{currentTrack.songAlbum}</p>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2 mb-6">
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={1}
            onValueChange={handleSeek}
            className="w-full"
          />
          <div className="flex justify-between text-sm text-gray-500">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center space-x-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleShuffle}
            className={shuffleMode ? 'text-blue-600' : 'text-gray-400'}
          >
            <Shuffle className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            onClick={handlePrevious}
            className="min-h-[48px] min-w-[48px]"
          >
            <SkipForward className="w-5 h-5 rotate-180" />
          </Button>

          <Button
            onClick={togglePlayPause}
            disabled={isLoading}
            className="min-h-[48px] min-w-[48px] rounded-full"
            size="lg"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6" />
            )}
          </Button>

          <Button
            variant="ghost"
            onClick={handleNext}
            className="min-h-[48px] min-w-[48px]"
          >
            <SkipForward className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={toggleRepeat}
            className={repeatMode !== 'none' ? 'text-blue-600' : 'text-gray-400'}
          >
            {getRepeatIcon()}
          </Button>
        </div>

        {/* Volume Control */}
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleMute}
            className="min-h-[48px] min-w-[48px]"
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </Button>
          
          <Slider
            value={[isMuted ? 0 : volume]}
            max={1}
            step={0.1}
            onValueChange={handleVolumeChange}
            className="flex-1"
          />
        </div>
      </CardContent>
    </Card>
  );
}