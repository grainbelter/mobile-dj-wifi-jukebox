export interface Song {
  title: string;
  artist: string;
  album?: string;
  filePath: string;
  fileName: string;
  duration?: number;
}

// Fallback songs for backward compatibility
export const fallbackSongs: Song[] = [
  { title: "Bohemian Rhapsody", artist: "Queen", filePath: "/songs/Queen - Bohemian Rhapsody.mp3", fileName: "Queen - Bohemian Rhapsody.mp3" },
  { title: "Hotel California", artist: "Eagles", filePath: "/songs/Eagles - Hotel California.mp3", fileName: "Eagles - Hotel California.mp3" },
  { title: "Sweet Child O' Mine", artist: "Guns N' Roses", filePath: "/songs/Guns N' Roses - Sweet Child O' Mine.mp3", fileName: "Guns N' Roses - Sweet Child O' Mine.mp3" },
  { title: "Stairway to Heaven", artist: "Led Zeppelin", filePath: "/songs/Led Zeppelin - Stairway to Heaven.mp3", fileName: "Led Zeppelin - Stairway to Heaven.mp3" },
  { title: "Imagine", artist: "John Lennon", filePath: "/songs/John Lennon - Imagine.mp3", fileName: "John Lennon - Imagine.mp3" },
  { title: "Hey Jude", artist: "The Beatles", filePath: "/songs/The Beatles - Hey Jude.mp3", fileName: "The Beatles - Hey Jude.mp3" },
  { title: "Don't Stop Believin'", artist: "Journey", filePath: "/songs/Journey - Don't Stop Believin'.mp3", fileName: "Journey - Don't Stop Believin'.mp3" },
  { title: "Livin' on a Prayer", artist: "Bon Jovi", filePath: "/songs/Bon Jovi - Livin' on a Prayer.mp3", fileName: "Bon Jovi - Livin' on a Prayer.mp3" },
  { title: "We Will Rock You", artist: "Queen", filePath: "/songs/Queen - We Will Rock You.mp3", fileName: "Queen - We Will Rock You.mp3" },
  { title: "Piano Man", artist: "Billy Joel", filePath: "/songs/Billy Joel - Piano Man.mp3", fileName: "Billy Joel - Piano Man.mp3" },
];
