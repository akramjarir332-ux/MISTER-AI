import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Film, 
  Wand2, 
  Music, 
  Download, 
  Loader2, 
  Layers, 
  Terminal, 
  CheckCircle2, 
  Camera, 
  Sliders, 
  Cpu
} from 'lucide-react';
import { RenderProgressData, PipelineStage } from '../types';

interface GenerationProgressBarProps {
  progress: number;
  statusLabel?: string;
  progressData?: RenderProgressData | null;
  onCancel?: () => void;
}

export const GenerationProgressBar: React.FC<GenerationProgressBarProps> = ({
  progress,
  statusLabel,
  progressData,
  onCancel,
}) => {
  const [logs, setLogs] = useState<string[]>([]);
  const [showLogs, setShowLogs] = useState(true);

  // Collect telemetry logs
  useEffect(() => {
    if (progressData?.log) {
      setLogs((prev) => {
        if (prev[prev.length - 1] === progressData.log) return prev;
        return [...prev.slice(-12), progressData.log!];
      });
    }
  }, [progressData?.log]);

  const stages: { id: PipelineStage; label: string; icon: React.FC<{ className?: string }>; range: [number, number]; desc: string }[] = [
    { 
      id: 'prompt_analysis', 
      label: 'تحليل الفكرة والسيناريو', 
      icon: Wand2, 
      range: [0, 20],
      desc: 'فحص التكوين ونسبة العرض وتحسين البرومت'
    },
    { 
      id: 'visual_generation', 
      label: 'توليد الكوادر البصرية 8K', 
      icon: Sparkles, 
      range: [20, 45],
      desc: 'إنشاء الإطارات السينمائية والإضاءة الحجمية'
    },
    { 
      id: 'camera_motion', 
      label: 'رندر حركة الكاميرا 3D', 
      icon: Film, 
      range: [45, 80],
      desc: 'محاكاة حركة الكاميرا والعمق الحركي 30 FPS'
    },
    { 
      id: 'audio_synthesis', 
      label: 'هندسة الصوت والموسيقى', 
      icon: Music, 
      range: [80, 88],
      desc: 'توليد الموسيقى التصويرية ومزامنة حوار الشخصيات'
    },
    { 
      id: 'final_compositing', 
      label: 'مرحلة التركيب النهائي', 
      icon: Sliders, 
      range: [88, 97],
      desc: 'دمج المؤثرات، تدرج الألوان وتشفير MP4'
    },
    { 
      id: 'completed', 
      label: 'تصدير الفيديو', 
      icon: Download, 
      range: [97, 100],
      desc: 'الفيديو جاهز للمشاهدة والتحميل'
    },
  ];

  const currentStageInfo = stages.find((s) => progress >= s.range[0] && progress < s.range[1]) || stages[stages.length - 1];

  const effectiveTitle = progressData?.stageTitle || statusLabel || 'جاري توليد الفيديو السينمائي...';
  const effectiveDescription = progressData?.stageDescription || currentStageInfo.desc;

  const isFinalCompositing = progress >= 88;

  return (
    <div className="w-full rounded-3xl glass-panel p-5 sm:p-7 border border-cyan-500/50 relative overflow-hidden shadow-2xl shadow-cyan-950/60 transition-all duration-300">
      {/* Dynamic ambient backgrounds */}
      <div className="absolute -top-28 -left-28 w-72 h-72 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-28 -right-28 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
      
      {isFinalCompositing && (
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-cyan-500/5 to-purple-500/5 pointer-events-none animate-pulse" />
      )}

      <div className="relative z-10 space-y-6">
        
        {/* Header HUD with Live Status & Cancel */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-600 p-[2px] shadow-lg shadow-cyan-500/30 shrink-0">
              <div className="w-full h-full bg-[#080b18] rounded-[14px] flex items-center justify-center">
                {progress >= 100 ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                ) : (
                  <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                )}
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-black text-white tracking-wide">
                  {effectiveTitle}
                </h3>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 flex items-center gap-1 shadow-sm">
                  <Cpu className="w-3 h-3 text-cyan-400" />
                  {isFinalCompositing ? 'مرحلة التركيب النهائي (Compositing)' : 'AI Rendering Engine • نشط'}
                </span>
                {progressData?.totalScenes && progressData.totalScenes > 1 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-300">
                    مشهد {(progressData.sceneIndex ?? 0) + 1} من {progressData.totalScenes}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-cyan-200/90 font-medium">
                {effectiveDescription}
              </p>
            </div>
          </div>

          {/* Progress Percent Counter & Action */}
          <div className="flex items-center justify-between sm:justify-end gap-3 self-end sm:self-center">
            <div className="text-right">
              <span className="text-3xl sm:text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 font-mono">
                {progress}%
              </span>
            </div>
            {onCancel && progress < 100 && (
              <button
                onClick={onCancel}
                className="px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-red-950/60 border border-slate-700 hover:border-red-500/50 text-slate-300 hover:text-red-300 text-xs font-bold transition-all shadow-md"
              >
                إلغاء
              </button>
            )}
          </div>
        </div>

        {/* Real-time Progress Bar Track */}
        <div className="space-y-1.5">
          <div className="w-full h-4 bg-slate-950/90 rounded-full p-0.5 border border-slate-800/90 overflow-hidden shadow-inner relative">
            <div
              className={`h-full rounded-full transition-all duration-300 relative shadow-lg ${
                isFinalCompositing
                  ? 'bg-gradient-to-r from-cyan-500 via-purple-500 to-amber-400 shadow-amber-500/50'
                  : 'bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 shadow-cyan-500/50'
              }`}
              style={{ width: `${Math.max(4, progress)}%` }}
            >
              <div className="absolute inset-0 bg-white/25 animate-pulse rounded-full" />
            </div>
          </div>

          {/* Real-time telemetry indicators */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 font-mono">
            <div className="flex items-center gap-2">
              <span>الإطارات:</span>
              <span className="text-cyan-300 font-bold">
                {progressData?.currentFrame !== undefined ? `${progressData.currentFrame} / ${progressData.totalFrames || 240}` : `${Math.floor(progress * 2.4)} / 240`}
              </span>
              <span>•</span>
              <span className="text-purple-300 font-bold">{progressData?.fps || 30} FPS</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Camera className="w-3 h-3 text-cyan-400" />
              <span>محرك الكاميرا: Ken Burns Dynamic 3D</span>
            </div>
          </div>
        </div>

        {/* Live Frame Preview & Compositing Monitor (if preview available or multi-scene) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          
          {/* Live Frame Monitor Card */}
          <div className="md:col-span-1 rounded-2xl bg-[#060814] border border-slate-800/90 p-3 flex flex-col justify-between overflow-hidden relative group">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/60 text-xs">
              <div className="flex items-center gap-1.5 text-cyan-300 font-bold">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                <span>المعاينة الحية للرندر</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">LIVE FEED</span>
            </div>

            <div className="relative aspect-video rounded-xl overflow-hidden bg-black/80 my-2 border border-slate-800 flex items-center justify-center">
              {progressData?.previewImageUrl ? (
                <img
                  src={progressData.previewImageUrl}
                  alt="Live frame preview"
                  className="w-full h-full object-cover animate-in fade-in duration-200"
                />
              ) : (
                <div className="text-center p-3 space-y-1 text-slate-500">
                  <Film className="w-6 h-6 mx-auto text-cyan-500/40 animate-pulse" />
                  <p className="text-[10px]">جاري معالجة وتدفق الإطارات...</p>
                </div>
              )}
              {/* Scanline FX */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent opacity-30 pointer-events-none animate-pulse" />
            </div>

            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>الدقة: 8K Upscaled</span>
              <span className="text-cyan-400 font-mono">30 FPS Stream</span>
            </div>
          </div>

          {/* Pipeline Stages Grid */}
          <div className="md:col-span-2 rounded-2xl bg-[#060814] border border-slate-800/90 p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/60 text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                مراحل خط الإنتاج السينمائي
              </span>
              <button
                onClick={() => setShowLogs(!showLogs)}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <Terminal className="w-3 h-3" />
                {showLogs ? 'إخفاء السجل' : 'عرض السجل التقني'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 my-2">
              {stages.slice(0, 6).map((stage, idx) => {
                const isCompleted = progress >= stage.range[1];
                const isCurrent = progress >= stage.range[0] && progress < stage.range[1];
                const Icon = stage.icon;

                return (
                  <div
                    key={idx}
                    className={`p-2 rounded-xl border text-right transition-all flex items-start gap-2 ${
                      isCurrent
                        ? 'bg-cyan-950/70 border-cyan-500 text-cyan-200 shadow-md shadow-cyan-500/15 ring-1 ring-cyan-500/50'
                        : isCompleted
                        ? 'bg-slate-900/50 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900/20 border-slate-800/40 text-slate-500 opacity-60'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 ${
                      isCurrent ? 'bg-cyan-500 text-black animate-pulse' : isCompleted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800/60 text-slate-600'
                    }`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold truncate">
                        {stage.label}
                      </div>
                      <div className="text-[9px] text-slate-400 truncate">
                        {isCompleted ? 'مكتمل ✓' : isCurrent ? 'قيد المعالجة...' : 'في الانتظار'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Terminal Output Drawer */}
            {showLogs && (
              <div className="mt-1 rounded-xl bg-black/70 border border-slate-900 p-2 text-[10px] font-mono text-cyan-300/90 max-h-16 overflow-y-auto space-y-0.5">
                {logs.length === 0 ? (
                  <p className="text-slate-600 italic">[Engine] تهيئة محرك الرندر والتشفير...</p>
                ) : (
                  logs.map((lg, lIdx) => (
                    <div key={lIdx} className="leading-tight flex items-start gap-1">
                      <span className="text-slate-600 shrink-0">&gt;</span>
                      <span className="text-cyan-300">{lg}</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

