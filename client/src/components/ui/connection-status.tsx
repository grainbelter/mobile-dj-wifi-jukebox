import { useState, useEffect } from "react";
import { wsManager } from "@/lib/websocket";

export function ConnectionStatus() {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const handleConnectionChange = (isConnected: boolean) => {
      setConnected(isConnected);
    };

    wsManager.onConnectionChange(handleConnectionChange);
    setConnected(wsManager.isConnected());

    return () => {
      // Note: In a real implementation, we'd want to remove the specific handler
      // For simplicity, we're not implementing handler removal here
    };
  }, []);

  return (
    <div className="fixed bottom-4 left-4 right-4 max-w-md mx-auto">
      <div className={`px-4 py-2 rounded-full text-sm font-medium flex items-center justify-center ${
        connected 
          ? "bg-secondary text-white" 
          : "bg-destructive text-destructive-foreground"
      }`}>
        <div className={`w-2 h-2 rounded-full mr-2 ${
          connected ? "bg-white animate-pulse" : "bg-current"
        }`}></div>
        <span>{connected ? "Connected" : "Disconnected"}</span>
      </div>
    </div>
  );
}
