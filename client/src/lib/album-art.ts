interface AlbumArtCache {
  [key: string]: string;
}

class AlbumArtManager {
  private cache: AlbumArtCache = {};
  
  // Generate album art URL based on song info
  generateAlbumArt(songTitle: string, artist: string): string {
    const key = `${artist}-${songTitle}`.toLowerCase().replace(/[^a-z0-9]/g, '');
    
    if (this.cache[key]) {
      return this.cache[key];
    }
    
    // Try to find existing album art from server
    const serverArtUrl = `/api/album-art/${encodeURIComponent(artist)}/${encodeURIComponent(songTitle)}`;
    
    // Fallback to generated placeholder
    const fallbackArt = this.generatePlaceholderArt(artist, songTitle);
    
    this.cache[key] = serverArtUrl;
    return serverArtUrl;
  }
  
  // Generate colorful placeholder album art
  private generatePlaceholderArt(artist: string, songTitle: string): string {
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return '';
    
    // Generate colors based on artist and song
    const hash = this.hashString(artist + songTitle);
    const hue = hash % 360;
    const saturation = 70 + (hash % 20);
    const lightness = 45 + (hash % 15);
    
    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, 300, 300);
    gradient.addColorStop(0, `hsl(${hue}, ${saturation}%, ${lightness}%)`);
    gradient.addColorStop(1, `hsl(${(hue + 60) % 360}, ${saturation}%, ${lightness - 10}%)`);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 300, 300);
    
    // Add music note icon
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = 'bold 120px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♪', 150, 150);
    
    // Add artist initials
    const initials = artist.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
    ctx.font = 'bold 24px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillText(initials, 150, 220);
    
    return canvas.toDataURL('image/png');
  }
  
  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
  
  // Get album art with fallback
  async getAlbumArt(songTitle: string, artist: string, existingArt?: string): Promise<string> {
    if (existingArt) {
      return existingArt;
    }
    
    try {
      const serverUrl = `/api/album-art/${encodeURIComponent(artist)}/${encodeURIComponent(songTitle)}`;
      const response = await fetch(serverUrl);
      
      if (response.ok) {
        return serverUrl;
      }
    } catch (error) {
      console.warn('Failed to fetch album art from server:', error);
    }
    
    // Return generated placeholder
    return this.generatePlaceholderArt(artist, songTitle);
  }
}

export const albumArtManager = new AlbumArtManager();