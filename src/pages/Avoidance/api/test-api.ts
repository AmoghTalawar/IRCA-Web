// Simple test to verify YouTube API key is working
export async function testApiKey(): Promise<boolean> {
  const API_KEY = import.meta.env?.VITE_YOUTUBE_API_KEY || 'AIzaSyApp_RY9PPl9IOeyu6bpp9tuLMLV2jbAFU';
  
  try {
    // Simple test request to verify the API key
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?key=${API_KEY}&part=snippet&q=test&maxResults=1`
    );
    
    if (response.ok) {
      console.log('API Key is valid');
      return true;
    } else {
      const errorText = await response.text();
      console.error('API Key test failed:', response.status, errorText);
      return false;
    }
  } catch (error) {
    console.error('API Key test error:', error);
    return false;
  }
}