import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Folder, ArrowLeft, Home } from 'lucide-react';

interface FolderItem {
  name: string;
  path: string;
  isDirectory: boolean;
}

interface FolderBrowserProps {
  onFolderSelect: (path: string) => void;
  onCancel: () => void;
  initialPath?: string;
}

export function FolderBrowser({ onFolderSelect, onCancel, initialPath = '.' }: FolderBrowserProps) {
  const [currentPath, setCurrentPath] = useState(initialPath);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFolders = async (path: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/browse-folders?path=${encodeURIComponent(path)}`);
      if (!response.ok) {
        throw new Error('Failed to load folders');
      }
      
      const data = await response.json();
      setFolders(data);
      setCurrentPath(path);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load folders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFolders(currentPath);
  }, []);

  const navigateToFolder = (folderPath: string) => {
    loadFolders(folderPath);
  };

  const navigateUp = () => {
    if (currentPath === '.' || currentPath === '/') return;
    
    const parentPath = currentPath.split('/').slice(0, -1).join('/') || '.';
    loadFolders(parentPath);
  };

  const navigateToRoot = () => {
    loadFolders('.');
  };

  const getPathSegments = () => {
    if (currentPath === '.') return ['Home'];
    return currentPath.split('/').filter(Boolean);
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Select Music Folder</CardTitle>
          <Button variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        </div>
        
        {/* Breadcrumb navigation */}
        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2"
            onClick={navigateToRoot}
          >
            <Home className="h-3 w-3" />
          </Button>
          {getPathSegments().map((segment, index) => (
            <div key={index} className="flex items-center">
              <span className="mx-1">/</span>
              <span className="font-medium">{segment}</span>
            </div>
          ))}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Navigation buttons */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={navigateUp}
            disabled={currentPath === '.' || currentPath === '/'}
            className="flex items-center"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => onFolderSelect(currentPath)}
            className="flex items-center"
          >
            <Folder className="h-4 w-4 mr-1" />
            Select This Folder
          </Button>
        </div>

        {/* Current path display */}
        <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
          <div className="text-sm text-gray-600 dark:text-gray-400">Current folder:</div>
          <div className="font-mono text-sm break-all">{currentPath}</div>
        </div>

        {/* Folder listing */}
        <ScrollArea className="h-80 border rounded-md">
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600" />
              <span className="ml-2 text-sm text-gray-600">Loading folders...</span>
            </div>
          ) : error ? (
            <div className="p-4 text-center text-red-600">
              <p className="text-sm">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadFolders(currentPath)}
                className="mt-2"
              >
                Retry
              </Button>
            </div>
          ) : folders.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <Folder className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No folders found in this directory</p>
            </div>
          ) : (
            <div className="p-2">
              {folders.map((folder, index) => (
                <button
                  key={index}
                  onClick={() => navigateToFolder(folder.path)}
                  className="w-full flex items-center p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md text-left transition-colors"
                >
                  <Folder className="h-5 w-5 text-blue-500 mr-3 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{folder.name}</div>
                    <div className="text-xs text-gray-500 truncate">{folder.path}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Action buttons */}
        <div className="flex justify-between pt-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button 
            onClick={() => onFolderSelect(currentPath)}
            className="bg-purple-600 hover:bg-purple-700"
          >
            Select "{currentPath}"
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}