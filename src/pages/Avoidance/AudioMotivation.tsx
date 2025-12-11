import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Play, Pause, RotateCcw, ExternalLink } from 'lucide-react';
import { getVideosByChannel } from './api/youtube';

interface AudioItem {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  channelId: string;
  channelTitle: string;
}

const AudioMotivation = () => {
  const [activeTab, setActiveTab] = useState('bhajans');
  const [audioData, setAudioData] = useState<AudioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);

  // Define channel IDs for different audio categories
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
    motivational: [
      'UCX5EyL5fB7fQX5p5u5O5p5Q', // Motivational Channels - Placeholder ID
      'UCq-Fj5jknLsUf-MWSBbX5Ow'  // More Motivational Content - Placeholder ID
    ],
    prayer: [
      'UCX5EyL5fB7fQX5p5u5O5p5Q', // Prayer Channels - Placeholder ID
      'UCq-Fj5jknLsUf-MWSBbX5Ow'  // More Prayer Content - Placeholder ID
    ]
  };

  const tabs = [
    { id: 'bhajans', label: '🎵 Bhajans' },
    { id: 'atmavalokana', label: '🧘 Atmavalokana Talks' },
    { id: 'motivational', label: '💪 Motivational Audio Clips' },
    { id: 'prayer', label: '🙏 Prayer Talks' }
  ];

  useEffect(() => {
    const loadAudioData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Fetch videos from all channels in the current category
        const channels = channelIds[activeTab];
        const allAudios: AudioItem[] = [];
        
        console.log(`Loading audio for category: ${activeTab}`);
        
        // Fetch from each channel concurrently
        const promises = channels.map(channelId => getVideosByChannel(channelId));
        const results = await Promise.all(promises);
        
        // Combine all videos and sort by publish date (newest first)
        results.forEach(audios => {
          if (Array.isArray(audios)) {
            allAudios.push(...audios);
          }
        });
        
        console.log(`Total audios fetched for ${activeTab}: ${allAudios.length}`);
        
        // Sort by published date (newest first)
        allAudios.sort((a, b) => {
          return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        });
        
        // Take only the first 12 videos
        setAudioData(allAudios.slice(0, 12));
      } catch (err) {
        console.error('Error loading audio data:', err);
        setError('Failed to load audio content. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    loadAudioData();
  }, [activeTab]);

  const togglePlay = (id: string) => {
    if (currentlyPlaying === id) {
      setCurrentlyPlaying(null);
    } else {
      setCurrentlyPlaying(id);
    }
  };

  const formatPublishedDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const playAudio = (videoId: string) => {
    // In a real implementation, this would open an inline player
    // For now, we'll open in a new tab
    window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Audio Category Tabs */}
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
          <span className="ml-3 text-lg text-primary">Loading latest audio...</span>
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
              <RotateCcw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Audio Content Grid */}
      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {audioData.length > 0 ? (
            audioData.map((audio) => (
              <Card 
                key={audio.id} 
                className="overflow-hidden border-2 border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg"
              >
                <div className="relative">
                  <img 
                    src={audio.thumbnail} 
                    alt={audio.title} 
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <Button
                      size="lg"
                      className="rounded-full w-16 h-16 bg-white/90 hover:bg-white text-primary shadow-lg"
                      onClick={() => togglePlay(audio.id)}
                    >
                      {currentlyPlaying === audio.id ? (
                        <Pause className="h-8 w-8" />
                      ) : (
                        <Play className="h-8 w-8" />
                      )}
                    </Button>
                  </div>
                  {currentlyPlaying === audio.id && (
                    <div className="absolute top-2 right-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    </div>
                  )}
                </div>
                
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg line-clamp-2">{audio.title}</CardTitle>
                </CardHeader>
                
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {audio.description}
                  </p>
                  <div className="flex justify-between items-center text-xs text-muted-foreground mb-3">
                    <span>{audio.channelTitle}</span>
                    <span>{formatPublishedDate(audio.publishedAt)}</span>
                  </div>
                  
                  {/* Audio Player Controls */}
                  {currentlyPlaying === audio.id && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Now Playing</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={() => setCurrentlyPlaying(null)}
                        >
                          <Pause className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: '30%' }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground mt-1">
                        <span>1:20</span>
                        <span>4:45</span>
                      </div>
                    </div>
                  )}
                  
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full mt-2"
                    onClick={() => playAudio(audio.id)}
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
                <h3 className="text-xl font-semibold mb-2">No Audio Available</h3>
                <p className="text-muted-foreground mb-4">
                  No audio content found for this category. This could be due to:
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

export default AudioMotivation;