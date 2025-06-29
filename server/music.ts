import { promises as fs } from 'fs';
import path from 'path';

export interface MusicFile {
  title: string;
  artist: string;
  album?: string;
  filePath: string;
  fileName: string;
  duration?: number;
}

export class MusicLibrary {
  private static instance: MusicLibrary;
  private library: MusicFile[] = [];
  private musicDirectory = './songs';

  static getInstance(): MusicLibrary {
    if (!MusicLibrary.instance) {
      MusicLibrary.instance = new MusicLibrary();
    }
    return MusicLibrary.instance;
  }

  async scanMusicDirectory(): Promise<MusicFile[]> {
    try {
      // Create songs directory if it doesn't exist
      await fs.mkdir(this.musicDirectory, { recursive: true });
      
      const files = await fs.readdir(this.musicDirectory);
      const musicFiles: MusicFile[] = [];

      for (const file of files) {
        const filePath = path.join(this.musicDirectory, file);
        const stats = await fs.stat(filePath);
        
        if (stats.isFile() && this.isMusicFile(file)) {
          const musicFile = this.parseFileName(file, filePath);
          musicFiles.push(musicFile);
        }
      }

      this.library = musicFiles;
      return musicFiles;
    } catch (error) {
      console.error('Error scanning music directory:', error);
      return [];
    }
  }

  private isMusicFile(fileName: string): boolean {
    const musicExtensions = ['.mp3', '.m4a', '.wav', '.ogg', '.flac'];
    const ext = path.extname(fileName).toLowerCase();
    return musicExtensions.includes(ext);
  }

  private parseFileName(fileName: string, filePath: string): MusicFile {
    // Remove extension
    const nameWithoutExt = path.parse(fileName).name;
    
    // Try to parse "Artist - Title" format
    const parts = nameWithoutExt.split(' - ');
    
    if (parts.length >= 2) {
      return {
        artist: parts[0].trim(),
        title: parts.slice(1).join(' - ').trim(),
        filePath,
        fileName,
      };
    } else {
      // If no separator found, use filename as title and "Unknown Artist"
      return {
        artist: 'Unknown Artist',
        title: nameWithoutExt,
        filePath,
        fileName,
      };
    }
  }

  getLibrary(): MusicFile[] {
    return this.library;
  }

  searchLibrary(query: string): MusicFile[] {
    const lowerQuery = query.toLowerCase();
    return this.library.filter(song => 
      song.title.toLowerCase().includes(lowerQuery) ||
      song.artist.toLowerCase().includes(lowerQuery) ||
      (song.album && song.album.toLowerCase().includes(lowerQuery))
    );
  }

  getGroupedLibrary(): { [key: string]: { [key: string]: MusicFile[] } } {
    const grouped: { [key: string]: { [key: string]: MusicFile[] } } = {};
    
    for (const song of this.library) {
      const artist = song.artist || 'Unknown Artist';
      const album = song.album || 'Unknown Album';
      
      if (!grouped[artist]) {
        grouped[artist] = {};
      }
      
      if (!grouped[artist][album]) {
        grouped[artist][album] = [];
      }
      
      grouped[artist][album].push(song);
    }
    
    return grouped;
  }

  async addSampleFiles(): Promise<void> {
    // Create some sample files for testing if the directory is empty
    try {
      const files = await fs.readdir(this.musicDirectory);
      if (files.length === 0) {
        const sampleFiles = [
          'Queen - Bohemian Rhapsody.mp3',
          'Eagles - Hotel California.mp3',
          'Led Zeppelin - Stairway to Heaven.mp3',
          'The Beatles - Hey Jude.mp3',
          'Journey - Don\'t Stop Believin\'.mp3'
        ];

        for (const fileName of sampleFiles) {
          const filePath = path.join(this.musicDirectory, fileName);
          // Create empty files for demonstration
          await fs.writeFile(filePath, ''); 
        }
        
        console.log('Created sample music files for testing');
      }
    } catch (error) {
      console.error('Error creating sample files:', error);
    }
  }
}

export const musicLibrary = MusicLibrary.getInstance();