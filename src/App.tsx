import React, { useState, useEffect } from 'react';
import {
  Video,
  Image as ImageIcon,
  Sparkles,
  BookOpen,
  FolderHeart,
  Zap,
  Play,
  Film,
  Layers,
  Shield,
  Heart,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { TextToVideo } from './components/TextToVideo';
import { ImageToVideo } from './components/ImageToVideo';
import { StoryToVideo } from './components/StoryToVideo';
import { MyVideos } from './components/MyVideos';
import { ShowcaseGallery } from './components/ShowcaseGallery';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { AuthModal } from './components/AuthModal';
import { VideoProject, UserProfile, VideoStyle, AspectRatio } from './types';
import { INITIAL_SHOWCASE_VIDEOS } from './data/presets';

export default function App() {
  const [activeTab, setActiveTab] = useState<'studio' | 'story' | 'my-videos' | 'showcase'>('studio');
  const [studioMode, setStudioMode] = useState<'text-to-video' | 'image-to-video'>('text-to-video');

  // Video Library State
  const [savedVideos, setSavedVideos] = useState<VideoProject[]>(() => {
    try {
      const cached = localStorage.getItem('mister_ai_videos');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return INITIAL_SHOWCASE_VIDEOS;
  });

  // Active Video Modal
  const [activeVideo, setActiveVideo] = useState<VideoProject | null>(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);

  // User Profile
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const cachedUser = localStorage.getItem('mister_ai_user');
      if (cachedUser) return JSON.parse(cachedUser);
    } catch (e) {}
    return {
      id: 'guest-1',
      name: 'منشئ المحتوى',
      email: 'creator@misterai.video',
      avatar: '',
      plan: 'Unlimited Creator (Free Tier)',
      credits: 50,
      isLoggedIn: false,
    };
  });
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Fetch saved videos from backend on start
  useEffect(() => {
    fetch('/api/videos')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.videos) && data.videos.length > 0) {
          setSavedVideos(data.videos);
        }
      })
      .catch((err) => console.log('Using local videos storage:', err));
  }, []);

  // Save to local storage on changes
  useEffect(() => {
    localStorage.setItem('mister_ai_videos', JSON.stringify(savedVideos));
  }, [savedVideos]);

  useEffect(() => {
    localStorage.setItem('mister_ai_user', JSON.stringify(user));
  }, [user]);

  // Add newly generated video & launch player
  const handleVideoGenerated = (video: VideoProject) => {
    setSavedVideos((prev) => [video, ...prev.filter((v) => v.id !== video.id)]);
    setActiveVideo(video);
    setIsPlayerOpen(true);
  };

  const handleDeleteVideo = async (id: string) => {
    setSavedVideos((prev) => prev.filter((v) => v.id !== id));
    try {
      await fetch(`/api/videos/${id}`, { method: 'DELETE' });
    } catch (e) {}
  };

  const handleUsePromptFromShowcase = (prompt: string, style: VideoStyle, ratio: AspectRatio) => {
    setActiveTab('studio');
    setStudioMode('text-to-video');
  };

  return (
    <div className="min-h-screen bg-[#070913] text-slate-100 flex flex-col justify-between selection:bg-cyan-500 selection:text-black">
      
      {/* Background ambient lighting */}
      <div className="fixed inset-0 bg-cyber-grid opacity-30 pointer-events-none" />
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* App Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedVideosCount={savedVideos.length}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Studio View */}
        {activeTab === 'studio' && (
          <div className="space-y-8">
            
            {/* Mode Switcher Tabs (Text to Video VS Image to Video) */}
            <div className="flex justify-center">
              <div className="inline-flex p-1.5 rounded-2xl bg-[#0e1329] border border-slate-800 shadow-xl">
                <button
                  id="tab-text-to-video"
                  onClick={() => setStudioMode('text-to-video')}
                  className={`flex items-center gap-2.5 px-6 py-3 rounded-xl font-black text-sm transition-all duration-200 ${
                    studioMode === 'text-to-video'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 scale-105'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Video className="w-4 h-4" />
                  <span>تحويل النص إلى فيديو (Text to Video)</span>
                </button>

                <button
                  id="tab-image-to-video"
                  onClick={() => setStudioMode('image-to-video')}
                  className={`flex items-center gap-2.5 px-6 py-3 rounded-xl font-black text-sm transition-all duration-200 ${
                    studioMode === 'image-to-video'
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25 scale-105'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>تحريك الصورة إلى فيديو (Image to Video)</span>
                </button>
              </div>
            </div>

            {/* Active Studio Form */}
            {studioMode === 'text-to-video' ? (
              <TextToVideo onVideoGenerated={handleVideoGenerated} />
            ) : (
              <ImageToVideo onVideoGenerated={handleVideoGenerated} />
            )}

          </div>
        )}

        {/* Story to Video View */}
        {activeTab === 'story' && (
          <StoryToVideo onVideoGenerated={handleVideoGenerated} />
        )}

        {/* My Videos Library View */}
        {activeTab === 'my-videos' && (
          <MyVideos
            videos={savedVideos}
            onSelectVideo={(v) => {
              setActiveVideo(v);
              setIsPlayerOpen(true);
            }}
            onDeleteVideo={handleDeleteVideo}
            onNavigateToStudio={() => setActiveTab('studio')}
          />
        )}

        {/* Showcase Gallery View */}
        {activeTab === 'showcase' && (
          <ShowcaseGallery
            onSelectVideo={(v) => {
              setActiveVideo(v);
              setIsPlayerOpen(true);
            }}
            onUsePrompt={handleUsePromptFromShowcase}
          />
        )}

      </main>

      {/* Global Video Player Modal */}
      <VideoPlayerModal
        video={activeVideo}
        isOpen={isPlayerOpen}
        onClose={() => setIsPlayerOpen(false)}
      />

      {/* User / Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        user={user}
        onUpdateUser={(updated) => setUser(updated)}
      />

      {/* Sleek Dark Cyber Footer */}
      <footer className="relative z-10 border-t border-slate-800/80 bg-[#060812] py-8 text-center text-xs text-slate-400 space-y-3">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm text-white">⚡ Mister AI Video</span>
            <span>- منصة توليد الفيديوهات الاحترافية بالذكاء الاصطناعي</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>دعم أبعاد TikTok و YouTube و Shorts</span>
            <span>•</span>
            <span className="text-cyan-400 font-bold">100% مجاني ومتاح لجميع المستخدمين</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
