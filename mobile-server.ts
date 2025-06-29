import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Network } from '@capacitor/network';
import { Device } from '@capacitor/device';

interface MobileServerConfig {
  port: number;
  musicDirectory: string;
  allowedOrigins: string[];
}

export class MobileServer {
  private config: MobileServerConfig;
  private isRunning = false;
  private serverUrl = '';

  constructor(config: Partial<MobileServerConfig> = {}) {
    this.config = {
      port: 8080,
      musicDirectory: 'Music',
      allowedOrigins: ['*'],
      ...config
    };
  }

  async start(): Promise<string> {
    if (this.isRunning) {
      return this.serverUrl;
    }

    try {
      // Get device network info
      const networkStatus = await Network.getStatus();
      const deviceInfo = await Device.getInfo();
      
      // Check if we're on mobile platform
      if (deviceInfo.platform === 'android' || deviceInfo.platform === 'ios') {
        // Initialize mobile server
        await this.initializeMobileServer();
      }

      this.isRunning = true;
      this.serverUrl = `http://localhost:${this.config.port}`;
      
      return this.serverUrl;
    } catch (error) {
      console.error('Failed to start mobile server:', error);
      throw error;
    }
  }

  private async initializeMobileServer() {
    // Check if music directory exists
    try {
      await Filesystem.readdir({
        path: this.config.musicDirectory,
        directory: Directory.Documents
      });
    } catch {
      // Create music directory if it doesn't exist
      await Filesystem.mkdir({
        path: this.config.musicDirectory,
        directory: Directory.Documents,
        recursive: true
      });
    }
  }

  async scanMusicLibrary(): Promise<any[]> {
    try {
      const musicFiles = await Filesystem.readdir({
        path: this.config.musicDirectory,
        directory: Directory.Documents
      });

      const supportedFormats = ['.mp3', '.flac', '.m4a', '.ogg', '.wav', '.aac'];
      const musicLibrary = [];

      for (const file of musicFiles.files) {
        if (file.type === 'file' && supportedFormats.some(ext => 
          file.name.toLowerCase().endsWith(ext)
        )) {
          const filePath = `${this.config.musicDirectory}/${file.name}`;
          const fileUri = await Filesystem.getUri({
            path: filePath,
            directory: Directory.Documents
          });

          musicLibrary.push({
            title: this.extractTitle(file.name),
            artist: this.extractArtist(file.name),
            fileName: file.name,
            filePath: fileUri.uri,
            duration: 0 // Will be filled by audio metadata
          });
        }
      }

      return musicLibrary;
    } catch (error) {
      console.error('Failed to scan music library:', error);
      return [];
    }
  }

  private extractTitle(fileName: string): string {
    const nameWithoutExt = fileName.replace(/\.[^/.]+$/, '');
    const parts = nameWithoutExt.split(' - ');
    return parts.length > 1 ? parts[1] : nameWithoutExt;
  }

  private extractArtist(fileName: string): string {
    const nameWithoutExt = fileName.replace(/\.[^/.]+$/, '');
    const parts = nameWithoutExt.split(' - ');
    return parts.length > 1 ? parts[0] : 'Unknown Artist';
  }

  async getNetworkInfo(): Promise<{ ip: string; ssid?: string }> {
    const networkStatus = await Network.getStatus();
    
    // For mobile, we'll need to implement network discovery
    // This is a simplified version - in a real app, you'd use native plugins
    return {
      ip: '192.168.1.100', // Placeholder - would get actual IP
      ssid: networkStatus.connectionType === 'wifi' ? 'WiFi Network' : undefined
    };
  }

  async stop(): Promise<void> {
    if (!this.isRunning) return;
    
    this.isRunning = false;
    this.serverUrl = '';
  }

  getServerUrl(): string {
    return this.serverUrl;
  }

  isServerRunning(): boolean {
    return this.isRunning;
  }
}

export const mobileServer = new MobileServer();