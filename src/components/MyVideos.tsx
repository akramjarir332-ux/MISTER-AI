import React, { useState } from 'react';
import {
  FolderHeart,
  Play,
  Download,
  Trash2,
  Share2,
  Sparkles,
  Film,
  Clock,
  Layers,
  Filter,
} from 'lucide-react';
import { VideoProject, VideoStyle } from '../types';

interface MyVideosProps {
  videos: VideoProject[];
  onSelectVideo: (video: VideoProject) => void;
  onDeleteVideo: (id: string) => void;
  onNavigateToStudio: () => void;
}

export const MyVideos: React.FC<MyVideosProps> = ({
  videos,
  onSelectVideo,
  onDeleteVideo,
  onNavigateToStudio,
}) => {
  const [filterStyle, setFilterStyle] = useState<string>('all');
  const [hoveredVideoId, setHoveredVideoId] = useState<string | null>(null);

  const filteredVideos = videos.filter((v) => {
    if (filterStyle === 'all') return true;
    return v.style === filterStyle;
  });

  const handleDownloadDirect = async (e: React.MouseEvent, video: VideoProject) => {
    e.stopPropagation();
    try {
      const response = await fetch(video.videoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeTitle = (video.title || 'mister-ai-video')
        .replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_')
        .slice(0, 40);
      a.download = `${safeTitle}_${video.id}.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      window.open(video.videoUrl, '_blank');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl glass-panel border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
            <FolderHeart className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white">مكتبة فيديوهاتي (My Saved Videos)</h2>
            <p className="text-xs text-slate-400">
              إجمالي {videos.length} فيديو تم إنشاؤه وحفظه في حسابك
            </p>
          </div>
        </div>

        {/* Filter by Style */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterStyle}
            onChange={(e) => setFilterStyle(e.target.value)}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">جميع الستايلات ({videos.length})</option>
            <option value="cinematic">سينمائي (Cinematic)</option>
            <option value="cyberpunk">سايبربانك (Cyberpunk)</option>
            <option value="anime">أنمي (Anime)</option>
            <option value="realistic">واقعي (Realistic)</option>
            <option value="cartoon">كرتون (Cartoon)</option>
            <option value="gaming">ألعاب (Gaming)</option>
            <option value="fantasy">فانتازيا (Fantasy)</option>
          </select>
        </div>
      </div>

      {/* Videos Grid or Empty State */}
      {filteredVideos.length === 0 ? (
        <div className="rounded-3xl glass-panel border border-slate-800 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mx-auto">
            <Film className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">لا توجد فيديوهات محفوظة حتى الآن</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              ابدأ الآن بكتابة وصفك وسيقوم الذكاء الاصطناعي بتوليد فيديو سينمائي مذهل وتخزينه في مكتبتك.
            </p>
          </div>
          <button
            onClick={onNavigateToStudio}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs shadow-lg shadow-cyan-500/25 hover:scale-105 transition-all"
          >
            ⚡ إنشاء أول فيديو بالذكاء الاصطناعي
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((vid) => {
            const isHovered = hoveredVideoId === vid.id;
            const isPortrait = vid.aspectRatio === '9:16';

            return (
              <div
                key={vid.id}
                onClick={() => onSelectVideo(vid)}
                onMouseEnter={() => setHoveredVideoId(vid.id)}
                onMouseLeave={() => setHoveredVideoId(null)}
                className="group rounded-2xl bg-[#090c19] border border-slate-800 hover:border-cyan-500/50 overflow-hidden cursor-pointer transition-all duration-300 shadow-lg hover:shadow-cyan-950/50 hover:scale-[1.02] flex flex-col justify-between"
              >
                {/* Video / Thumbnail Container */}
                <div
                  className={`relative w-full overflow-hidden bg-slate-950 ${
                    isPortrait ? 'aspect-[9/16] max-h-[380px]' : 'aspect-video'
                  }`}
                >
                  {isHovered ? (
                    <video
                      src={vid.videoUrl}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={vid.thumbnailUrl || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80'}
                      alt={vid.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

                  {/* Top badges */}
                  <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between pointer-events-none">
                    <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold text-cyan-300 uppercase">
                      {vid.style}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold text-slate-200">
                      {vid.aspectRatio}
                    </span>
                  </div>

                  {/* Center Play Button Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <div className="w-12 h-12 rounded-full bg-cyan-500 text-black flex items-center justify-center shadow-lg shadow-cyan-500/50">
                      <Play className="w-6 h-6 fill-black translate-x-0.5" />
                    </div>
                  </div>

                  {/* Bottom duration & mode */}
                  <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between text-[11px] text-slate-300 pointer-events-none">
                    <span className="font-mono bg-black/70 px-2 py-0.5 rounded-md">
                      {vid.durationSeconds && vid.durationSeconds > 0 ? vid.durationSeconds : 8}s
                    </span>
                    {vid.mode === 'story-to-video' && (
                      <span className="bg-purple-600/80 px-2 py-0.5 rounded-md text-[10px] font-bold">
                        قصة كاملة
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Content & Action Bar */}
                <div className="p-4 space-y-3 bg-[#0c1022]">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white line-clamp-1 group-hover:text-cyan-300 transition-colors">
                      {vid.title}
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {vid.prompt}
                    </p>
                  </div>

                  {/* Actions row */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(vid.createdAt).toLocaleDateString('ar-EG')}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => handleDownloadDirect(e, vid)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-950 text-slate-300 hover:text-cyan-300 border border-slate-700 transition-colors"
                        title="تحميل MP4"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteVideo(vid.id);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-950 text-slate-300 hover:text-red-300 border border-slate-700 transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
