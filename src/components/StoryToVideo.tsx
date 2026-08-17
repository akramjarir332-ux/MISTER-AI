import React, { useState } from 'react';
import {
  BookOpen,
  Sparkles,
  Wand2,
  Film,
  Play,
  Layers,
  Music,
  Mic,
  Plus,
  Trash2,
  Zap,
  Clock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { SceneItem, VideoProject, VideoStyle, AspectRatio, MusicOption, VoiceOption, RenderProgressData } from '../types';
import { STORY_TEMPLATES, VIDEO_STYLES, ASPECT_RATIOS, MUSIC_OPTIONS, VOICE_OPTIONS } from '../data/presets';
import { renderMultiSceneVideo } from '../utils/videoRenderer';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { GenerationProgressBar } from './GenerationProgressBar';

interface StoryToVideoProps {
  onVideoGenerated: (video: VideoProject) => void;
}

export const StoryToVideo: React.FC<StoryToVideoProps> = ({ onVideoGenerated }) => {
  const [storyText, setStoryText] = useState(STORY_TEMPLATES[0].fullStory);
  const [storyTitle, setStoryTitle] = useState(STORY_TEMPLATES[0].titleAr);
  const [selectedStyle, setSelectedStyle] = useState<VideoStyle>(STORY_TEMPLATES[0].suggestedStyle);
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>('16:9');
  const [selectedMusic, setSelectedMusic] = useState<MusicOption>('epic-orchestral');
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>('arabic-male');

  const [scenes, setScenes] = useState<SceneItem[]>([]);
  const [isBreakingDown, setIsBreakingDown] = useState(false);
  const [isRenderingFilm, setIsRenderingFilm] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [progressData, setProgressData] = useState<RenderProgressData | null>(null);

  // Handle AI Breakdown of long story into scenes
  const handleBreakdownStory = async () => {
    if (!storyText.trim()) return;
    setIsBreakingDown(true);
    try {
      const res = await fetch('/api/gemini/breakdown-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          story: storyText,
          style: selectedStyle,
        }),
      });
      const data = await res.json();
      if (data.scenes && data.scenes.length > 0) {
        setScenes(data.scenes);
        if (data.storyTitle) setStoryTitle(data.storyTitle);
      }
    } catch (err) {
      console.error('Breakdown error:', err);
      alert('تعذر تقسيم القصة، يرجى المحاولة مجدداً');
    } finally {
      setIsBreakingDown(false);
    }
  };

  // Generate image / visual frame for a specific scene
  const handleGenerateSceneVisual = async (sceneId: string) => {
    const targetScene = scenes.find((s) => s.id === sceneId);
    if (!targetScene) return;

    setScenes((prev) =>
      prev.map((s) => (s.id === sceneId ? { ...s, status: 'generating' } : s))
    );

    try {
      const res = await fetch('/api/gemini/generate-visual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: targetScene.prompt,
          style: selectedStyle,
          aspectRatio: selectedRatio,
        }),
      });
      const data = await res.json();
      setScenes((prev) =>
        prev.map((s) =>
          s.id === sceneId
            ? { ...s, imageUrl: data.imageUrl, status: 'completed' }
            : s
        )
      );
    } catch (err) {
      setScenes((prev) =>
        prev.map((s) => (s.id === sceneId ? { ...s, status: 'error' } : s))
      );
    }
  };

  // Render Full Multi-Scene Film
  const handleRenderFullFilmWithScenes = async (targetScenesList?: SceneItem[]) => {
    const scenesToProcess = targetScenesList || scenes;
    if (scenesToProcess.length === 0) return;
    setIsRenderingFilm(true);
    setProgress(5);
    setProgressLabel('تحضير وتوليد الإطارات لجميع مشاهد القصة...');
    setProgressData({
      progress: 5,
      stage: 'prompt_analysis',
      stageTitle: 'تحضير وتوليد الإطارات لجميع مشاهد القصة',
      stageDescription: `معالجة ${scenesToProcess.length} مشاهد وتحضير التكوينات السينمائية وحوارات الشخصيات`,
      totalScenes: scenesToProcess.length,
      log: `[StoryDirector] بدء إنتاج فيلم مكون من ${scenesToProcess.length} مشاهد`,
    });

    try {
      // Step 1: Ensure all scenes have images generated
      const preparedScenes = [...scenesToProcess];
      for (let i = 0; i < preparedScenes.length; i++) {
        if (!preparedScenes[i].imageUrl) {
          const currentP = Math.floor(10 + (i / preparedScenes.length) * 25);
          setProgress(currentP);
          setProgressLabel(`توليد الرؤية البصرية للمشهد ${i + 1} من ${preparedScenes.length}: ${preparedScenes[i].title}...`);
          setProgressData({
            progress: currentP,
            stage: 'visual_generation',
            stageTitle: `توليد الرؤية البصرية للمشهد ${i + 1} من ${preparedScenes.length}`,
            stageDescription: `المشهد: "${preparedScenes[i].title}" - جاري إنشاء الإطارات 8K`,
            sceneIndex: i,
            totalScenes: preparedScenes.length,
            sceneTitle: preparedScenes[i].title,
            log: `[SceneGen] توليد الإطارات للمشهد ${i + 1}/${preparedScenes.length}: "${preparedScenes[i].title}"`,
          });

          const res = await fetch('/api/gemini/generate-visual', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt: preparedScenes[i].prompt,
              style: selectedStyle,
              aspectRatio: selectedRatio,
            }),
          });
          const data = await res.json();
          preparedScenes[i].imageUrl = data.imageUrl;
          preparedScenes[i].status = 'completed';
        }
      }
      setScenes(preparedScenes);

      // Step 2: Multi-Scene Merging with transitions, character dialogues and audio
      const renderResult = await renderMultiSceneVideo({
        scenes: preparedScenes.map((s) => ({
          title: s.title,
          prompt: s.prompt,
          imageUrl: s.imageUrl,
          durationSeconds: s.durationSeconds || 5,
          cameraMotion: s.cameraMotion || 'zoom-in',
          subtitleText: s.subtitleText || s.characterDialogue || s.narrationText,
          characterName: s.characterName || 'البطل',
          characterDialogue: s.characterDialogue || s.narrationText,
        })),
        style: selectedStyle,
        aspectRatio: selectedRatio,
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

      // Total duration
      const totalDuration = preparedScenes.reduce((acc, s) => acc + (s.durationSeconds || 5), 0);

      // Create Video Project
      const filmProject: VideoProject = {
        id: `film-${Date.now()}`,
        title: storyTitle || 'فيلم قصة متعدد المشاهد بالذكاء الاصطناعي',
        prompt: storyText.slice(0, 150) + '...',
        mode: 'story-to-video',
        style: selectedStyle,
        aspectRatio: selectedRatio,
        cameraMotion: 'zoom-in',
        durationSeconds: totalDuration,
        videoUrl: renderResult.url,
        thumbnailUrl: renderResult.thumbnailUrl || preparedScenes[0]?.imageUrl || '',
        sourceImageUrl: preparedScenes[0]?.imageUrl || '',
        hasVoiceover: true,
        voice: selectedVoice,
        music: selectedMusic,
        hasSubtitles: true,
        subtitleScript: preparedScenes.map((s) => s.subtitleText).join(' | '),
        scenes: preparedScenes,
        createdAt: Date.now(),
        viewsCount: 1,
        likesCount: 0,
      };

      // Save to server
      try {
        await fetch('/api/videos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(filmProject),
        });
      } catch (err) {
        console.error('Failed to sync film:', err);
      }

      onVideoGenerated(filmProject);
    } catch (err) {
      console.error('Film render failed:', err);
      alert('حدث خطأ أثناء دمج مشاهد الفيلم، يرجى المحاولة مجدداً');
    } finally {
      setIsRenderingFilm(false);
      setProgress(0);
      setProgressData(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Active progress */}
      {isRenderingFilm && (
        <GenerationProgressBar
          progress={progress}
          statusLabel={progressLabel}
          progressData={progressData}
          onCancel={() => setIsRenderingFilm(false)}
        />
      )}

      {/* Story Introduction & Templates Banner */}
      <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-purple-500/40 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30 text-xs font-black">
                  ⚡ Smart Storyboard Director
                </span>
                <span className="text-xs text-slate-400">تقسيم تلقائي + دمج المشاهد + صوت وترجمة</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                تحويل القصة الكاملة إلى فيلم فيديو سينمائي متكامل
              </h2>
            </div>

            {/* Quick Templates Selector */}
            <div className="flex flex-wrap gap-2">
              {STORY_TEMPLATES.map((tmpl, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setStoryTitle(tmpl.titleAr);
                    setStoryText(tmpl.fullStory);
                    setSelectedStyle(tmpl.suggestedStyle);
                    setSelectedRatio(tmpl.suggestedAspectRatio);
                    setScenes([]);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-purple-950/60 hover:bg-purple-900 border border-purple-500/40 text-purple-200 text-xs font-semibold transition-colors"
                >
                  📖 {tmpl.titleAr}
                </button>
              ))}
            </div>
          </div>

          {/* Story Textarea */}
          <div className="relative rounded-2xl bg-[#090c19] border border-slate-700/80 focus-within:border-purple-400 transition-all">
            <textarea
              rows={6}
              value={storyText}
              onChange={(e) => setStoryText(e.target.value)}
              placeholder="اكتب قصتك الكاملة هنا أو الصق فكرة الرواية أو السيناريو..."
              className="w-full p-4 sm:p-5 bg-transparent text-white placeholder-slate-500 text-sm leading-relaxed focus:outline-none resize-none"
            />
            <div className="flex items-center justify-between px-4 py-2 border-t border-slate-800 bg-slate-900/40 text-xs text-slate-400">
              <span>سيقوم الذكاء الاصطناعي بتحليل النص وتقسيمه إلى لقطات ومؤثرات صوتية وترجمة</span>
              <span>{storyText.length} حرف</span>
            </div>
          </div>

          {/* Breakdown Action */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-300">الستايل:</span>
                <select
                  value={selectedStyle}
                  onChange={(e) => setSelectedStyle(e.target.value as VideoStyle)}
                  className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-white focus:outline-none"
                >
                  {VIDEO_STYLES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nameAr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-300">الأبعاد:</span>
                <select
                  value={selectedRatio}
                  onChange={(e) => setSelectedRatio(e.target.value as AspectRatio)}
                  className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-white focus:outline-none"
                >
                  {ASPECT_RATIOS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.id}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                id="btn-breakdown-story"
                onClick={handleBreakdownStory}
                disabled={isBreakingDown || isRenderingFilm || !storyText.trim()}
                className="px-5 py-3 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-500/50 disabled:opacity-50 text-purple-200 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer"
              >
                <Wand2 className={`w-4 h-4 ${isBreakingDown ? 'animate-spin' : ''}`} />
                <span>{isBreakingDown ? 'جاري تقسيم القصة...' : 'تقسيم المشاهد (Storyboard)'}</span>
              </button>

              <button
                id="btn-auto-generate-full-film"
                onClick={async () => {
                  if (!storyText.trim() || isRenderingFilm) return;
                  setIsRenderingFilm(true);
                  setProgress(5);
                  setProgressLabel('تحليل القصة والتقسيم التلقائي...');
                  setProgressData({
                    progress: 5,
                    stage: 'prompt_analysis',
                    stageTitle: 'تحليل سيناريو القصة والتقسيم التلقائي للمشاهد',
                    stageDescription: 'إنشاء التكوينات الإخراجية، حوارات الشخصيات، والمؤثرات الصوتية',
                    log: '[AutoDirector] بدء الإنتاج الفوري لفيلم القصة الكامل...',
                  });

                  try {
                    // Step 1: Breakdown if no scenes
                    let currentScenes = scenes;
                    if (currentScenes.length === 0) {
                      const res = await fetch('/api/gemini/breakdown-story', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ story: storyText, style: selectedStyle }),
                      });
                      const data = await res.json();
                      if (data.scenes && data.scenes.length > 0) {
                        currentScenes = data.scenes;
                        setScenes(currentScenes);
                        if (data.storyTitle) setStoryTitle(data.storyTitle);
                      }
                    }

                    if (currentScenes.length === 0) {
                      throw new Error('لم يتمكن من استخراج مشاهد للقصة');
                    }

                    // Step 2: Render All
                    await handleRenderFullFilmWithScenes(currentScenes);
                  } catch (err) {
                    console.error('Auto film error:', err);
                    alert('حدث خطأ أثناء الإنتاج التلقائي، يرجى المحاولة مجدداً');
                    setIsRenderingFilm(false);
                  }
                }}
                disabled={isRenderingFilm || isBreakingDown || !storyText.trim()}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-50 text-white font-extrabold text-xs shadow-lg shadow-cyan-500/25 flex items-center gap-2 transition-all cursor-pointer hover:scale-105"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>إنتاج الفيلم بالكامل بضغطة زر (One-Click AI Movie)</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Storyboard Scenes Grid & Timeline */}
      {scenes.length > 0 && (
        <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div>
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Film className="w-5 h-5 text-cyan-400" />
                <span>لوحة المشاهد السينمائية ({scenes.length} مشاهد)</span>
              </h3>
              <p className="text-xs text-slate-400">
                يمكنك معاينة كل مشهد وتعديل البرومت قبل دمج الفيلم بالكامل
              </p>
            </div>

            {/* Total film runtime badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-cyan-300">
              <Clock className="w-4 h-4" />
              <span>
                إجمالي مدة الفيلم: {scenes.reduce((acc, s) => acc + (s.durationSeconds || 5), 0)} ثوانٍ
              </span>
            </div>
          </div>

          {/* Scenes cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scenes.map((scene, idx) => (
              <div
                key={scene.id}
                className="rounded-2xl bg-[#090c19] border border-slate-800/80 p-4 space-y-3 flex flex-col justify-between group hover:border-cyan-500/40 transition-all shadow-md"
              >
                {/* Scene Header */}
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-bold">
                    مشهد #{idx + 1}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {scene.durationSeconds}s • {scene.cameraMotion}
                  </span>
                </div>

                {/* Scene Visual Preview */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                  {scene.imageUrl ? (
                    <img src={scene.imageUrl} alt={scene.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-500 text-xs text-center p-3">
                      <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
                      <span>اضغط لتوليد معاينة بصرية</span>
                    </div>
                  )}

                  {scene.status === 'generating' && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-xs text-cyan-300 font-bold">
                      جاري التوليد...
                    </div>
                  )}
                </div>

                {/* Scene Narration & Talking Character */}
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-white line-clamp-1">{scene.title}</p>
                  
                  {scene.characterName && (
                    <div className="flex items-center gap-1.5 text-[11px] text-cyan-300 font-semibold bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/20">
                      <span>🗣️ {scene.characterName} (شخصية متحدثة)</span>
                    </div>
                  )}

                  <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed bg-slate-900/60 p-2 rounded-lg border border-slate-800/60">
                    {scene.characterDialogue ? `💬 "${scene.characterDialogue}"` : `🗣️ ${scene.narrationText}`}
                  </p>
                </div>

                {/* Scene actions */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => handleGenerateSceneVisual(scene.id)}
                    className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-300 border border-slate-700"
                  >
                    {scene.imageUrl ? 'تحديث الإطار' : 'توليد الإطار'}
                  </button>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {scene.subtitleText ? '✅ ترجمة مجهزة' : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Soundtrack & Voiceover Bar for the full film */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-slate-300">موسيقى الفيلم:</span>
                <select
                  value={selectedMusic}
                  onChange={(e) => setSelectedMusic(e.target.value as MusicOption)}
                  className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:outline-none"
                >
                  {MUSIC_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.emoji} {m.nameAr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-pink-400" />
                <span className="text-xs font-bold text-slate-300">صوت الراوي:</span>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value as VoiceOption)}
                  className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:outline-none"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nameAr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Giant Action: Merge & Render Full Film */}
            <button
              id="btn-render-full-film"
              onClick={() => handleRenderFullFilmWithScenes()}
              disabled={isRenderingFilm}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-black text-sm shadow-xl shadow-cyan-500/25 flex items-center gap-2 transition-all hover:scale-105 cursor-pointer"
            >
              <Zap className="w-5 h-5 fill-white" />
              <span>توليد ودمج فيلم القصة الكامل (Render Full Movie)</span>
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
