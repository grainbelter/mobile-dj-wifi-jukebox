import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { wsManager } from "@/lib/websocket";
import { Room, QueueItem, WSMessage } from "@shared/schema";
import { ConnectionStatus } from "@/components/ui/connection-status";
import { useToast } from "@/hooks/use-toast";
import { MusicPlayer } from "@/components/music-player";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Scan } from "lucide-react";

export default function Host() {
  const [room, setRoom] = useState<Room | null>(null);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [userCount, setUserCount] = useState(0);
  const { toast } = useToast();

  // Music library scanning mutation
  const scanMutation = useMutation({
    mutationFn: () => apiRequest("/api/music/scan", { method: "POST" }),
    onSuccess: (data: any) => {
      toast({
        title: "Library Scanned",
        description: `Found ${data.count} music files`,
      });
    },
    onError: () => {
      toast({
        title: "Scan Failed",
        description: "Could not scan music library",
        variant: "destructive",
      });
    },
  });

  // Create room on component mount
  const { data: createdRoom, isLoading } = useQuery({
    queryKey: ["/api/rooms"],
    queryFn: async () => {
      const response = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to create room");
      }
      return response.json();
    },
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (createdRoom) {
      setRoom(createdRoom);
      // Connect to WebSocket
      wsManager.connect();
    }
  }, [createdRoom]);

  useEffect(() => {
    const handleMessage = (message: WSMessage) => {
      if (!room) return;

      switch (message.type) {
        case "queue_updated":
          if (message.roomCode === room.code) {
            setQueue(message.queue as any);
          }
          break;
        case "user_count_updated":
          if (message.roomCode === room.code) {
            setUserCount(message.count);
          }
          break;
        case "error":
          toast({
            title: "Error",
            description: message.message,
            variant: "destructive",
          });
          break;
      }
    };

    wsManager.onMessage(handleMessage);

    return () => {
      wsManager.disconnect();
    };
  }, [room, toast]);

  const copyRoomCode = async () => {
    if (!room) return;
    
    try {
      await navigator.clipboard.writeText(room.code);
      toast({
        title: "Copied!",
        description: "Room code copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Could not copy room code",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 max-w-md mx-auto">
        <div className="text-center pt-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Music Queue</h1>
          <p className="text-gray-600">Creating room...</p>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="p-4 max-w-md mx-auto">
        <div className="text-center pt-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Music Queue</h1>
          <p className="text-gray-600">Failed to create room</p>
          <Button asChild className="mt-4">
            <Link href="/">Try Again</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-md mx-auto">
      {/* Header */}
      <div className="text-center mb-8 pt-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Music Queue</h1>
        <p className="text-gray-600">Host a music session</p>
      </div>

      {/* Room Code Display */}
      <Card className="mb-6">
        <CardContent className="pt-6 text-center">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Your Room Code</h2>
          <div className="bg-primary text-primary-foreground rounded-xl p-6 mb-4">
            <span className="text-4xl font-bold tracking-wider">{room.code}</span>
          </div>
          <p className="text-sm text-gray-600 mb-3">Share this code with your guests</p>
          <div className="flex space-x-2">
            <Button 
              variant="secondary" 
              size="sm"
              onClick={copyRoomCode}
              className="min-h-[48px] flex-1"
            >
              Copy Code
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => scanMutation.mutate()}
              disabled={scanMutation.isPending}
              className="min-h-[48px]"
            >
              <Scan className="w-4 h-4 mr-2" />
              {scanMutation.isPending ? "Scanning..." : "Load Music"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Music Player */}
      <MusicPlayer 
        queue={queue} 
        onNext={() => {
          // TODO: Implement queue advance functionality
          toast({
            title: "Next Song",
            description: "Advanced to next song in queue",
          });
        }}
      />

      {/* Current Queue */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Current Queue</h2>
            <Badge variant="secondary">{queue.length}</Badge>
          </div>
          
          {queue.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No songs in queue yet</p>
              <p className="text-sm mt-1">Guests can add songs once they join</p>
            </div>
          ) : (
            <div className="space-y-3">
              {queue.map((item, index) => (
                <div key={item.id} className="flex items-center p-3 bg-gray-50 rounded-xl">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold mr-3 text-white ${
                    index === 0 ? "bg-primary" : "bg-gray-400"
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.songTitle}</p>
                    <p className="text-sm text-gray-600">{item.songArtist} • Added by {item.requestedBy}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-500 text-center">Queue updates in real-time</p>
          </div>
        </CardContent>
      </Card>

      {/* Connected Users */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Connected Users</h3>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-secondary rounded-full"></div>
            <span className="text-sm text-gray-600">
              {userCount} user{userCount !== 1 ? 's' : ''} connected
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <Button asChild variant="outline" className="w-full min-h-[48px]">
        <Link href="/guest">Switch to Guest View</Link>
      </Button>

      <ConnectionStatus />
    </div>
  );
}
