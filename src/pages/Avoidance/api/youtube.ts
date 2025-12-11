// YouTube API helper functions
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

// In a real application, this would be stored securely in environment variables
// For this demo, we'll use a placeholder
const API_KEY = import.meta.env?.VITE_YOUTUBE_API_KEY || 'AIzaSyApp_RY9PPl9IOeyu6bpp9tuLMLV2jbAFU';

// Debug logging
console.log('YouTube API Key loaded:', !!API_KEY);

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  channelId: string;
  channelTitle: string;
  duration?: string;
}

export interface YouTubePlaylistItem {
  id: string;
  snippet: {
    title: string;
    description: string;
    thumbnails: {
      default: { url: string };
      medium: { url: string };
      high: { url: string };
    };
    publishedAt: string;
    channelId: string;
    channelTitle: string;
    resourceId: {
      videoId: string;
    };
  };
  contentDetails?: {
    duration: string;
  };
}

// Fetch videos from a YouTube playlist
export const fetchPlaylistVideos = async (playlistId: string, maxResults = 12): Promise<YouTubeVideo[]> => {
  try {
    const response = await fetch(
      `${YOUTUBE_API_BASE}/playlistItems?part=snippet&maxResults=${maxResults}&playlistId=${playlistId}&key=${API_KEY}`
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`YouTube API error for playlist ${playlistId}:`, response.status, errorText);
      // Return empty array instead of throwing to prevent UI crashes
      return [];
    }
    
    const data = await response.json();
    
    if (!data.items) {
      return [];
    }
    
    return data.items.map((item: YouTubePlaylistItem) => ({
      id: item.snippet.resourceId.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default.url,
      publishedAt: item.snippet.publishedAt,
      channelId: item.snippet.channelId,
      channelTitle: item.snippet.channelTitle,
    }));
  } catch (error) {
    console.error('Error fetching YouTube playlist videos:', error);
    // Return empty array instead of throwing to prevent UI crashes
    return [];
  }
};

// Fetch videos from a YouTube channel
export const fetchChannelVideos = async (channelId: string, maxResults = 12): Promise<YouTubeVideo[]> => {
  try {
    const response = await fetch(
      `${YOUTUBE_API_BASE}/search?part=snippet&channelId=${channelId}&maxResults=${maxResults}&order=date&type=video&key=${API_KEY}`
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`YouTube API error for channel ${channelId}:`, response.status, errorText);
      // Return empty array instead of throwing to prevent UI crashes
      return [];
    }
    
    const data = await response.json();
    
    if (!data.items) {
      return [];
    }
    
    return data.items.map((item: any) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default.url,
      publishedAt: item.snippet.publishedAt,
      channelId: item.snippet.channelId,
      channelTitle: item.snippet.channelTitle,
    }));
  } catch (error) {
    console.error('Error fetching YouTube channel videos:', error);
    // Return empty array instead of throwing to prevent UI crashes
    return [];
  }
};

// Search videos by query
export const searchVideos = async (query: string, maxResults = 12): Promise<YouTubeVideo[]> => {
  try {
    const response = await fetch(
      `${YOUTUBE_API_BASE}/search?part=snippet&q=${encodeURIComponent(query)}&maxResults=${maxResults}&type=video&key=${API_KEY}`
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`YouTube API error for search "${query}":`, response.status, errorText);
      // Return empty array instead of throwing to prevent UI crashes
      return [];
    }
    
    const data = await response.json();
    
    if (!data.items) {
      return [];
    }
    
    return data.items.map((item: any) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default.url,
      publishedAt: item.snippet.publishedAt,
      channelId: item.snippet.channelId,
      channelTitle: item.snippet.channelTitle,
    }));
  } catch (error) {
    console.error('Error searching YouTube videos:', error);
    // Return empty array instead of throwing to prevent UI crashes
    return [];
  }
};

// New function as specified in the requirements
export async function getVideosByChannel(channelId: string, apiKey: string = API_KEY): Promise<YouTubeVideo[]> {
  try {
    const url = `https://www.googleapis.com/youtube/v3/search?key=${apiKey}&channelId=${channelId}&part=snippet,id&order=date&maxResults=12`;
    console.log(`Fetching YouTube videos for channel ${channelId}`);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`YouTube API error for channel ${channelId}:`, response.status, errorText);
      // Return empty array instead of throwing to prevent UI crashes
      return [];
    }
    
    const data = await response.json();
    console.log(`Successfully fetched ${data.items?.length || 0} videos for channel ${channelId}`);
    
    if (!data.items) {
      return [];
    }
    
    return data.items.map((item: any) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default.url,
      publishedAt: item.snippet.publishedAt,
      channelId: item.snippet.channelId,
      channelTitle: item.snippet.channelTitle,
    }));
  } catch (error) {
    console.error(`Error fetching videos for channel ${channelId}:`, error);
    // Return empty array instead of throwing to prevent UI crashes
    return [];
  }
}