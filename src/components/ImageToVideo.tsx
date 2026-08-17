import React, { useState, useRef } from 'react';
import {
  Upload,
  Image as ImageIcon,
  Sparkles,
  Zap,
  Film,
  Camera,
  Play,
  RotateCcw,
  Check,
  Music,
  Mic,
} from 'lucide-react';
import { AspectRatio, CameraMotion, VideoStyle, MusicOption, VoiceOption, VideoProject, RenderProgressData } from '../types';
import {
  ASPECT_RATIOS,
  CAMERA_MOTIONS,
  MUSIC_OPTIONS,
  VOICE_OPTIONS,
} from '../data/presets';
import { renderVideoToBlob } from '../utils/videoRenderer';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { GenerationProgressBar } from './GenerationProgressBar';

interface ImageToVideoProps {
  onVideoGenerated: (video: VideoProject) => void;
}

const SAMPLE_IMAGES = [
  {
    title: 'محارب الساموراي',
    url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80',
    motionPrompt: 'حركة سينمائية بطيئة مع تساقط بتلات أزهار الساكورا وهبوب نسيم هادئ',
  },
  {
    title: 'رائد الفضاء المستكشف',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80',
    motionPrompt: 'تقريب بطيء للكاميرا نحو الخوذة مع توهج النجوم وحركة جزيئات الفضاء',
  },
  {
    title: 'المدينة النيونية ليلاً',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
    motionPrompt: 'حركة درون سريعة بين ناطحات السحاب مع وميض أضواء النيون وانعكاسات المطر',
  },
  {
    title: 'منظر الجبال الساحرة',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
    motionPrompt: 'تحريك الغيوم بسلاسة فوق قمم الجبال مع انسياب المياه وأشعة شمس ذهبية',
  },
];

export const ImageToVideo: React.FC<ImageToVideoProps> = ({ onVideoGenerated }) => {
  const [selectedImage, setSelectedImage] = useState<string>(SAMPLE_IMAGES[0].url);
  const [motionPrompt, setMotionPrompt] = useState(SAMPLE_IMAGES[0].motionPrompt);
  const [selectedMotion, setSelectedMotion] = useState<CameraMotion>('zoom-in');
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>('16:9');
  const [selectedMusic, setSelectedMusic] = useState<MusicOption>('epic-orchestral');
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>('arabic-male');
  const [duration, setDuration] = useState<number>(8);
  const [hasVoiceover, setHasVoiceover] = useState(true);

  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [progressData, setProgressData] = useState<RenderProgressData | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setSelectedImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!selectedImage) return;
    setIsGenerating(true);
    setProgress(10);
    setProgressLabel('تحليل أبعاد الصورة وحساب حركة الكاميرا...');
    setProgressData({
      progress: 10,
      stage: 'prompt_analysis',
      stageTitle: 'تحليل الصورة وحساب العمق ثلاثي الأبعاد',
      stageDescription: 'إنشاء خريطة العمق ومعايرة حركة الكاميرا السينمائية',
      log: `[ImageMotion] تحليل الصورة وحركة الكاميرا: ${selectedMotion}`,
      previewImageUrl: selectedImage,
    });

    try {
      const renderResult = await renderVideoToBlob({
        prompt: motionPrompt || 'تحريك الصورة بالذكاء الاصطناعي',
        style: 'cinematic',
        aspectRatio: selectedRatio,
        cameraMotion: selectedMotion,
        durationSeconds: duration,
        imageUrl: selectedImage,
        subtitleText: undefined,
        music: selectedMusic,
        voice: selectedVoice,
        onProgress: (p, label) => {
          setProgress(p);
          setProgressLabel(label);
        },
        onProgressData: (pData) => {
          setProgress(pData.progress);
          setProgressLabel(pData.stageTitle);
          setProgressData(pData);
        },
      });

      if (hasVoiceover && motionPrompt) {
        audioSynthesizer.speakNarration(motionPrompt, selectedVoice);
      }

      const newVideoProject: VideoProject = {
        id: `img-vid-${Date.now()}`,
        title: motionPrompt.slice(0, 45) || 'فيديو تحريك الصورة بالذكاء الاصطناعي',
        prompt: motionPrompt,
        mode: 'image-to-video',
        style: 'cinematic',
        aspectRatio: selectedRatio,
        cameraMotion: selectedMotion,
        durationSeconds: duration,
        sourceImageUrl: selectedImage,
        videoUrl: renderResult.url,
        thumbnailUrl: renderResult.thumbnailUrl || selectedImage,
        hasVoiceover,
        voice: selectedVoice,
        music: selectedMusic,
        hasSubtitles: false,
        subtitleScript: motionPrompt,
        createdAt: Date.now(),
        viewsCount: 1,
        likesCount: 0,
      };

      try {
        await fetch('/api/videos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newVideoProject),
        });
      } catch (err) {
        console.error('Failed to sync image video:', err);
      }

      onVideoGenerated(newVideoProject);
    } catch (err) {
      console.error('Image video generation error:', err);
      alert('حدث خطأ أثناء تحريك الصورة، يرجى المحاولة مجدداً');
    } finally {
      setIsGenerating(false);
      setProgress(0);
      setProgressData(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Progress bar */}
      {isGenerating && (
        <GenerationProgressBar
          progress={progress}
          statusLabel={progressLabel}
          progressData={progressData}
          onCancel={() => setIsGenerating(false)}
        />
      )}

      {/* Main Image Upload & Preview Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Image preview & dropzone (7 cols) */}
        <div className="lg:col-span-7 rounded-3xl glass-panel p-6 border border-cyan-500/30 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-extrabold text-white flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-cyan-400" />
              <span>الصورة المراد تحريكها بالذكاء الاصطناعي</span>
            </label>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-cyan-600/30"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>رفع صورة من جهازك</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>

          {/* Selected Image Stage */}
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center group">
            {selectedImage ? (
              <>
                <img
                  src={selectedImage}
                  alt="Selected"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 right-3 left-3 flex items-center justify-between text-xs text-slate-300">
                  <span className="bg-black/60 px-2.5 py-1 rounded-lg backdrop-blur-md border border-white/10 font-medium">
                    ⚡ جاهزة للتحريك السينمائي
                  </span>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-cyan-500/90 text-black px-2.5 py-1 rounded-lg font-bold"
                  >
                    تغيير الصورة
                  </button>
                </div>
              </>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer flex flex-col items-center gap-3 text-slate-400 p-8 text-center"
              >
                <Upload className="w-10 h-10 text-cyan-400 animate-bounce" />
                <p className="font-bold text-slate-200">اضغط لرفع صورة من الكمبيوتر أو الهاتف</p>
                <p className="text-xs text-slate-500">يدعم صيغ JPG، PNG، WebP بأعلى دقة</p>
              </div>
            )}
          </div>

          {/* Sample Preset Images */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-bold text-slate-400">أو اختر صورة جاهزة للتجربة:</span>
            <div className="grid grid-cols-4 gap-2">
              {SAMPLE_IMAGES.map((sample, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedImage(sample.url);
                    setMotionPrompt(sample.motionPrompt);
                  }}
                  className={`relative rounded-xl overflow-hidden border aspect-video cursor-pointer transition-all ${
                    selectedImage === sample.url
                      ? 'border-cyan-400 ring-2 ring-cyan-400/50 scale-105'
                      : 'border-slate-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={sample.url} alt={sample.title} className="w-full h-full object-cover" />
                  <span className="absolute bottom-1 right-1 left-1 text-[9px] font-bold text-white bg-black/70 px-1 py-0.5 rounded text-center truncate">
                    {sample.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Motion directives & controls (5 cols) */}
        <div className="lg:col-span-5 rounded-3xl glass-panel p-6 border border-slate-800 space-y-5">
          
          {/* Motion Prompt Textarea */}
          <div className="space-y-2">
            <label className="text-sm font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>تعليمات التحريك (Motion Prompt)</span>
            </label>
            <textarea
              rows={3}
              value={motionPrompt}
              onChange={(e) => setMotionPrompt(e.target.value)}
              placeholder="اكتب كيف تريد أن تتحرك العناصر في الصورة (مثال: اجعل الماء يتدفق وأشعة الشمس تتحرك في السماء)..."
              className="w-full p-3.5 rounded-2xl bg-[#090c19] border border-slate-700 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-cyan-400 resize-none"
            />
          </div>

          {/* Camera Motion */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
              <Camera className="w-4 h-4 text-cyan-400" />
              <span>اتجاه حركة الكاميرا</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CAMERA_MOTIONS.slice(0, 4).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMotion(m.id)}
                  className={`p-2.5 rounded-xl border text-right transition-all text-xs ${
                    selectedMotion === m.id
                      ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400'
                  }`}
                >
                  <p className="font-bold text-white">{m.nameAr}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Ratio */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">نسبة العرض</label>
            <div className="grid grid-cols-3 gap-2">
              {ASPECT_RATIOS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelectedRatio(r.id)}
                  className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                    selectedRatio === r.id
                      ? 'bg-purple-950/80 border-purple-400 text-purple-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400'
                  }`}
                >
                  {r.id}
                </button>
              ))}
            </div>
          </div>

          {/* Soundtrack */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5 text-cyan-400" />
              <span>الموسيقى التصويرية</span>
            </label>
            <select
              value={selectedMusic}
              onChange={(e) => setSelectedMusic(e.target.value as MusicOption)}
              className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-semibold focus:outline-none focus:border-cyan-400"
            >
              {MUSIC_OPTIONS.map((mus) => (
                <option key={mus.id} value={mus.id}>
                  {mus.emoji} {mus.nameAr}
                </option>
              ))}
            </select>
          </div>

          {/* Generate Button */}
          <button
            id="btn-generate-image-video"
            onClick={handleGenerate}
            disabled={isGenerating || !selectedImage}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 disabled:opacity-50 text-white font-black text-base shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Zap className="w-5 h-5 fill-white" />
            <span>{isGenerating ? 'جاري تحريك الصورة...' : 'تحريك الصورة إلى فيديو (Animate)'}</span>
          </button>
        </div>

      </div>

    </div>
  );
};
