import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Play, Pause, SkipForward, Volume2 } from "lucide-react";

interface QueueItem {
  id: number;
  songTitle: string;
  songArtist: string;
  songAlbum?: string;
  filePath: string;
  duration?: number;
  requestedBy: string;
  position: number;
}

interface MusicPlayerProps {
  queue: QueueItem[];
  onNext?: () => void;
}

export function MusicPlayer({ queue, onNext }: MusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentSong = queue.length > 0 ? queue[0] : null;

  useEffect(() => {
    if (currentSong && audioRef.current) {
      const audio = audioRef.current;
      const fileName = currentSong.filePath.split('/').pop() || '';
      audio.src = `/api/music/file/${encodeURIComponent(fileName)}`;
      
      // Reset player state
      setCurrentTime(0);
      setIsPlaying(false);
    }
  }, [currentSong]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      if (onNext) {
        onNext();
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
  }, [onNext]);

  const togglePlayPause = () => {
    if (!audioRef.current || !currentSong) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(console.error);
    }
    setIsPlaying(!isPlaying);
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleNext = () => {
    if (onNext) {
      onNext();
    }
  };

  if (!currentSong) {
    return (
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="text-center py-8 text-gray-500">
            <Volume2 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No songs in queue</p>
            <p className="text-sm mt-1">Add songs to start playing</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="text-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Now Playing</h3>
          <p className="text-2xl font-bold text-primary">{currentSong.songTitle}</p>
          <p className="text-lg text-gray-600 mb-1">{currentSong.songArtist}</p>
          {currentSong.songAlbum && (
            <p className="text-sm text-gray-500">{currentSong.songAlbum}</p>
          )}
          <p className="text-xs text-gray-400 mt-2">Requested by {currentSong.requestedBy}</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <Progress value={(currentTime / duration) * 100 || 0} className="mb-2" />
          <div className="flex justify-between text-xs text-gray-500">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center space-x-4">
          <Button
            variant="outline"
            size="lg"
            onClick={togglePlayPause}
            className="min-h-[48px] min-w-[48px]"
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
          </Button>
          
          <Button
            variant="outline"
            size="lg"
            onClick={handleNext}
            disabled={queue.length <= 1}
            className="min-h-[48px] min-w-[48px]"
          >
            <SkipForward className="w-6 h-6" />
          </Button>
        </div>

        <audio
          ref={audioRef}
          preload="metadata"
          onError={(e) => console.error('Audio error:', e)}
        />
      </CardContent>
    </Card>
  );
}