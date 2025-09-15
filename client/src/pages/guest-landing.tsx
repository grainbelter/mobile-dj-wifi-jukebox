import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Music, Users, Wifi } from 'lucide-react';
import { useLocation } from 'wouter';

export default function GuestLanding() {
  const [roomCode, setRoomCode] = useState('');
  const [, setLocation] = useLocation();

  const handleJoinRoom = () => {
    if (roomCode.trim()) {
      setLocation(`/guest?room=${roomCode.trim()}`);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleJoinRoom();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="bg-purple-600 rounded-full p-4">
              <Music className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            🎵 Join the Jukebox
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Connect to a music room and add your favorite songs to the queue
          </p>
        </div>

        {/* Join Room Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Enter Room Code</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="room-code">4-Digit Room Code</Label>
              <Input
                id="room-code"
                type="text"
                placeholder="e.g. 1234"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.slice(0, 4))}
                onKeyPress={handleKeyPress}
                className="text-center text-2xl font-mono tracking-wider"
                maxLength={4}
                autoComplete="off"
              />
            </div>
            <Button 
              onClick={handleJoinRoom} 
              className="w-full"
              disabled={roomCode.length !== 4}
            >
              Join Room
            </Button>
          </CardContent>
        </Card>

        {/* Features */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-3 text-center">What you can do:</h3>
            <div className="grid grid-cols-1 gap-3 text-sm">
              <div className="flex items-center space-x-3">
                <Music className="h-4 w-4 text-purple-600 flex-shrink-0" />
                <span>Browse and request songs from the host's library</span>
              </div>
              <div className="flex items-center space-x-3">
                <Users className="h-4 w-4 text-purple-600 flex-shrink-0" />
                <span>Vote on queue songs with other guests</span>
              </div>
              <div className="flex items-center space-x-3">
                <Wifi className="h-4 w-4 text-purple-600 flex-shrink-0" />
                <span>Real-time updates as songs are added and played</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Host Link */}
        <div className="text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            Want to host your own music room?
          </p>
          <Button 
            variant="outline" 
            onClick={() => setLocation('/mobile-host')}
            className="text-sm"
          >
            Start Hosting
          </Button>
        </div>

        {/* Help Link */}
        <div className="text-center">
          <Button 
            variant="ghost" 
            onClick={() => setLocation('/faq')}
            className="text-sm text-purple-600 hover:text-purple-700"
          >
            📋 How does this work? (FAQ)
          </Button>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-500 dark:text-gray-400">
          <p>Mobile DJ - WiFi Jukebox</p>
          <p>Connect. Queue. Enjoy.</p>
        </div>
      </div>
    </div>
  );
}