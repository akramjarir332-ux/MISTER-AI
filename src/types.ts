export type AspectRatio = '16:9' | '9:16' | '1:1';

export type VideoStyle = 
  | 'cinematic'
  | 'realistic'
  | 'anime'
  | 'cartoon'
  | 'gaming'
  | 'cyberpunk'
  | '3d-render'
  | 'fantasy';

export type CameraMotion = 
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-left'
  | 'pan-right'
  | 'orbit'
  | 'fpv-drone'
  | 'static';

export type VoiceOption =
  | 'arabic-male'
  | 'arabic-female'
  | 'darija-male'
  | 'darija-female'
  | 'english-male'
  | 'english-female'
  | 'french-male'
  | 'french-female'
  | 'Zephyr'
  | 'Puck'
  | 'Charon'
  | 'Kore'
  | 'Fenrir';

export type MusicOption =
  | 'cinematic'
  | 'sad'
  | 'horror'
  | 'epic'
  | 'funny'
  | 'gaming'
  | 'emotional'
  | 'calm'
  | 'cyberpunk-synth'
  | 'epic-orchestral'
  | 'lofi-chill'
  | 'action-dramatic'
  | 'ambient-peaceful'
  | 'none';

export type SFXType =
  | 'rain'
  | 'footsteps'
  | 'door'
  | 'explosion'
  | 'wind'
  | 'car'
  | 'thunder'
  | 'ocean'
  | 'birds'
  | 'whoosh';

export interface SoundEffectCue {
  id: string;
  type: SFXType;
  startTime: number;
  duration: number;
  volume: number;
  label: string;
}

export interface SceneItem {
  id: string;
  sceneNumber: number;
  title: string;
  prompt: string;
  narrationText: string;
  durationSeconds: number;
  cameraMotion: CameraMotion;
  style: VideoStyle;
  imageUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
  subtitleText?: string;
  characterName?: string;
  characterDialogue?: string;
  characterAvatar?: string;
  isTalking?: boolean;
  detectedSFX?: SFXType[];
  status: 'idle' | 'generating' | 'completed' | 'error';
}

export interface VideoProject {
  id: string;
  title: string;
  prompt: string;
  mode: 'text-to-video' | 'image-to-video' | 'story-to-video';
  style: VideoStyle;
  aspectRatio: AspectRatio;
  cameraMotion: CameraMotion;
  durationSeconds: number;
  sourceImageUrl?: string;
  videoUrl: string;
  thumbnailUrl: string;
  hasVoiceover: boolean;
  voice?: VoiceOption;
  music?: MusicOption;
  hasSubtitles: boolean;
  subtitleScript?: string;
  characterName?: string;
  characterDialogue?: string;
  characterAvatar?: string;
  hasTalkingCharacter?: boolean;
  scenes?: SceneItem[];
  sfxCues?: SoundEffectCue[];
  voiceVolume?: number;
  musicVolume?: number;
  sfxVolume?: number;
  createdAt: number;
  viewsCount?: number;
  likesCount?: number;
}

export interface GenerationStep {
  step: number;
  totalSteps: number;
  label: string;
  sublabel: string;
  progress: number; // 0 to 100
}

export type PipelineStage = 
  | 'prompt_analysis'
  | 'visual_generation'
  | 'camera_motion'
  | 'audio_synthesis'
  | 'final_compositing'
  | 'encoding'
  | 'completed';

export interface RenderProgressData {
  progress: number;
  stage: PipelineStage;
  stageTitle: string;
  stageDescription: string;
  sceneIndex?: number;
  totalScenes?: number;
  sceneTitle?: string;
  currentFrame?: number;
  totalFrames?: number;
  fps?: number;
  log?: string;
  previewImageUrl?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  plan: string;
  credits: number;
  isLoggedIn: boolean;
}
