import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { wsManager } from "@/lib/websocket";
import { fallbackSongs, Song } from "@/lib/songs";
import { WSMessage } from "@shared/schema";
import { ConnectionStatus } from "@/components/ui/connection-status";
import { useToast } from "@/hooks/use-toast";
import { Search } from "lucide-react";

interface QueueItem {
  id: number;
  songTitle: string;
  songArtist: string;
  requestedBy: string;
  position: number;
}

export default function Guest() {
  const [roomCode, setRoomCode] = useState("");
  const [userName, setUserName] = useState("");
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [myRequests, setMyRequests] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  useEffect(() => {
    wsManager.connect();

    const handleMessage = (message: WSMessage) => {
      switch (message.type) {
        case "queue_updated":
          if (message.roomCode === currentRoom) {
            // Update my requests based on the current queue
            const currentUserName = userName || "Anonymous";
            const myRequestsInQueue = message.queue
              .filter(item => item.requestedBy === currentUserName)
              .map(item => `${item.songTitle} - ${item.songArtist}`);
            setMyRequests(new Set(myRequestsInQueue));
          }
          break;
        case "error":
          toast({
            title: "Error",
            description: message.message,
            variant: "destructive",
          });
          setIsJoining(false);
          break;
      }
    };

    wsManager.onMessage(handleMessage);

    return () => {
      wsManager.disconnect();
    };
  }, [currentRoom, userName, toast]);

  const joinRoom = () => {
    if (!roomCode || roomCode.length !== 4) {
      toast({
        title: "Invalid Room Code",
        description: "Please enter a 4-digit room code",
        variant: "destructive",
      });
      return;
    }

    setIsJoining(true);
    const finalUserName = userName.trim() || "Anonymous";

    wsManager.send({
      type: "join_room",
      roomCode: roomCode,
      userName: finalUserName,
    });

    // Set current room after sending join message
    setCurrentRoom(roomCode);
    setUserName(finalUserName);
    setIsJoining(false);
  };

  const addToQueue = (songTitle: string, songArtist: string) => {
    if (!currentRoom) return;

    const requestKey = `${songTitle} - ${songArtist}`;
    if (myRequests.has(requestKey)) {
      toast({
        title: "Already Requested",
        description: "You have already added this song to the queue",
        variant: "destructive",
      });
      return;
    }

    wsManager.send({
      type: "add_to_queue",
      roomCode: currentRoom,
      songTitle,
      songArtist,
      requestedBy: userName,
    });

    // Optimistically add to my requests
    setMyRequests(prev => new Set([...prev, requestKey]));

    toast({
      title: "Song Added",
      description: `${songTitle} has been added to the queue`,
    });
  };

  const leaveRoom = () => {
    setCurrentRoom(null);
    setMyRequests(new Set());
    setRoomCode("");
  };

  if (!currentRoom) {
    return (
      <div className="p-4 max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8 pt-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Music Queue</h1>
          <p className="text-gray-600">Join a music session</p>
        </div>

        {/* Join Room Section */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Enter Room Code</h2>
            <div className="space-y-4">
              <Input
                type="text"
                placeholder="Enter 4-digit code"
                maxLength={4}
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, ''))}
                className="text-2xl text-center py-4 font-mono tracking-widest min-h-[48px]"
              />
              <Input
                type="text"
                placeholder="Your name (optional)"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="py-3 min-h-[48px]"
              />
              <Button
                onClick={joinRoom}
                disabled={isJoining || !roomCode || roomCode.length !== 4}
                className="w-full py-4 text-lg font-semibold min-h-[48px]"
              >
                {isJoining ? "Joining..." : "Join Room"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <Button asChild variant="outline" className="w-full min-h-[48px]">
          <Link href="/host">Switch to Host View</Link>
        </Button>

        <ConnectionStatus />
      </div>
    );
  }

  return (
    <div className="p-4 max-w-md mx-auto">
      {/* Header */}
      <div className="text-center mb-8 pt-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Music Queue</h1>
        <p className="text-gray-600">Connected to room {currentRoom}</p>
      </div>

      {/* Song Selection */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Available Songs</h2>
            <Button onClick={leaveRoom} variant="outline" size="sm">
              Leave Room
            </Button>
          </div>

          <div className="space-y-3">
            {availableSongs.map((song) => {
              const requestKey = `${song.title} - ${song.artist}`;
              const isRequested = myRequests.has(requestKey);
              
              return (
                <div
                  key={requestKey}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{song.title}</p>
                    <p className="text-sm text-gray-600">{song.artist}</p>
                  </div>
                  <Button
                    onClick={() => addToQueue(song.title, song.artist)}
                    disabled={isRequested}
                    className="min-h-[48px]"
                    variant={isRequested ? "secondary" : "default"}
                  >
                    {isRequested ? "Added" : "Add"}
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Your Requests */}
      {myRequests.size > 0 && (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Your Requests</h3>
            <div className="space-y-2">
              {Array.from(myRequests).map((request) => (
                <div
                  key={request}
                  className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg"
                >
                  <span className="text-sm font-medium text-green-800">{request}</span>
                  <Badge variant="secondary" className="text-green-600">Added</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <ConnectionStatus />
    </div>
  );
}
