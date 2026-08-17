import React, { useState } from 'react';
import { Sparkles, Play, Copy, Check, Eye, Heart, Film } from 'lucide-react';
import { INITIAL_SHOWCASE_VIDEOS } from '../data/presets';
import { VideoProject } from '../types';

interface ShowcaseGalleryProps {
  onSelectVideo: (video: VideoProject) => void;
  onUsePrompt: (prompt: string, style: any, ratio: any) => void;
}

export const ShowcaseGallery: React.FC<ShowcaseGalleryProps> = ({
  onSelectVideo,
  onUsePrompt,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyPrompt = (e: React.MouseEvent, vid: VideoProject) => {
    e.stopPropagation();
    navigator.clipboard.writeText(vid.prompt);
    setCopiedId(vid.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="p-6 rounded-3xl glass-panel border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white">المعرض الإبداعي (Community Showcase)</h2>
            <p className="text-xs text-slate-400">
              أفضل الفيديوهات السينمائية التي تم توليدها بواسطة Mister AI Video
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-amber-300 font-bold bg-amber-950/40 border border-amber-500/30 px-3 py-1.5 rounded-xl self-start sm:self-auto">
          <span>🌟 جودة Ultra HD بدقة 4K / 1080p</span>
        </div>
      </div>

      {/* Showcase Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {INITIAL_SHOWCASE_VIDEOS.map((vid) => {
          const isCopied = copiedId === vid.id;
          const isPortrait = vid.aspectRatio === '9:16';

          return (
            <div
              key={vid.id}
              onClick={() => onSelectVideo(vid)}
              className="group rounded-2xl bg-[#090c19] border border-slate-800 hover:border-cyan-500/50 overflow-hidden cursor-pointer transition-all duration-300 shadow-lg hover:shadow-cyan-950/50 hover:scale-[1.02] flex flex-col justify-between"
            >
              {/* Media stage */}
              <div
                className={`relative w-full overflow-hidden bg-slate-950 ${
                  isPortrait ? 'aspect-[9/16] max-h-[380px]' : 'aspect-video'
                }`}
              >
                <img
                  src={vid.thumbnailUrl}
                  alt={vid.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

                {/* Top badges */}
                <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between pointer-events-none">
                  <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold text-cyan-300 uppercase">
                    {vid.style}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold text-slate-200">
                    {vid.aspectRatio}
                  </span>
                </div>

                {/* Play Button Icon */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 rounded-full bg-cyan-500 text-black flex items-center justify-center shadow-lg shadow-cyan-500/50">
                    <Play className="w-6 h-6 fill-black translate-x-0.5" />
                  </div>
                </div>

                {/* Views count */}
                <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between text-[11px] text-slate-300 pointer-events-none">
                  <span className="flex items-center gap-1 bg-black/70 px-2 py-0.5 rounded-md">
                    <Eye className="w-3 h-3 text-cyan-400" /> {vid.viewsCount}
                  </span>
                  <span className="flex items-center gap-1 bg-black/70 px-2 py-0.5 rounded-md">
                    <Heart className="w-3 h-3 text-red-400 fill-red-400" /> {vid.likesCount}
                  </span>
                </div>
              </div>

              {/* Info & Use Prompt Action */}
              <div className="p-4 space-y-3 bg-[#0c1022]">
                <div>
                  <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {vid.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                    {vid.prompt}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onUsePrompt(vid.prompt, vid.style, vid.aspectRatio);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 border border-cyan-500/40 text-cyan-300 hover:text-white text-xs font-bold transition-all"
                  >
                    ⚡ استخدام هذا البرومت
                  </button>

                  <button
                    onClick={(e) => handleCopyPrompt(e, vid)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                    title="نسخ الوصف"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
