import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Device } from '@capacitor/device';

export interface MobileMusic {
  id: string;
  title: string;
  artist: string;
  album?: string;
  fileName: string;
  filePath: string;
  duration?: number;
  albumArt?: string;
  size?: number;
}

export class MobileMusicLoader {
  private static instance: MobileMusicLoader;
  private musicLibrary: MobileMusic[] = [];
  private isScanning = false;
  private supportedFormats = ['.mp3', '.flac', '.m4a', '.ogg', '.wav', '.aac'];

  static getInstance(): MobileMusicLoader {
    if (!MobileMusicLoader.instance) {
      MobileMusicLoader.instance = new MobileMusicLoader();
    }
    return MobileMusicLoader.instance;
  }

  async checkPlatform(): Promise<boolean> {
    try {
      const info = await Device.getInfo();
      return info.platform === 'android' || info.platform === 'ios';
    } catch {
      return false;
    }
  }

  async scanMusicLibrary(onProgress?: (progress: number, current: string) => void): Promise<MobileMusic[]> {
    if (this.isScanning) {
      return this.musicLibrary;
    }

    this.isScanning = true;
    this.musicLibrary = [];

    try {
      const isMobile = await this.checkPlatform();
      
      if (!isMobile) {
        // Fallback for web/desktop testing
        return this.getFallbackMusic();
      }

      // Create Music directory if it doesn't exist
      await this.ensureMusicDirectory();

      // Scan the Music directory
      const musicFiles = await this.scanDirectory('Music');
      
      let processed = 0;
      for (const file of musicFiles) {
        if (this.isSupportedFormat(file.name)) {
          const musicFile = await this.processAudioFile(file);
          if (musicFile) {
            this.musicLibrary.push(musicFile);
          }
        }
        processed++;
        onProgress?.(Math.round((processed / musicFiles.length) * 100), file.name);
      }

      return this.musicLibrary;
    } catch (error) {
      console.error('Failed to scan music library:', error);
      return this.getFallbackMusic();
    } finally {
      this.isScanning = false;
    }
  }

  private async ensureMusicDirectory(): Promise<void> {
    try {
      await Filesystem.readdir({
        path: 'Music',
        directory: Directory.Documents
      });
    } catch {
      await Filesystem.mkdir({
        path: 'Music',
        directory: Directory.Documents,
        recursive: true
      });
    }
  }

  private async scanDirectory(path: string): Promise<any[]> {
    try {
      const result = await Filesystem.readdir({
        path,
        directory: Directory.Documents
      });
      return result.files;
    } catch (error) {
      console.error('Failed to scan directory:', error);
      return [];
    }
  }

  private isSupportedFormat(fileName: string): boolean {
    return this.supportedFormats.some(format => 
      fileName.toLowerCase().endsWith(format)
    );
  }

  private async processAudioFile(file: any): Promise<MobileMusic | null> {
    try {
      const filePath = `Music/${file.name}`;
      const fileUri = await Filesystem.getUri({
        path: filePath,
        directory: Directory.Documents
      });

      // Try to extract ID3 metadata
      let metadata = await this.extractID3Metadata(fileUri.uri);
      
      if (!metadata) {
        // Fallback to filename parsing
        metadata = {
          title: this.extractTitle(file.name),
          artist: this.extractArtist(file.name),
          album: this.extractAlbum(file.name)
        };
      }

      const musicFile: MobileMusic = {
        id: this.generateId(),
        title: metadata.title || this.extractTitle(file.name),
        artist: metadata.artist || this.extractArtist(file.name),
        album: metadata.album || this.extractAlbum(file.name),
        fileName: file.name,
        filePath: fileUri.uri,
        duration: metadata.duration,
        albumArt: metadata.albumArt,
        size: file.size
      };

      return musicFile;
    } catch (error) {
      console.error('Failed to process audio file:', error);
      return null;
    }
  }

  private async extractID3Metadata(fileUri: string): Promise<any> {
    try {
      // For now, return null to use filename parsing
      // In production, this would use music-metadata or similar library
      console.log('ID3 metadata extraction placeholder for:', fileUri);
      return null;
    } catch (error) {
      console.warn('ID3 metadata extraction not available:', error);
      return null;
    }
  }

  private extractTitle(fileName: string): string {
    const nameWithoutExt = fileName.replace(/\.[^/.]+$/, '');
    
    // Try to parse "Artist - Title" format
    const parts = nameWithoutExt.split(' - ');
    if (parts.length >= 2) {
      return parts[1].trim();
    }
    
    // Try to parse "Track Number Title" format
    const trackMatch = nameWithoutExt.match(/^\d+\.?\s*(.+)/);
    if (trackMatch) {
      return trackMatch[1].trim();
    }
    
    return nameWithoutExt;
  }

  private extractArtist(fileName: string): string {
    const nameWithoutExt = fileName.replace(/\.[^/.]+$/, '');
    
    // Try to parse "Artist - Title" format
    const parts = nameWithoutExt.split(' - ');
    if (parts.length >= 2) {
      return parts[0].trim();
    }
    
    return 'Unknown Artist';
  }

  private extractAlbum(fileName: string): string | undefined {
    // Try to extract album from filename patterns
    const nameWithoutExt = fileName.replace(/\.[^/.]+$/, '');
    const parts = nameWithoutExt.split(' - ');
    
    if (parts.length >= 3) {
      return parts[2].trim();
    }
    
    return undefined;
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private getFallbackMusic(): MobileMusic[] {
    return [
      {
        id: '1',
        title: 'Sample Song 1',
        artist: 'Demo Artist',
        album: 'Demo Album',
        fileName: 'sample1.mp3',
        filePath: '/demo/sample1.mp3'
      },
      {
        id: '2',
        title: 'Sample Song 2', 
        artist: 'Demo Artist',
        album: 'Demo Album',
        fileName: 'sample2.mp3',
        filePath: '/demo/sample2.mp3'
      },
      {
        id: '3',
        title: 'Sample Song 3',
        artist: 'Another Artist',
        album: 'Another Album',
        fileName: 'sample3.mp3',
        filePath: '/demo/sample3.mp3'
      }
    ];
  }

  getMusicLibrary(): MobileMusic[] {
    return this.musicLibrary;
  }

  searchMusic(query: string): MobileMusic[] {
    if (!query.trim()) return this.musicLibrary;
    
    const searchTerm = query.toLowerCase();
    return this.musicLibrary.filter(song =>
      song.title.toLowerCase().includes(searchTerm) ||
      song.artist.toLowerCase().includes(searchTerm) ||
      song.album?.toLowerCase().includes(searchTerm)
    );
  }

  async addMusicFile(uri: string, fileName: string): Promise<MobileMusic | null> {
    try {
      // Copy file to Music directory
      const targetPath = `Music/${fileName}`;
      
      // This would require additional Capacitor plugins for file copying
      // For now, we'll create a placeholder implementation
      
      const musicFile: MobileMusic = {
        id: this.generateId(),
        title: this.extractTitle(fileName),
        artist: this.extractArtist(fileName),
        fileName,
        filePath: uri
      };

      this.musicLibrary.push(musicFile);
      return musicFile;
    } catch (error) {
      console.error('Failed to add music file:', error);
      return null;
    }
  }

  isScanningLibrary(): boolean {
    return this.isScanning;
  }

  getLibraryStats() {
    return {
      totalSongs: this.musicLibrary.length,
      totalArtists: new Set(this.musicLibrary.map(song => song.artist)).size,
      totalAlbums: new Set(this.musicLibrary.map(song => song.album).filter(Boolean)).size
    };
  }
}

export const mobileMusicLoader = MobileMusicLoader.getInstance();