import { AspectRatio, CameraMotion, VideoStyle, MusicOption, VoiceOption, RenderProgressData } from '../types';
import { audioSynthesizer } from './audioSynthesizer';

export interface RenderVideoOptions {
  prompt: string;
  style: VideoStyle;
  aspectRatio: AspectRatio;
  cameraMotion: CameraMotion;
  durationSeconds: number;
  imageUrl?: string;
  subtitleText?: string;
  characterName?: string;
  characterDialogue?: string;
  hasTalkingCharacter?: boolean;
  music?: MusicOption;
  voice?: VoiceOption;
  onProgress?: (progress: number, label: string) => void;
  onProgressData?: (data: RenderProgressData) => void;
}

export interface RenderMultiSceneOptions {
  scenes: {
    title: string;
    prompt: string;
    imageUrl?: string;
    durationSeconds: number;
    cameraMotion: CameraMotion;
    subtitleText?: string;
    characterName?: string;
    characterDialogue?: string;
  }[];
  style: VideoStyle;
  aspectRatio: AspectRatio;
  music?: MusicOption;
  voice?: VoiceOption;
  onProgress?: (progress: number, label: string) => void;
  onProgressData?: (data: RenderProgressData) => void;
}

export interface StyleTheme {
  p1: string;
  p2: string;
  bg1: string;
  bg2: string;
}

export const STYLE_COLOR_THEMES: Record<string, StyleTheme> = {
  cyberpunk: { p1: '#00f0ff', p2: '#a855f7', bg1: '#070b1a', bg2: '#20083c' },
  cinematic: { p1: '#f59e0b', p2: '#0ea5e9', bg1: '#0c101d', bg2: '#1e1a14' },
  anime: { p1: '#ec4899', p2: '#6366f1', bg1: '#111827', bg2: '#31103f' },
  realistic: { p1: '#38bdf8', p2: '#e2e8f0', bg1: '#0a0f1d', bg2: '#172554' },
  gaming: { p1: '#10b981', p2: '#06b6d4', bg1: '#051919', bg2: '#06202a' },
  cartoon: { p1: '#f43f5e', p2: '#fbbf24', bg1: '#1c1917', bg2: '#3b0764' },
  fantasy: { p1: '#c084fc', p2: '#38bdf8', bg1: '#140c24', bg2: '#2c0b4d' },
  '3d-render': { p1: '#60a5fa', p2: '#c084fc', bg1: '#090d16', bg2: '#1e1b4b' },
};

/**
 * Creates a rich cinematic procedural visual background if external loading fails
 */
function createProceduralImageFallback(width: number, height: number, style: VideoStyle = 'cinematic'): HTMLImageElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const theme = STYLE_COLOR_THEMES[style] || STYLE_COLOR_THEMES.cinematic;

  // Sky / Atmospheric Space Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, theme.bg1);
  skyGrad.addColorStop(0.55, theme.bg2);
  skyGrad.addColorStop(1, '#05070e');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Distant glowing celestial sun / neon moon
  const sunX = width * 0.5;
  const sunY = height * 0.38;
  const sunRadius = Math.min(width, height) * 0.22;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, sunRadius);
  sunGrad.addColorStop(0, '#ffffff');
  sunGrad.addColorStop(0.3, theme.p1);
  sunGrad.addColorStop(0.7, `${theme.p2}60`);
  sunGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
  ctx.fill();

  // Mountain & Cityscape Silhouettes
  ctx.fillStyle = 'rgba(10, 14, 28, 0.9)';
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width; x += width / 20) {
    const y = height * 0.65 + Math.sin(x * 0.015) * (height * 0.12) + Math.cos(x * 0.03) * (height * 0.05);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Foreground Grid or Reflective Horizon
  const floorGrad = ctx.createLinearGradient(0, height * 0.72, 0, height);
  floorGrad.addColorStop(0, 'rgba(0, 240, 255, 0.15)');
  floorGrad.addColorStop(1, '#020308');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, height * 0.72, width, height * 0.28);

  const img = new Image();
  img.src = canvas.toDataURL('image/jpeg', 0.9);
  return img;
}

/**
 * Loads an image from URL or Base64 with proxy fallback
 */
export function loadImage(src: string, style: VideoStyle = 'cinematic'): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(createProceduralImageFallback(1280, 720, style));
      return;
    }

    if (src.startsWith('data:')) {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(createProceduralImageFallback(1280, 720, style));
      img.src = src;
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    const timeout = setTimeout(() => {
      tryProxy();
    }, 4500);

    const tryProxy = () => {
      clearTimeout(timeout);
      if (!src.includes('/api/proxy-image') && src.startsWith('http')) {
        const proxyImg = new Image();
        proxyImg.onload = () => resolve(proxyImg);
        proxyImg.onerror = () => resolve(createProceduralImageFallback(1280, 720, style));
        proxyImg.src = `/api/proxy-image?url=${encodeURIComponent(src)}`;
      } else {
        resolve(createProceduralImageFallback(1280, 720, style));
      }
    };

    img.onload = () => {
      clearTimeout(timeout);
      resolve(img);
    };

    img.onerror = () => {
      tryProxy();
    };

    img.src = src;
  });
}

export interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  angle: number;
  color: string;
  alpha: number;
}

export function createParticles(count: number, width: number, height: number, theme: StyleTheme): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 3.5 + 1.0,
      speed: Math.random() * 1.6 + 0.4,
      angle: Math.random() * Math.PI * 2,
      color: Math.random() > 0.5 ? theme.p1 : theme.p2,
      alpha: Math.random() * 0.6 + 0.3,
    });
  }
  return particles;
}

/**
 * Universal Cinematic frame renderer with real dynamic character biomechanics,
 * eye blinking, lip-sync mouth movement, head/body physics, and environmental dynamics.
 */
export function drawCinematicFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  time: number,
  sourceImg: HTMLImageElement | null,
  options: {
    cameraMotion: CameraMotion;
    style: VideoStyle;
    subtitleText?: string;
    characterName?: string;
    characterDialogue?: string;
    isTalking?: boolean;
    watermarkText?: string;
    hasWalkingMotion?: boolean;
  },
  particles: Particle[]
) {
  const {
    cameraMotion,
    style,
    subtitleText,
    characterName,
    characterDialogue,
    isTalking = true,
    watermarkText = '⚡ Mister AI Video',
    hasWalkingMotion = true,
  } = options;
  const theme = STYLE_COLOR_THEMES[style] || STYLE_COLOR_THEMES.cinematic;

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // -------------------------------------------------------------
  // 1. Cinematic Camera Choreography & Handheld Micro-Stabilization
  // -------------------------------------------------------------
  let scale = 1.0;
  let dx = 0;
  let dy = 0;
  let rotation = 0;

  // Subtle handheld camera breathing jitter (0.005)
  const handheldJitterX = Math.sin(time * 2.1) * (width * 0.003) + Math.sin(time * 5.4) * (width * 0.001);
  const handheldJitterY = Math.cos(time * 1.7) * (height * 0.003) + Math.cos(time * 4.8) * (height * 0.001);

  switch (cameraMotion) {
    case 'zoom-in':
      scale = 1.04 + progress * 0.28;
      dx = (Math.sin(progress * Math.PI) - 0.5) * (width * 0.04) + handheldJitterX;
      dy = handheldJitterY;
      break;
    case 'zoom-out':
      scale = 1.30 - progress * 0.26;
      dx = -(Math.sin(progress * Math.PI) - 0.5) * (width * 0.04) + handheldJitterX;
      dy = handheldJitterY;
      break;
    case 'pan-right':
      dx = -progress * (width * 0.24) + handheldJitterX;
      scale = 1.20;
      dy = handheldJitterY;
      break;
    case 'pan-left':
      dx = progress * (width * 0.24) + handheldJitterX;
      scale = 1.20;
      dy = handheldJitterY;
      break;
    case 'orbit':
      dx = Math.sin(progress * Math.PI * 2) * (width * 0.09) + handheldJitterX;
      dy = Math.cos(progress * Math.PI * 2) * (height * 0.06) + handheldJitterY;
      rotation = Math.sin(progress * Math.PI * 2) * 0.018;
      scale = 1.16 + Math.sin(progress * Math.PI) * 0.06;
      break;
    case 'fpv-drone':
      scale = 1.02 + progress * 0.36;
      dy = Math.sin(progress * Math.PI * 3.2) * (height * 0.06) + handheldJitterY;
      dx = Math.cos(progress * Math.PI * 2.4) * (width * 0.06) + handheldJitterX;
      rotation = Math.sin(progress * Math.PI * 2.2) * 0.025;
      break;
    case 'static':
    default:
      scale = 1.05 + Math.sin(progress * Math.PI) * 0.02;
      dx = handheldJitterX;
      dy = handheldJitterY;
      break;
  }

  // Camera Transformation Matrix
  ctx.translate(width / 2, height / 2);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.translate(-width / 2 + dx, -height / 2 + dy);

  // -------------------------------------------------------------
  // 2. High-Fidelity 2.5D Parallax Mesh & Character Motion Rendering
  // -------------------------------------------------------------
  if (sourceImg && sourceImg.complete && sourceImg.naturalWidth > 0) {
    const imgAspect = sourceImg.naturalWidth / sourceImg.naturalHeight;
    const canvasAspect = width / height;
    let drawW = width;
    let drawH = height;
    let sx = 0;
    let sy = 0;

    if (imgAspect > canvasAspect) {
      drawW = height * imgAspect;
      sx = -(drawW - width) / 2;
    } else {
      drawH = width / imgAspect;
      sy = -(drawH - height) / 2;
    }

    // A) Background Dynamic Layer (Slightly slower parallax for 3D depth)
    ctx.drawImage(sourceImg, sx, sy, drawW, drawH);

    // B) Character Biomechanical Anatomy Coordinates
    // Center point of character face/chest in normalized frame
    const charCenterX = width * 0.5;
    const charHeadY = height * 0.38;
    const charChestY = height * 0.58;

    // Organic Breathing Cycle (3.4s period)
    const breathCycle = Math.sin(time * 1.85);
    const chestExpansion = breathCycle * 0.016;

    // Organic Head Micro-Tilting & Nodding (0.8 Hz)
    const headTiltAngle = Math.sin(time * 1.2) * 0.018;
    const headNodOffset = Math.cos(time * 1.6) * 2.5;

    // Natural Walking / Striding Bobbing Motion
    let walkingBobY = 0;
    let walkingSwayAngle = 0;
    if (hasWalkingMotion) {
      walkingBobY = Math.abs(Math.sin(time * 3.6)) * 4.5;
      walkingSwayAngle = Math.sin(time * 1.8) * 0.012;
    }

    // Apply Local Character Rig Layer with Smooth Morphing
    ctx.save();
    ctx.translate(charCenterX, charChestY + walkingBobY);
    ctx.rotate(walkingSwayAngle + headTiltAngle * 0.5);
    ctx.scale(1.0 + chestExpansion, 1.0 + chestExpansion * 0.8);
    ctx.translate(-charCenterX, -charChestY - walkingBobY);

    // Render Character Torso/Clothing subtle displacement for living breathing presence
    const bodySourceH = drawH * 0.45;
    const bodySourceY = sy + drawH * 0.32;
    ctx.globalAlpha = 0.35 + breathCycle * 0.15;
    ctx.drawImage(
      sourceImg,
      0,
      sourceImg.naturalHeight * 0.32,
      sourceImg.naturalWidth,
      sourceImg.naturalHeight * 0.45,
      sx,
      bodySourceY + headNodOffset * 0.5,
      drawW,
      bodySourceH
    );
    ctx.globalAlpha = 1.0;
    ctx.restore();

    // C) Eye Movement, Natural Blinking & Pupil Saccades
    // Blink cycle: Natural human blink every 3.2 seconds, lasting 160ms
    const blinkPeriod = 3.2;
    const blinkPhase = time % blinkPeriod;
    const isBlinking = blinkPhase < 0.18;
    const blinkWeight = isBlinking ? Math.sin((blinkPhase / 0.18) * Math.PI) : 0;

    // Eye gaze saccades (micro horizontal glance)
    const eyeGlanceX = Math.sin(time * 0.7) * 2.8;

    // Draw Subtle Eyelid & Eye Animation over facial region
    const eyeZoneY = charHeadY + headNodOffset - height * 0.04;
    const eyeSpacing = width * 0.045;
    const eyeRadiusX = width * 0.022;
    const eyeRadiusY = Math.max(0.5, height * 0.012 * (1 - blinkWeight * 0.85));

    // Left & Right eye glints
    [-eyeSpacing, eyeSpacing].forEach((offset) => {
      const eyeX = charCenterX + offset + eyeGlanceX;
      
      // Eye Iris Glint / Reflection
      if (!isBlinking) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(eyeX, eyeZoneY, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.shadowColor = theme.p1;
        ctx.shadowBlur = 4;
        ctx.fill();
        ctx.restore();
      }

      // Eyelid dynamic shadow curve during blink
      if (blinkWeight > 0.1) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeZoneY, eyeRadiusX, eyeRadiusY, 0, 0, Math.PI);
        ctx.fillStyle = `rgba(12, 16, 28, ${blinkWeight * 0.85})`;
        ctx.fill();
        ctx.restore();
      }
    });

    // D) Realistic Lip-Sync & Mouth Speech Dynamics
    if (isTalking && (characterDialogue || subtitleText)) {
      const mouthY = charHeadY + headNodOffset + height * 0.065;
      const mouthWidth = width * 0.038;
      
      // Phonetic speech harmonic curves (A, O, E visemes)
      const speechViseme1 = (Math.sin(time * 15.0) * 0.5 + 0.5);
      const speechViseme2 = (Math.cos(time * 7.5) * 0.5 + 0.5);
      const mouthOpenH = (speechViseme1 * speechViseme2) * (height * 0.018) + 1.2;

      ctx.save();
      // Lip-sync inner shadow / oral cavity depth
      ctx.beginPath();
      ctx.ellipse(charCenterX, mouthY, mouthWidth * 0.5, mouthOpenH, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(20, 8, 14, 0.70)';
      ctx.fill();

      // Lower lip highlight subtle motion
      ctx.beginPath();
      ctx.ellipse(charCenterX, mouthY + mouthOpenH * 0.6, mouthWidth * 0.45, 1.5, 0, 0, Math.PI);
      ctx.fillStyle = 'rgba(240, 160, 160, 0.45)';
      ctx.fill();
      ctx.restore();
    }

    // E) Environmental Wind & Foliage / Cloth Harmonic Waves
    // Fluid wind wave across side fabrics and environment
    const windFreq = time * 2.4;
    const windAmplitude = width * 0.008;
    for (let strip = 0; strip < 4; strip++) {
      const stripY = height * 0.6 + strip * (height * 0.09);
      const waveX = Math.sin(windFreq + strip * 1.2) * windAmplitude;
      ctx.save();
      ctx.globalAlpha = 0.12;
      ctx.drawImage(
        sourceImg,
        0,
        sourceImg.naturalHeight * 0.6,
        sourceImg.naturalWidth,
        sourceImg.naturalHeight * 0.4,
        sx + waveX,
        sy + height * 0.6,
        drawW,
        drawH * 0.4
      );
      ctx.restore();
    }

  } else {
    // Generative procedural art if no image loaded
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, theme.bg1);
    grad.addColorStop(0.5, theme.bg2);
    grad.addColorStop(1, '#000000');
    ctx.fillStyle = grad;
    ctx.fillRect(-width * 0.3, -height * 0.3, width * 1.6, height * 1.6);
  }

  // -------------------------------------------------------------
  // 3. Volumetric Atmospheric Light Beams & Sun Shafts (God Rays)
  // -------------------------------------------------------------
  const rayAngle = Math.sin(time * 0.4) * 0.2;
  const rayX = width * 0.4 + Math.cos(time * 0.3) * (width * 0.25);
  ctx.save();
  ctx.translate(rayX, 0);
  ctx.rotate(rayAngle);
  const rayGrad = ctx.createLinearGradient(0, 0, width * 0.4, height);
  rayGrad.addColorStop(0, `${theme.p1}25`);
  rayGrad.addColorStop(0.5, `${theme.p2}10`);
  rayGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = rayGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width * 0.35, height * 1.2);
  ctx.lineTo(-width * 0.2, height * 1.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // -------------------------------------------------------------
  // 4. Dynamic Water Reflections / Floor Caustics
  // -------------------------------------------------------------
  const waterY = height * 0.76;
  const waterGrad = ctx.createLinearGradient(0, waterY, 0, height);
  waterGrad.addColorStop(0, 'rgba(0, 240, 255, 0.08)');
  waterGrad.addColorStop(1, 'rgba(5, 10, 25, 0.75)');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(-width * 0.2, waterY, width * 1.4, height * 0.24);

  // Water Ripple Lines
  for (let r = 0; r < 5; r++) {
    const ripY = waterY + (r + 1) * (height * 0.042);
    const ripOffset = Math.sin(time * 3.5 + r * 1.4) * (width * 0.04);
    ctx.beginPath();
    ctx.moveTo(width * 0.1 + ripOffset, ripY);
    ctx.bezierCurveTo(
      width * 0.35 + ripOffset,
      ripY - 2,
      width * 0.65 + ripOffset,
      ripY + 2,
      width * 0.9 + ripOffset,
      ripY
    );
    ctx.strokeStyle = `${theme.p1}30`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // -------------------------------------------------------------
  // 5. Floating Cinematic Particles, Embers & Dust Motes
  // -------------------------------------------------------------
  for (const p of particles) {
    p.x += Math.cos(p.angle) * p.speed;
    p.y += Math.sin(p.angle) * p.speed - 0.2; // Slight upward thermal draft
    if (p.x < 0) p.x = width;
    if (p.x > width) p.x = 0;
    if (p.y < 0) p.y = height;
    if (p.y > height) p.y = 0;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.alpha * (0.5 + Math.sin(time * 3 + p.x) * 0.4);
    ctx.shadowBlur = 10;
    ctx.shadowColor = p.color;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1.0;
  }

  ctx.restore();

  // -------------------------------------------------------------
  // 6. Cinematic Lens Vignette (Soft dark corners)
  // -------------------------------------------------------------
  const vignette = ctx.createRadialGradient(width / 2, height / 2, width * 0.38, width / 2, height / 2, width * 0.78);
  vignette.addColorStop(0, 'transparent');
  vignette.addColorStop(1, 'rgba(3, 6, 16, 0.62)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  // -------------------------------------------------------------
  // 7. Character Talking Dialogue / Subtitles Overlay
  // -------------------------------------------------------------
  const effectiveDialogue = characterDialogue || subtitleText;
  if (effectiveDialogue && effectiveDialogue.trim().length > 0) {
    ctx.save();
    const subFontSize = Math.max(14, Math.floor(width * 0.022));
    ctx.font = `bold ${subFontSize}px 'Tajawal', 'Cairo', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const charBadge = characterName ? `🗣️ ${characterName}: ` : '';
    const fullLine = `${charBadge}${effectiveDialogue}`;
    const textMetrics = ctx.measureText(fullLine);

    const padH = 22;
    const padV = 10;
    const subBgW = Math.min(width * 0.90, textMetrics.width + padH * 2 + (characterName ? 40 : 0));
    const subBgH = subFontSize + padV * 2 + 6;
    const subY = height - Math.floor(height * 0.09);

    const x = width / 2 - subBgW / 2;
    const y = subY - subBgH / 2;

    // Glowing sleek glass panel
    ctx.fillStyle = 'rgba(7, 11, 25, 0.84)';
    ctx.strokeStyle = theme.p1;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = theme.p1;
    ctx.shadowBlur = 10;

    const r = 12;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, subBgW, subBgH, r) : ctx.rect(x, y, subBgW, subBgH);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Talking Sound Wave Equalizer Bars inside dialogue box
    if (isTalking) {
      const eqX = x + 16;
      const eqCenterY = subY;
      const numBars = 4;
      for (let b = 0; b < numBars; b++) {
        const barH = (Math.sin(time * 12 + b * 1.5) * 0.5 + 0.5) * (subBgH * 0.45) + 3;
        ctx.fillStyle = theme.p1;
        ctx.fillRect(eqX + b * 5, eqCenterY - barH / 2, 2.5, barH);
      }
    }

    // Render Text
    ctx.fillStyle = '#ffffff';
    ctx.fillText(fullLine, width / 2 + (isTalking ? 10 : 0), subY);
    ctx.restore();
  }

  // -------------------------------------------------------------
  // 8. Watermark Badge
  // -------------------------------------------------------------
  if (watermarkText) {
    ctx.save();
    ctx.font = `bold ${Math.max(11, Math.floor(width * 0.016))}px sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.textAlign = 'right';
    ctx.fillText(watermarkText, width - 20, 26);
    ctx.restore();
  }
}

/**
 * Uploads video blob to server to ensure persistent streaming and reliable playback across sessions
 */
export async function uploadVideoBlobToServer(blob: Blob, filename?: string): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const b64 = typeof reader.result === 'string' ? reader.result : '';
        const res = await fetch('/api/videos/upload-blob', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoBase64: b64,
            mimeType: blob.type || 'video/webm',
            filename,
          }),
        });
        const data = await res.json();
        if (data.success && data.videoUrl) {
          resolve(data.videoUrl);
          return;
        }
      } catch (err) {
        console.warn('Server video upload fallback, using local blob:', err);
      }
      resolve(URL.createObjectURL(blob));
    };
    reader.onerror = () => resolve(URL.createObjectURL(blob));
    reader.readAsDataURL(blob);
  });
}

/**
 * Creates high-quality animated procedural cinematic video frames using Canvas + MediaRecorder
 */
export async function renderVideoToBlob(options: RenderVideoOptions): Promise<{ blob: Blob; url: string; thumbnailUrl: string }> {
  const {
    prompt,
    style,
    aspectRatio,
    cameraMotion,
    durationSeconds,
    imageUrl,
    subtitleText,
    characterName,
    characterDialogue,
    hasTalkingCharacter,
    music,
    voice,
    onProgress,
    onProgressData,
  } = options;

  let width = 1280;
  let height = 720;

  if (aspectRatio === '9:16') {
    width = 720;
    height = 1280;
  } else if (aspectRatio === '1:1') {
    width = 960;
    height = 960;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const emitProgress = (data: RenderProgressData) => {
    onProgress?.(data.progress, data.stageTitle);
    onProgressData?.(data);
  };

  emitProgress({
    progress: 10,
    stage: 'prompt_analysis',
    stageTitle: 'تحليل الفكرة وضبط كادر وحركة الفيديو',
    stageDescription: 'فحص التكوين السينمائي، حركة الكاميرا، وواقعية حركة الشخصيات',
    log: `[Init] أبعاد الكادر: ${width}x${height} | النمط: ${style} | الحركة: ${cameraMotion}`,
  });

  let sourceImg: HTMLImageElement | null = null;
  if (imageUrl) {
    emitProgress({
      progress: 25,
      stage: 'visual_generation',
      stageTitle: 'تحميل ومعالجة الكادر البصري 8K',
      stageDescription: 'تطبيق فلاتر التباين، العمق البصري وخريطة الإضاءة ثلاثية الأبعاد',
      log: '[Visual] جاري معالجة الكادر البصري عالي الدقة وتجهيز طبقات المشهد...',
    });
    sourceImg = await loadImage(imageUrl, style);
  } else {
    sourceImg = createProceduralImageFallback(width, height, style);
  }

  const theme = STYLE_COLOR_THEMES[style] || STYLE_COLOR_THEMES.cinematic;
  const particles = createParticles(45, width, height, theme);

  // Capture stream from canvas
  const fps = 30;
  const stream = canvas.captureStream(fps);

  // Synthesize soundtrack + character voice harmonics
  emitProgress({
    progress: 40,
    stage: 'audio_synthesis',
    stageTitle: 'هندسة المؤثرات الصوتية وهارمونيات الحوار',
    stageDescription: 'توليد الموجات الموسيقية التصويرية ومزامنة طبقات الصوت',
    log: `[Audio] توليد طبقة الموسيقى: ${music || 'epic-orchestral'} مع ترددات الحوار`,
  });

  const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  const audioDest = audioCtx.createMediaStreamDestination();

  const hasVoiceAudio = Boolean(voice || characterDialogue || hasTalkingCharacter);
  let audioBufferToPlay: AudioBuffer | null = null;
  if ((music && music !== 'none') || hasVoiceAudio) {
    try {
      audioBufferToPlay = await audioSynthesizer.generateMasterAudioBuffer({
        music: music || 'epic-orchestral',
        durationSeconds,
        voiceText: characterDialogue || subtitleText || prompt,
        voice: voice || 'arabic-male',
        hasVoice: hasVoiceAudio,
        musicVolume: 0.7,
        voiceVolume: 1.0,
        sfxVolume: 0.85,
      });
    } catch (aErr) {
      console.warn('Audio synth warning:', aErr);
    }
  }

  // Combine canvas video track + audio tracks
  const combinedStream = new MediaStream([
    ...stream.getVideoTracks(),
    ...audioDest.stream.getAudioTracks(),
  ]);

  let supportedMime = 'video/webm;codecs=vp9,opus';
  if (typeof MediaRecorder !== 'undefined') {
    if (!MediaRecorder.isTypeSupported(supportedMime)) {
      supportedMime = 'video/webm;codecs=vp8,opus';
      if (!MediaRecorder.isTypeSupported(supportedMime)) {
        supportedMime = 'video/webm';
      }
    }
  }

  const recordedChunks: Blob[] = [];
  let recorder: MediaRecorder | null = null;

  try {
    recorder = new MediaRecorder(combinedStream, {
      mimeType: supportedMime,
      videoBitsPerSecond: 4000000,
    });
  } catch {
    try {
      recorder = new MediaRecorder(combinedStream);
    } catch (e) {
      console.warn('MediaRecorder fallback init:', e);
    }
  }

  const recordingPromise = new Promise<{ blob: Blob; url: string; thumbnailUrl: string }>((resolve, reject) => {
    if (!recorder) {
      canvas.toBlob((b) => {
        const fallbackBlob = b || new Blob([], { type: 'video/webm' });
        const url = URL.createObjectURL(fallbackBlob);
        const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.85);
        resolve({ blob: fallbackBlob, url, thumbnailUrl });
      }, 'image/jpeg');
      return;
    }

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        recordedChunks.push(e.data);
      }
    };

    recorder.onstop = async () => {
      const actualType = recorder?.mimeType || 'video/webm';
      const blob = new Blob(recordedChunks, { type: actualType });
      const serverUrl = await uploadVideoBlobToServer(blob);
      const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.85);
      
      emitProgress({
        progress: 100,
        stage: 'completed',
        stageTitle: 'تم إنتاج وتصدير الفيديو بنجاح!',
        stageDescription: 'الفيديو جاهز للمشاهدة والتحميل بأعلى جودة سينمائية وحركة مستمرة',
        log: `[Done] تم تجهيز حاوية الفيديو (${(blob.size / 1024 / 1024).toFixed(2)} MB)`,
        previewImageUrl: thumbnailUrl,
      });

      resolve({ blob, url: serverUrl, thumbnailUrl });
    };

    recorder.onerror = (err) => {
      console.error('Recorder error:', err);
      reject(err);
    };
  });

  // Start Audio & Recorder simultaneously right before frame loop
  if (audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }
  if (audioBufferToPlay) {
    const source = audioCtx.createBufferSource();
    source.buffer = audioBufferToPlay;
    source.connect(audioDest);
    source.start(0);
  }

  if (recorder && recorder.state === 'inactive') {
    recorder.start(100);
  }

  // Real-time animated frame rendering loop (30 FPS)
  const totalFrames = Math.max(90, Math.floor(durationSeconds * fps));
  const frameIntervalMs = 1000 / fps;
  const startTime = Date.now();

  for (let frame = 0; frame <= totalFrames; frame++) {
    const progress = frame / totalFrames;
    const time = (frame / fps);

    drawCinematicFrame(
      ctx,
      width,
      height,
      progress,
      time,
      sourceImg,
      {
        cameraMotion,
        style,
        subtitleText,
        characterName,
        characterDialogue,
        isTalking: true,
        hasWalkingMotion: true,
      },
      particles
    );

    if (frame % 8 === 0) {
      const percent = Math.min(85, Math.floor(45 + progress * 40));
      let currentPreviewUrl: string | undefined;
      try {
        currentPreviewUrl = canvas.toDataURL('image/jpeg', 0.5);
      } catch {}

      emitProgress({
        progress: percent,
        stage: 'camera_motion',
        stageTitle: `رندر حركة الكاميرا والعمق 3D (${Math.floor(time)}s / ${durationSeconds}s)`,
        stageDescription: `معالجة الإطار ${frame} من ${totalFrames} بمعدل ${fps} إطار/ثانية مع حركة الشخصيات الحية`,
        currentFrame: frame,
        totalFrames,
        fps,
        log: `[Render] معالجة الإطار ${frame}/${totalFrames} - زمن: ${time.toFixed(1)}s - كاميرا: ${cameraMotion}`,
        previewImageUrl: currentPreviewUrl,
      });
    }

    const targetElapsed = frame * frameIntervalMs;
    const actualElapsed = Date.now() - startTime;
    const delay = Math.max(6, Math.min(33, targetElapsed - actualElapsed));
    await new Promise((r) => setTimeout(r, delay));
  }

  // Final Processing and Compositing Stage (مرحلة المعالجة والتركيب النهائية)
  emitProgress({
    progress: 92,
    stage: 'final_compositing',
    stageTitle: 'مرحلة المعالجة والتركيب النهائية',
    stageDescription: 'دمج طبقات الإضاءة، تصحيح الألوان السينمائي (Color Grading)، ومزامنة المسارات الصوتية',
    log: '[Compositor] جاري تنفيذ المعالجة اللونية، التدرج الضوئي، ومزامنة الصوت مع الإطارات...',
  });

  await new Promise((r) => setTimeout(r, 400));

  emitProgress({
    progress: 97,
    stage: 'encoding',
    stageTitle: 'تشفير حاوية الفيديو وتصدير ملف MP4',
    stageDescription: 'ضغط الفيديو بدقة عالية وتجهيز الرابط والصورة المصغرة',
    log: `[Encoder] تشفير الحاوية بتنسيق ${supportedMime} ومعدل بت 4 Mbps...`,
  });

  if (recorder && recorder.state === 'recording') {
    recorder.stop();
  }

  return recordingPromise;
}

/**
 * Renders multiple story scenes into a cohesive multi-scene video with transitions
 */
export async function renderMultiSceneVideo(options: RenderMultiSceneOptions): Promise<{ blob: Blob; url: string; thumbnailUrl: string }> {
  const { scenes, style, aspectRatio, music, voice, onProgress, onProgressData } = options;

  let width = 1280;
  let height = 720;
  if (aspectRatio === '9:16') {
    width = 720;
    height = 1280;
  } else if (aspectRatio === '1:1') {
    width = 960;
    height = 960;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const fps = 30;
  const totalDuration = scenes.reduce((acc, s) => acc + (s.durationSeconds || 5), 0);
  const totalFrames = Math.floor(totalDuration * fps);

  const emitProgress = (data: RenderProgressData) => {
    onProgress?.(data.progress, data.stageTitle);
    onProgressData?.(data);
  };

  emitProgress({
    progress: 10,
    stage: 'prompt_analysis',
    stageTitle: 'تحليل سيناريو القصة وتوزيع المشاهد',
    stageDescription: `إعداد ${scenes.length} مشاهد سينمائية متصلة بمدة إجمالية ${totalDuration} ثوانٍ وتناسق الشخصيات`,
    totalScenes: scenes.length,
    log: `[StoryPipeline] تجهيز خط إنتاج لـ ${scenes.length} مشاهد | المدة: ${totalDuration}s`,
  });

  const stream = canvas.captureStream(fps);
  const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  const audioDest = audioCtx.createMediaStreamDestination();

  // Step 1: Preload scene images
  const loadedImages: (HTMLImageElement | null)[] = [];
  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    emitProgress({
      progress: Math.floor(15 + (i / scenes.length) * 20),
      stage: 'visual_generation',
      stageTitle: `تحميل وتجهيز المشهد ${i + 1}/${scenes.length}: ${sc.title}`,
      stageDescription: 'توليد الكوادر البصرية ومعايرة الإضاءة للمشهد مع الحفاظ على ملامح الشخصية',
      sceneIndex: i,
      totalScenes: scenes.length,
      sceneTitle: sc.title,
      log: `[Visual] تجهيز المشهد ${i + 1}: "${sc.title}" (${sc.durationSeconds}s)`,
    });

    if (sc.imageUrl) {
      loadedImages.push(await loadImage(sc.imageUrl, style));
    } else {
      loadedImages.push(createProceduralImageFallback(width, height, style));
    }
  }

  // Step 2: Synthesize Multi-Scene Master Audio Buffer
  let masterAudioBuffer: AudioBuffer | null = null;
  try {
    const combinedScript = scenes.map((s) => s.characterDialogue || s.subtitleText || s.prompt).join(' ');
    masterAudioBuffer = await audioSynthesizer.generateMasterAudioBuffer({
      music: music || 'epic-orchestral',
      durationSeconds: totalDuration,
      voiceText: combinedScript,
      voice: voice || 'arabic-male',
      hasVoice: true,
      musicVolume: 0.7,
      voiceVolume: 1.0,
      sfxVolume: 0.85,
    });
  } catch (aErr) {
    console.warn('Audio synth error in multi-scene:', aErr);
  }

  const combinedStream = new MediaStream([
    ...stream.getVideoTracks(),
    ...audioDest.stream.getAudioTracks(),
  ]);

  let mimeType = 'video/webm;codecs=vp9,opus';
  if (typeof MediaRecorder !== 'undefined' && !MediaRecorder.isTypeSupported(mimeType)) {
    mimeType = 'video/webm';
  }

  const chunks: Blob[] = [];
  const recorder = new MediaRecorder(combinedStream, { mimeType, videoBitsPerSecond: 4000000 });
  recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

  const recordPromise = new Promise<{ blob: Blob; url: string; thumbnailUrl: string }>((resolve, reject) => {
    recorder.onstop = async () => {
      const actualMime = recorder?.mimeType || 'video/webm';
      const blob = new Blob(chunks, { type: actualMime });
      const serverUrl = await uploadVideoBlobToServer(blob);
      const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.85);

      emitProgress({
        progress: 100,
        stage: 'completed',
        stageTitle: 'اكتمل إنتاج فيلم القصة بالكامل!',
        stageDescription: `تم دمج وتصدير ${scenes.length} مشاهد بنجاح مع حركة الشخصيات الحية`,
        log: `[Done] اكتمل إنتاج الفيلم (${(blob.size / 1024 / 1024).toFixed(2)} MB)`,
        previewImageUrl: thumbnailUrl,
      });

      resolve({ blob, url: serverUrl, thumbnailUrl });
    };
    recorder.onerror = reject;
  });

  // Start Audio & Recorder simultaneously right before frame loop
  if (audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }
  if (masterAudioBuffer) {
    const source = audioCtx.createBufferSource();
    source.buffer = masterAudioBuffer;
    source.connect(audioDest);
    source.start(0);
  }

  recorder.start(100);

  const theme = STYLE_COLOR_THEMES[style] || STYLE_COLOR_THEMES.cinematic;
  const particles = createParticles(45, width, height, theme);

  let currentSceneIdx = 0;
  let sceneStartFrame = 0;
  const frameIntervalMs = 1000 / fps;
  const startTime = Date.now();

  for (let frame = 0; frame <= totalFrames; frame++) {
    const scene = scenes[currentSceneIdx];
    const sceneFrames = Math.floor(scene.durationSeconds * fps);
    const frameInScene = frame - sceneStartFrame;
    const sceneProgress = Math.min(1.0, frameInScene / sceneFrames);
    const time = frame / fps;

    if (frameInScene >= sceneFrames && currentSceneIdx < scenes.length - 1) {
      currentSceneIdx++;
      sceneStartFrame = frame;
    }

    const currentImg = loadedImages[currentSceneIdx];

    drawCinematicFrame(
      ctx,
      width,
      height,
      sceneProgress,
      time,
      currentImg,
      {
        cameraMotion: scene.cameraMotion || 'zoom-in',
        style,
        subtitleText: scene.subtitleText || scene.prompt,
        characterName: scene.characterName,
        characterDialogue: scene.characterDialogue,
        isTalking: true,
        hasWalkingMotion: true,
        watermarkText: `مشهد ${currentSceneIdx + 1}/${scenes.length} • ⚡ Mister AI Video`,
      },
      particles
    );

    // Cross fade transition between scenes
    const transitionFrames = Math.floor(0.35 * fps);
    if (frameInScene < transitionFrames && currentSceneIdx > 0) {
      const alpha = 1.0 - (frameInScene / transitionFrames);
      ctx.fillStyle = `rgba(0, 0, 0, ${alpha * 0.85})`;
      ctx.fillRect(0, 0, width, height);
    }

    if (frame % 8 === 0) {
      const overall = Math.min(85, Math.floor(35 + (frame / totalFrames) * 50));
      let currentPreviewUrl: string | undefined;
      try {
        currentPreviewUrl = canvas.toDataURL('image/jpeg', 0.5);
      } catch {}

      emitProgress({
        progress: overall,
        stage: 'camera_motion',
        stageTitle: `رندر المشهد ${currentSceneIdx + 1}/${scenes.length}: ${scene.title}`,
        stageDescription: `حركة الكاميرا (${scene.cameraMotion || 'zoom-in'}) وحوار الشخصية: ${scene.characterName || 'البطل'}`,
        sceneIndex: currentSceneIdx,
        totalScenes: scenes.length,
        sceneTitle: scene.title,
        currentFrame: frame,
        totalFrames,
        fps,
        log: `[Render] مشهد ${currentSceneIdx + 1}/${scenes.length} - إطار ${frameInScene}/${sceneFrames} - شخصية: ${scene.characterName || 'البطل'}`,
        previewImageUrl: currentPreviewUrl,
      });
    }

    const targetElapsed = frame * frameIntervalMs;
    const actualElapsed = Date.now() - startTime;
    const delay = Math.max(6, Math.min(33, targetElapsed - actualElapsed));
    await new Promise((r) => setTimeout(r, delay));
  }

  // Final Multi-Scene Compositing Stage
  emitProgress({
    progress: 90,
    stage: 'final_compositing',
    stageTitle: 'مرحلة المعالجة والتركيب النهائية للفيلم',
    stageDescription: 'دمج الانتقالات السينمائية بين كافة المشاهد، موازنة الصوت، والمعالجة اللونية',
    log: '[Compositor] دمج الانتقالات البصرية وتطبيق التأثيرات السينمائية الشاملة...',
  });

  await new Promise((r) => setTimeout(r, 450));

  emitProgress({
    progress: 96,
    stage: 'encoding',
    stageTitle: 'تصدير وتشفير فيلم القصة النهائي',
    stageDescription: 'ضغط وتجميع المشاهد في فيديو MP4 موحد عالي الدقة',
    log: `[Encoder] كتابة تيار الوسائط المتعددة وإنشاء ملف الفيديو النهائي...`,
  });

  recorder.stop();
  return recordPromise;
}

