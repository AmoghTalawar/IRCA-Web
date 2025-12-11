import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Play, ExternalLink } from 'lucide-react';
import { getVideosByChannel } from './api/youtube';

interface VideoItem {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  channelId: string;
  channelTitle: string;
}

const VideoMotivation = () => {
  const [activeTab, setActiveTab] = useState('bhajans');
  const [videoData, setVideoData] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Define channel IDs for different video categories
  const channelIds: Record<string, string[]> = {
    bhajans: [
      'UCX5EyL5fB7fQX5p5u5O5p5Q', // Spiritual Bhajans - Placeholder ID
      'UCq-Fj5jknLsUf-MWSBbX5Ow', // T-Series Bhakti Sagar - Placeholder ID
      'UCX5EyL5fB7fQX5p5u5O5p5Q', // Nova Spiritual India - Placeholder ID
      'UCq-Fj5jknLsUf-MWSBbX5Ow'  // Bhakti Channel - Placeholder ID
    ],
    atmavalokana: [
      'UCX5EyL5fB7fQX5p5u5O5p5Q', // Indian Spiritual Heritage - Placeholder ID
      'UCq-Fj5jknLsUf-MWSBbX5Ow'  // The Spiritual Talks - Placeholder ID
    ],
    prayer: [
      'UCX5EyL5fB7fQX5p5u5O5p5Q', // Shemaroo Bhakti - Placeholder ID
      'UCq-Fj5jknLsUf-MWSBbX5Ow'  // Devotional TV - Placeholder ID
    ],
    other: [
      'UCX5EyL5fB7fQX5p5u5O5p5Q', // DK Motives - Placeholder ID
      'UCq-Fj5jknLsUf-MWSBbX5Ow', // Rajesh Gowda - Placeholder ID
      'UCX5EyL5fB7fQX5p5u5O5p5Q'  // Hi Shivaraj Kannada - Placeholder ID
    ]
  };

  const tabs = [
    { id: 'bhajans', label: '🎵 Bhajans', icon: '🎵' },
    { id: 'atmavalokana', label: '🧘 Atmavalokana Talks', icon: '🧘' },
    { id: 'prayer', label: '🙏 Prayer Talks', icon: '🙏' },
    { id: 'other', label: '🌿 Other Related Videos', icon: '🌿' }
  ];

  useEffect(() => {
    const loadVideoData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Fetch videos from all channels in the current category
        const channels = channelIds[activeTab];
        const allVideos: VideoItem[] = [];
        
        console.log(`Loading videos for category: ${activeTab}`);
        
        // Fetch from each channel concurrently
        const promises = channels.map(channelId => getVideosByChannel(channelId));
        const results = await Promise.all(promises);
        
        // Combine all videos and sort by publish date (newest first)
        results.forEach(videos => {
          if (Array.isArray(videos)) {
            allVideos.push(...videos);
          }
        });
        
        console.log(`Total videos fetched for ${activeTab}: ${allVideos.length}`);
        
        // Sort by published date (newest first)
        allVideos.sort((a, b) => {
          return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        });
        
        // Take only the first 12 videos
        setVideoData(allVideos.slice(0, 12));
      } catch (err) {
        console.error('Error loading video data:', err);
        setError('Failed to load video content. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    loadVideoData();
  }, [activeTab]);

  const formatPublishedDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const playVideo = (videoId: string) => {
    // In a real implementation, this would open an inline player
    // For now, we'll open in a new tab
    window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Video Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? 'default' : 'outline'}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-full font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-primary text-white shadow-md'
                : 'hover:bg-primary/10'
            }`}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <span className="ml-3 text-lg text-primary">Loading latest videos...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card className="border border-warning/30 bg-warning/5">
          <CardContent className="p-6 text-center">
            <p className="text-warning font-medium">{error}</p>
            <Button
              variant="outline"
              className="mt-4 border-warning text-warning hover:bg-warning/10"
              onClick={() => window.location.reload()}
            >
              Reload
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Video Content Grid */}
      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videoData.length > 0 ? (
            videoData.map((video) => (
              <Card 
                key={video.id} 
                className="overflow-hidden border-2 border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg"
              >
                <div className="relative">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title} 
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <Button
                      size="lg"
                      className="rounded-full w-16 h-16 bg-white/90 hover:bg-white text-primary shadow-lg"
                      onClick={() => playVideo(video.id)}
                    >
                      <Play className="h-8 w-8" />
                    </Button>
                  </div>
                </div>
                
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg line-clamp-2">{video.title}</CardTitle>
                </CardHeader>
                
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {video.description}
                  </p>
                  <div className="flex justify-between items-center text-xs text-muted-foreground mb-3">
                    <span>{video.channelTitle}</span>
                    <span>{formatPublishedDate(video.publishedAt)}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => playVideo(video.id)}
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View on YouTube
                  </Button>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="col-span-full border border-border">
              <CardContent className="p-12 text-center">
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Play className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No Videos Available</h3>
                <p className="text-muted-foreground mb-4">
                  No videos found for this category. This could be due to:
                </p>
                <ul className="text-muted-foreground text-sm mb-4 text-left max-w-md mx-auto">
                  <li className="mb-1">• Invalid or expired YouTube API key</li>
                  <li className="mb-1">• Incorrect YouTube channel IDs</li>
                  <li className="mb-1">• YouTube API quota exceeded</li>
                  <li>• Network connectivity issues</li>
                </ul>
                <Button
                  variant="outline"
                  onClick={() => window.location.reload()}
                >
                  Retry Loading
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoMotivation;