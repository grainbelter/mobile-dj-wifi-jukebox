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
    <div className="fixed top-4 right-4 z-50">
      <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center ${
        connected 
          ? "bg-green-500 text-white" 
          : "bg-red-500 text-white"
      }`}>
        <div className={`w-1.5 h-1.5 rounded-full mr-2 ${
          connected ? "bg-white animate-pulse" : "bg-current"
        }`}></div>
        <span>{connected ? "Connected" : "Disconnected"}</span>
      </div>
    </div>
  );
}
