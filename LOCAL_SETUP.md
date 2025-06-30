# Local Development Setup

If deployment caching issues persist, you can run the project locally to see the working interface.

## Prerequisites
- Node.js 18+ installed
- Git (optional, for cloning)

## Quick Setup

1. **Download/Clone the project**
   ```bash
   # If you have git:
   git clone [repository-url]
   cd wifi-jukebox-dj
   
   # Or download and extract the project files
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   - Go to: `http://localhost:5000`
   - You should immediately see the working interface with:
     - Yellow debug bar showing "Library: 5 songs loaded"
     - Three navigation tabs: Server, Library, Queue
     - Click Library tab to see the 5 songs

## Expected Behavior
- Server starts on port 5000
- Music library loads automatically (5 sample songs)
- Library tab shows: Hotel California, Don't Stop Believin', Stairway to Heaven, Bohemian Rhapsody, Hey Jude
- Each song has a + button to add to queue
- Server tab allows creating rooms for guests
- Queue tab shows added songs

## Troubleshooting
- If port 5000 is busy, the server will use the next available port
- Make sure you're in the project root directory when running commands
- All dependencies should install automatically

This local setup bypasses any deployment caching issues and shows the fully working interface.