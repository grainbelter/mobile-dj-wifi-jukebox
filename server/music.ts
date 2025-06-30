import { promises as fs } from 'fs';
import path from 'path';
import { parseFile } from 'music-metadata';
import sharp from 'sharp';

export interface MusicFile {
  title: string;
  artist: string;
  album?: string;
  filePath: string;
  fileName: string;
  duration?: number;
  trackNumber?: number;
  genre?: string;
  year?: number;
  albumArt?: string; // Base64 encoded thumbnail or path to thumbnail
}

export class MusicLibrary {
  private static instance: MusicLibrary;
  private library: MusicFile[] = [];
  private musicDirectory = './songs';
  private thumbnailDirectory = './thumbnails';
  private supportedFormats = ['.mp3', '.flac', '.m4a', '.ogg', '.wav', '.aac'];

  static getInstance(): MusicLibrary {
    if (!MusicLibrary.instance) {
      MusicLibrary.instance = new MusicLibrary();
    }
    return MusicLibrary.instance;
  }

  setMusicDirectory(directory: string): void {
    this.musicDirectory = directory;
    console.log(`📁 Music directory set to: ${directory}`);
  }

  async scanMusicDirectory(): Promise<MusicFile[]> {
    try {
      // Create directories if they don't exist
      await fs.mkdir(this.musicDirectory, { recursive: true });
      await fs.mkdir(this.thumbnailDirectory, { recursive: true });
      
      const files = await fs.readdir(this.musicDirectory);
      const musicFiles: MusicFile[] = [];

      for (const file of files) {
        const filePath = path.join(this.musicDirectory, file);
        const stats = await fs.stat(filePath);
        
        if (stats.isFile() && this.isMusicFile(file)) {
          try {
            const musicFile = await this.extractMetadata(file, filePath);
            musicFiles.push(musicFile);
          } catch (error) {
            console.warn(`Could not extract metadata from ${file}:`, error);
            // Fallback to filename parsing for corrupted files
            const fallbackFile = this.parseFileName(file, filePath);
            musicFiles.push(fallbackFile);
          }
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
    const extension = path.extname(fileName).toLowerCase();
    return this.supportedFormats.includes(extension);
  }

  private async extractMetadata(fileName: string, filePath: string): Promise<MusicFile> {
    const metadata = await parseFile(filePath);
    const { common, format } = metadata;
    
    // Extract album art and create thumbnail
    let albumArt: string | undefined;
    if (common.picture && common.picture.length > 0) {
      const picture = common.picture[0];
      const thumbnailPath = await this.createAlbumArtThumbnail(fileName, Buffer.from(picture.data));
      albumArt = thumbnailPath;
    }

    return {
      title: common.title || this.parseFileName(fileName, filePath).title,
      artist: common.artist || this.parseFileName(fileName, filePath).artist,
      album: common.album,
      filePath,
      fileName,
      duration: format.duration ? Math.round(format.duration) : null,
      trackNumber: common.track?.no,
      genre: common.genre?.[0],
      year: common.year,
      albumArt
    };
  }

  private async createAlbumArtThumbnail(fileName: string, imageData: Buffer): Promise<string> {
    try {
      const thumbnailFileName = `${path.parse(fileName).name}.jpg`;
      const thumbnailPath = path.join(this.thumbnailDirectory, thumbnailFileName);
      
      // Create 200x200 thumbnail
      await sharp(imageData)
        .resize(200, 200, { fit: 'cover' })
        .jpeg({ quality: 80 })
        .toFile(thumbnailPath);
      
      return `/thumbnails/${thumbnailFileName}`;
    } catch (error) {
      console.warn('Could not create album art thumbnail:', error);
      return '';
    }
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