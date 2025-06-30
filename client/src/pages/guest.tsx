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
  console.log("Guest component mounted - minimal version");
  return (
    <div style={{ padding: '20px', backgroundColor: 'yellow', minHeight: '100vh' }}>
      <h1 style={{ color: 'red', fontSize: '48px' }}>MINIMAL GUEST PAGE WORKING</h1>
      <p style={{ fontSize: '24px', color: 'blue' }}>If you see this, the component renders fine!</p>
    </div>
  );
}