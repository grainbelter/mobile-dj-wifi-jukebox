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
    <div className="fixed top-2 left-1/2 transform -translate-x-1/2 z-50">
      <div className={`px-2 py-1 rounded text-xs font-medium flex items-center ${
        connected 
          ? "bg-green-500 text-white" 
          : "bg-red-500 text-white"
      }`}>
        <div className={`w-1 h-1 rounded-full mr-1 ${
          connected ? "bg-white animate-pulse" : "bg-current"
        }`}></div>
        <span>{connected ? "Connected" : "Offline"}</span>
      </div>
    </div>
  );
}
