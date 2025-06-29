import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Search, 
  Wifi, 
  Music, 
  RefreshCw,
  Smartphone,
  Globe,
  MapPin
} from 'lucide-react';
import { networkDiscovery } from '@/lib/network-discovery';

interface JukeboxHost {
  name: string;
  address: string;
  port: number;
  service: string;
}

interface DiscoverJukeboxProps {
  onHostSelected: (host: JukeboxHost) => void;
  onManualConnect: (address: string, roomCode: string) => void;
}

export function DiscoverJukebox({ onHostSelected, onManualConnect }: DiscoverJukeboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [discoveredHosts, setDiscoveredHosts] = useState<JukeboxHost[]>([]);
  const [manualAddress, setManualAddress] = useState('');
  const [manualRoomCode, setManualRoomCode] = useState('');
  const [showManual, setShowManual] = useState(false);

  useEffect(() => {
    if (isOpen && !isScanning) {
      scanForHosts();
    }
  }, [isOpen]);

  const scanForHosts = async () => {
    setIsScanning(true);
    try {
      const hosts = await networkDiscovery.discoverHosts();
      setDiscoveredHosts(hosts);
    } catch (error) {
      console.error('Failed to scan for hosts:', error);
    } finally {
      setIsScanning(false);
    }
  };

  const handleHostSelect = (host: JukeboxHost) => {
    onHostSelected(host);
    setIsOpen(false);
  };

  const handleManualConnect = () => {
    if (manualAddress && manualRoomCode) {
      // Extract host and port from address
      const [hostPart, portPart] = manualAddress.split(':');
      const host: JukeboxHost = {
        name: `Manual Connection - ${manualRoomCode}`,
        address: hostPart,
        port: portPart ? parseInt(portPart) : 8080,
        service: 'manual'
      };
      
      onManualConnect(manualAddress, manualRoomCode);
      setIsOpen(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full">
          <Search className="h-4 w-4 mr-2" />
          Discover Jukebox
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wifi className="h-5 w-5" />
            Find Music Servers
          </DialogTitle>
          <DialogDescription>
            Scan your network for available music servers or connect manually
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Auto Discovery Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium">Available Servers</h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={scanForHosts}
                disabled={isScanning}
                className="h-8"
              >
                <RefreshCw className={`h-3 w-3 mr-1 ${isScanning ? 'animate-spin' : ''}`} />
                {isScanning ? 'Scanning...' : 'Refresh'}
              </Button>
            </div>
            
            {isScanning && (
              <Card className="border-dashed">
                <CardContent className="p-4">
                  <div className="text-center space-y-2">
                    <div className="animate-pulse flex justify-center">
                      <Wifi className="h-8 w-8 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Scanning local network...
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {!isScanning && discoveredHosts.length > 0 && (
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {discoveredHosts.map((host, index) => (
                  <Card 
                    key={index}
                    className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    onClick={() => handleHostSelect(host)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-800 dark:to-blue-800 rounded-lg flex items-center justify-center">
                            <Music className="h-5 w-5 text-purple-600 dark:text-purple-300" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{host.name}</p>
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {host.address}:{host.port}
                            </p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {host.service}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
            
            {!isScanning && discoveredHosts.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="p-4">
                  <div className="text-center space-y-2">
                    <Smartphone className="h-8 w-8 text-gray-400 mx-auto" />
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      No music servers found
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Make sure you're on the same WiFi network
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
          
          <Separator />
          
          {/* Manual Connection Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium">Manual Connection</h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowManual(!showManual)}
                className="h-8"
              >
                <Globe className="h-3 w-3 mr-1" />
                {showManual ? 'Hide' : 'Show'}
              </Button>
            </div>
            
            {showManual && (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="manual-address" className="text-xs">
                    Server Address (IP:Port)
                  </Label>
                  <Input
                    id="manual-address"
                    placeholder="192.168.1.100:8080"
                    value={manualAddress}
                    onChange={(e) => setManualAddress(e.target.value)}
                    className="h-10"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="manual-room-code" className="text-xs">
                    Room Code
                  </Label>
                  <Input
                    id="manual-room-code"
                    placeholder="1234"
                    value={manualRoomCode}
                    onChange={(e) => setManualRoomCode(e.target.value)}
                    maxLength={4}
                    className="h-10"
                  />
                </div>
                
                <Button 
                  onClick={handleManualConnect}
                  disabled={!manualAddress || !manualRoomCode}
                  className="w-full"
                >
                  Connect Manually
                </Button>
              </div>
            )}
          </div>
          
          {/* Help Text */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
            <p className="text-xs text-blue-800 dark:text-blue-200">
              <strong>Tips:</strong> Make sure both devices are connected to the same WiFi network. 
              The host device will display its IP address and room code when the server is running.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}