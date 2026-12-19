import React, { useRef, useState, useEffect, useCallback } from 'react';
import { MultiBoxAssignment, DragItemPayload } from '../../types/multibox';
import { formatTimestamp } from '../../utils/time';
import { VRCanvas } from '../VRPlayer/VRCanvas';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  X,
  Repeat,
  Film,
  Plus,
  Layers,
  Sparkles,
  RotateCw,
} from 'lucide-react';
import { useVideoRotation } from '../../hooks/useVideoRotation';

interface MultiBoxVideoSlotProps {
  slotIndex: number;
  assignment: MultiBoxAssignment | null;
  onAssign: (slotIndex: number, payload: DragItemPayload) => void;
  onRemove: (slotIndex: number) => void;
  initialVolume?: number;
  className?: string;
  forceHideControls?: boolean;
  isFullscreen?: boolean;
}

export const MultiBoxVideoSlot: React.FC<MultiBoxVideoSlotProps> = ({
  slotIndex,
  assignment,
  onAssign,
  onRemove,
  initialVolume = 1,
  className = '',
  forceHideControls = false,
  isFullscreen = false,
}) => {
  const slotRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const getSlotVideoElement = useCallback(() => videoRef.current, []);
  const {
    rotation,
    rotateClockwise,
    refreshRotationScale,
    rotationWrapperStyle,
  } = useVideoRotation(slotRef, isFullscreen, {
    getVideoElement: getSlotVideoElement,
  });
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(initialVolume);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [showControls, setShowControls] = useState<boolean>(false);

  const isScene = assignment?.type === 'scene' && !!assignment.scene;
  const scene = assignment?.scene;
  const video = assignment?.video;
  const accentColor = video?.color || scene?.color || '#06b6d4';

  const startTime = isScene && scene ? scene.startTime : 0;
  const endTime = isScene && scene ? scene.endTime : duration || 0;
  const slotEffectiveDuration = Math.max(0.1, endTime - startTime);

  // Sync initial volume if updated
  useEffect(() => {
    if (initialVolume !== undefined) {
      setVolume(initialVolume);
      if (videoRef.current) {
        videoRef.current.volume = initialVolume;
      }
    }
  }, [initialVolume]);

  // Initialize and seek when assignment changes
  useEffect(() => {
    if (!assignment || !videoRef.current) return;
    const v = videoRef.current;

    v.currentTime = startTime;
    v.volume = volume;
    v.muted = isMuted;

    const playPromise = v.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => {
          // Autoplay policy fallback: mute and play
          v.muted = true;
          setIsMuted(true);
          v.play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        });
    }
  }, [assignment?.assignedAt, startTime]);

  // Handle loop logic & time updates
  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;

    setCurrentTime(v.currentTime);

    if (isScene && scene) {
      // Loop strictly inside scene boundaries
      if (v.currentTime >= scene.endTime || v.currentTime < scene.startTime - 0.2) {
        v.currentTime = scene.startTime;
        v.play().catch(() => {});
      }
    } else {
      // Whole video loop
      if (v.ended) {
        v.currentTime = 0;
        v.play().catch(() => {});
      }
    }
  };

  const handleLoadedMetadata = () => {
    const v = videoRef.current;
    if (!v) return;
    setDuration(v.duration || 0);
    v.currentTime = startTime;
    refreshRotationScale();
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      if (val === 0) {
        videoRef.current.muted = true;
        setIsMuted(true);
      } else {
        videoRef.current.muted = false;
        setIsMuted(false);
      }
    } else {
      if (val > 0) {
        setIsMuted(false);
      }
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      const nextMuted = !isMuted;
      videoRef.current.muted = nextMuted;
      setIsMuted(nextMuted);
    }
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fraction = parseFloat(e.target.value);
    const targetTime = startTime + fraction * slotEffectiveDuration;
    if (videoRef.current) {
      videoRef.current.currentTime = targetTime;
      setCurrentTime(targetTime);
    }
  };

  // Drag and Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    try {
      const dataStr = e.dataTransfer.getData('application/json');
      if (dataStr) {
        const payload = JSON.parse(dataStr) as DragItemPayload;
        if (payload && payload.videoId) {
          onAssign(slotIndex, payload);
        }
      }
    } catch (err) {
      console.error('Failed to parse dropped item', err);
    }
  };

  const progressFraction =
    slotEffectiveDuration > 0
      ? Math.max(0, Math.min(1, (currentTime - startTime) / slotEffectiveDuration))
      : 0;

  return (
    <div
      ref={slotRef}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
      className={`relative w-full h-full rounded-xl overflow-hidden flex flex-col items-center justify-center border ${
        isFullscreen ? '' : 'transition-[border-color,box-shadow]'
      } ${
        isDragOver
          ? 'border-blue-500 bg-blue-500/10'
          : assignment
          ? 'border-[#24242a] bg-black'
          : 'border-dashed border-[#2a2a31] bg-[#0e0e11] hover:border-[#3c3c46] hover:bg-[#141417]'
      } ${className}`}
    >
      {assignment && video ? (
        <>
          {/* Single GPU-composited rotation wrapper so <video> and VR canvas
              keep fixed layout dimensions across all rotation angles */}
          <div style={rotationWrapperStyle} className="absolute inset-0 w-full h-full z-0">
            {/* Active Box Video Player */}
            <video
              ref={videoRef}
              src={video.src}
              playsInline
              controls={false}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onClick={togglePlay}
              className={`absolute inset-0 w-full h-full object-contain bg-black cursor-pointer transition-opacity ${
                video.vrSettings?.enabled ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            />

            {/* Spherical VR Canvas in MultiBox Slot */}
            {video.vrSettings?.enabled && (
              <div className="absolute inset-0 z-10">
                <VRCanvas
                  videoElement={videoRef.current}
                  vrSettings={video.vrSettings}
                  initialYaw={assignment?.scene?.vrView?.yaw}
                  initialPitch={assignment?.scene?.vrView?.pitch}
                  initialFov={assignment?.scene?.vrView?.fov}
                />
              </div>
            )}
          </div>

          {/* Top Bar (Overlay) */}
          <div
            className={`absolute top-0 inset-x-0 p-3 bg-gradient-to-b from-black/80 via-black/35 to-transparent flex items-center justify-between transition-opacity duration-300 z-20 ${
              !forceHideControls && (showControls || !isPlaying)
                ? 'opacity-100 pointer-events-auto'
                : 'opacity-0 pointer-events-none'
            }`}
          >
            {/* Source & Scene Tag */}
            <div className="flex items-center gap-2 max-w-[80%]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: accentColor }}
              />
              <div className="flex flex-col truncate">
                <span className="text-xs font-semibold text-zinc-100 truncate flex items-center gap-1.5">
                  <span>{isScene && scene ? scene.name : video.name}</span>
                  {video.vrSettings?.enabled && (
                    <span className="px-1.5 py-0.2 rounded text-[8px] font-mono font-semibold uppercase bg-[#121216]/95 text-blue-300 border border-blue-500/40">
                      VR {video.vrSettings.projection}°
                    </span>
                  )}
                </span>
                <span className="text-[10px] font-mono text-zinc-300 truncate flex items-center gap-1.5">
                  <span className="text-zinc-400">{video.name}</span>
                  {isScene && scene ? (
                    <span
                      className="px-1.5 py-0.2 rounded text-[9px] font-semibold border"
                      style={{
                        backgroundColor: 'rgba(12, 12, 14, 0.85)',
                        color: accentColor,
                        borderColor: `${accentColor}55`,
                      }}
                    >
                      LOOP [{formatTimestamp(scene.startTime)} - {formatTimestamp(scene.endTime)}]
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-[#121216]/85 text-blue-300 border border-blue-500/40">
                      WHOLE VIDEO
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Remove from Slot "X" Button */}
            <button
              onClick={() => onRemove(slotIndex)}
              className="p-1.5 rounded-md bg-[#121216]/85 hover:bg-red-500/20 text-zinc-300 hover:text-red-300 border border-[#2e2e36] hover:border-red-500/40 transition-colors shrink-0"
              title={`Remove content from Box ${slotIndex + 1}`}
            >
              <X className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
          </div>

          {/* Large Center Play/Pause Indicator (when paused) */}
          {!isPlaying && !forceHideControls && (
            <button
              onClick={togglePlay}
              className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-[#141418]/92 border border-white/15 hover:bg-[#1e1e24] text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform z-20"
              title="Play Box"
            >
              <Play className="w-6 h-6 fill-white ml-0.5" />
            </button>
          )}

          {/* Bottom Controls Bar (Overlay) */}
          <div
            className={`absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex flex-col gap-1.5 transition-opacity duration-300 z-20 ${
              !forceHideControls && (showControls || !isPlaying || isFullscreen)
                ? 'opacity-100 pointer-events-auto'
                : 'opacity-0 pointer-events-none'
            }`}
          >
            {/* Scrubber Track with Visual Progress Fill */}
            <div className="relative w-full flex items-center group/track h-4 cursor-pointer">
              <div className="absolute inset-x-0 h-1.5 rounded-full bg-white/20 group-hover/track:bg-white/25 transition-colors overflow-hidden">
                <div
                  className="absolute left-0 top-0 bottom-0 bg-blue-500 rounded-full"
                  style={{
                    width: `${Math.max(0, Math.min(100, (isNaN(progressFraction) ? 0 : progressFraction) * 100))}%`,
                  }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.001}
                value={isNaN(progressFraction) ? 0 : progressFraction}
                onChange={handleScrub}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                title={`Progress: ${formatTimestamp(Math.max(0, currentTime - startTime), false)} / ${formatTimestamp(slotEffectiveDuration, false)}`}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-white shadow-sm pointer-events-none scale-0 group-hover/track:scale-100 transition-transform z-10"
                style={{
                  left: `${Math.max(0, Math.min(100, (isNaN(progressFraction) ? 0 : progressFraction) * 100))}%`,
                }}
              />
            </div>

            {/* Bottom Actions Row */}
            <div className="flex items-center justify-between text-xs text-zinc-100">
              <div className="flex items-center gap-2">
                <button
                  onClick={togglePlay}
                  className="p-1 rounded-md hover:bg-white/10 text-zinc-200 hover:text-white transition-colors"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                </button>

                <div className="flex items-center gap-1 group/vol">
                  <button
                    onClick={toggleMute}
                    className="p-1 rounded-md hover:bg-white/10 text-zinc-200 hover:text-white transition-colors"
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-4 h-4 text-red-400 stroke-[1.75]" />
                    ) : (
                      <Volume2 className="w-4 h-4 stroke-[1.75]" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-14 h-1 bg-[#2c2c34] rounded-lg cursor-pointer appearance-none outline-none"
                    title={`Volume: ${Math.round(volume * 100)}%${isMuted ? ' (Muted)' : ''}`}
                  />
                </div>

                <span className="font-mono text-[10px] text-zinc-300">
                  {formatTimestamp(Math.max(0, currentTime - startTime), false)} /{' '}
                  {formatTimestamp(slotEffectiveDuration, false)}
                </span>
              </div>

              {/* Right-side actions: Fullscreen Rotate + Loop badge */}
              <div className="flex items-center gap-1.5 shrink-0">
                {isFullscreen && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      rotateClockwise();
                    }}
                    className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md border transition-colors cursor-pointer ${
                      rotation !== 0
                        ? 'bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border-blue-500/45'
                        : 'bg-[#121216]/85 hover:bg-[#1e1e24] text-zinc-200 hover:text-white border-[#2e2e36]'
                    }`}
                    title={`Rotate Video 90° clockwise (${rotation}° → ${(rotation + 90) % 360}°)`}
                    aria-label={`Rotate video clockwise. Current rotation: ${rotation} degrees`}
                  >
                    <RotateCw className={`w-3 h-3 stroke-[1.75] ${rotation !== 0 ? 'text-blue-400' : 'text-zinc-300'}`} />
                    {rotation !== 0 && (
                      <span className="font-mono text-[10px] font-semibold leading-none">{rotation}°</span>
                    )}
                  </button>
                )}

                <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-300 font-medium bg-[#121216]/85 px-2 py-0.5 rounded-md border border-[#2e2e36]">
                  <Repeat className="w-3 h-3 text-blue-400 stroke-[1.75]" />
                  <span>{isScene ? 'LOOPING' : 'WHOLE'}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Empty Slot Drop Target State */
        <div className="flex flex-col items-center justify-center p-6 text-center select-none cursor-pointer group">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors border ${
              isDragOver
                ? 'bg-blue-600 text-white border-blue-400'
                : 'bg-[#18181c] text-zinc-400 group-hover:bg-[#1f1f25] group-hover:text-blue-400 border-[#2a2a31] group-hover:border-blue-500/45'
            }`}
          >
            {isDragOver ? <Sparkles className="w-5 h-5 stroke-[1.75]" /> : <Plus className="w-5 h-5 stroke-[1.75]" />}
          </div>

          <span className="font-mono text-xs font-semibold tracking-wider uppercase text-zinc-400 mb-1">
            Box {slotIndex + 1}
          </span>
          <p className="text-xs font-medium text-zinc-200 group-hover:text-zinc-100 transition-colors">
            {isDragOver ? 'Drop to Load!' : 'Drop Scene or Whole Video Here'}
          </p>
          <p className="text-[11px] text-zinc-500 mt-1 max-w-[200px]">
            Drag any scene or whole video from the MultiBox Scene Bank on the right.
          </p>
        </div>
      )}
    </div>
  );
};
