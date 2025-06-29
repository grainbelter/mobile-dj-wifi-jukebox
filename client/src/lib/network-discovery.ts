import { Device } from '@capacitor/device';
import { Network } from '@capacitor/network';

interface JukeboxHost {
  name: string;
  address: string;
  port: number;
  service: string;
}

export class NetworkDiscovery {
  private static instance: NetworkDiscovery;
  private discoveredHosts: JukeboxHost[] = [];
  private isScanning = false;

  static getInstance(): NetworkDiscovery {
    if (!NetworkDiscovery.instance) {
      NetworkDiscovery.instance = new NetworkDiscovery();
    }
    return NetworkDiscovery.instance;
  }

  async advertiseService(roomCode: string): Promise<void> {
    try {
      const deviceInfo = await Device.getInfo();
      const networkInfo = await Network.getStatus();
      
      if (deviceInfo.platform === 'android' || deviceInfo.platform === 'ios') {
        // Use Capacitor Zeroconf plugin for mobile platforms
        const { ZeroConf } = await import('capacitor-zeroconf');
        
        const service = {
          domain: 'local.',
          type: '_jukebox._tcp.',
          name: `Mobile DJ - ${roomCode}`,
          port: 8080,
          props: {
            roomCode: roomCode,
            version: '1.0.0',
            deviceName: deviceInfo.name || 'Mobile DJ'
          }
        };

        await ZeroConf.register(service);
        console.log('Service advertised via mDNS:', service);
      } else {
        // Web platform fallback - use WebRTC or manual announcement
        console.log('Web platform - using manual network announcement');
      }
    } catch (error) {
      console.error('Failed to advertise service:', error);
    }
  }

  async discoverHosts(): Promise<JukeboxHost[]> {
    if (this.isScanning) {
      return this.discoveredHosts;
    }

    this.isScanning = true;
    this.discoveredHosts = [];

    try {
      const deviceInfo = await Device.getInfo();
      
      if (deviceInfo.platform === 'android' || deviceInfo.platform === 'ios') {
        const { ZeroConf } = await import('capacitor-zeroconf');
        
        // Watch for jukebox services
        await ZeroConf.watch({
          domain: 'local.',
          type: '_jukebox._tcp.'
        });

        // Listen for service discovery
        ZeroConf.addListener('serviceAdded', (service) => {
          const host: JukeboxHost = {
            name: service.name,
            address: service.hostname || service.ipv4Addresses?.[0] || 'unknown',
            port: service.port || 8080,
            service: service.type
          };
          
          this.discoveredHosts.push(host);
        });

        // Wait a few seconds for discovery
        await new Promise(resolve => setTimeout(resolve, 3000));
      } else {
        // Web platform - scan common IP ranges
        await this.scanLocalNetwork();
      }
    } catch (error) {
      console.error('Failed to discover hosts:', error);
    } finally {
      this.isScanning = false;
    }

    return this.discoveredHosts;
  }

  private async scanLocalNetwork(): Promise<void> {
    // For web platform, try common local network addresses
    const commonRanges = [
      '192.168.1.',
      '192.168.0.',
      '10.0.0.',
      '172.16.0.'
    ];

    const scanPromises = commonRanges.flatMap(range => 
      Array.from({ length: 10 }, (_, i) => 
        this.checkHost(`${range}${100 + i}`, 8080)
      )
    );

    await Promise.allSettled(scanPromises);
  }

  private async checkHost(ip: string, port: number): Promise<void> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      
      const response = await fetch(`http://${ip}:${port}/api/health`, {
        method: 'GET',
        signal: controller.signal,
        mode: 'cors'
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        this.discoveredHosts.push({
          name: data.name || `Jukebox at ${ip}`,
          address: ip,
          port: port,
          service: 'http'
        });
      }
    } catch (error) {
      // Host not reachable or doesn't have jukebox service
    }
  }

  async stopAdvertising(): Promise<void> {
    try {
      const deviceInfo = await Device.getInfo();
      
      if (deviceInfo.platform === 'android' || deviceInfo.platform === 'ios') {
        const { ZeroConf } = await import('capacitor-zeroconf');
        await ZeroConf.unregister();
      }
    } catch (error) {
      console.error('Failed to stop advertising:', error);
    }
  }

  async getLocalIP(): Promise<string> {
    try {
      const networkInfo = await Network.getStatus();
      
      // For mobile platforms, try to get the actual IP
      if (networkInfo.connectionType === 'wifi') {
        // This is a simplified approach - in production you'd use a native plugin
        // to get the actual device IP address
        return '192.168.1.100'; // Placeholder
      }
      
      return 'localhost';
    } catch (error) {
      console.error('Failed to get local IP:', error);
      return 'localhost';
    }
  }

  getDiscoveredHosts(): JukeboxHost[] {
    return this.discoveredHosts;
  }
}

export const networkDiscovery = NetworkDiscovery.getInstance();