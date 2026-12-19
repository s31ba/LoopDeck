import React, { useRef } from 'react';
import { formatTimestamp } from '../utils/time';
import { getVolumeColor, getVolumeTrackStyle } from '../utils/volumeColor';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  SkipBack,
  SkipForward,
  FastForward,
  Square,
  Repeat,
} from 'lucide-react';

interface PlaybackControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  isSceneLooping: boolean;
  repeatWholeVideo?: boolean;
  onToggleRepeatWholeVideo?: () => void;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onPlaybackRateChange: (rate: number) => void;
  onStepFrame: (direction: number) => void;
  onPrevScene: () => void;
  onNextScene: () => void;
  onStopSceneLoop: () => void;
  onToggleFullscreen: () => void;
}

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  playbackRate,
  isSceneLooping,
  repeatWholeVideo = false,
  onToggleRepeatWholeVideo,
  onTogglePlay,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onPlaybackRateChange,
  onStepFrame,
  onPrevScene,
  onNextScene,
  onStopSceneLoop,
  onToggleFullscreen,
}) => {
  const seekbarRef = useRef<HTMLInputElement>(null);
  const speedOptions = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

  const seekProgress = duration > 0 ? Math.max(0, Math.min(100, (currentTime / duration) * 100)) : 0;

  return (
    <div className="w-full bg-[#141417] border border-[#24242a] rounded-xl px-4 py-3 flex flex-col gap-3 select-none">
      {/* Seek Bar */}
      <div className="relative flex items-center group">
        <input
          ref={seekbarRef}
          type="range"
          min="0"
          max={duration || 100}
          step="0.01"
          value={currentTime}
          onChange={(e) => onSeek(parseFloat(e.target.value))}
          style={{
            background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${seekProgress}%, #27272d ${seekProgress}%, #27272d 100%)`,
          }}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer transition-colors focus:outline-none"
        />
      </div>

      {/* Control Buttons Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 text-zinc-300">
        {/* Left Controls: Play/Pause, Step Frames, Prev/Next Scene */}
        <div className="flex items-center gap-1.5">
          {/* Main Play / Pause Button */}
          <button
            onClick={onTogglePlay}
            className={`px-3.5 py-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border ${
              isPlaying
                ? 'bg-[#26262d] hover:bg-[#303039] text-zinc-100 border-[#383842]'
                : 'bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white border-blue-500/60'
            }`}
            title="Play / Pause (Space)"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span className="text-xs">Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                <span className="text-xs">Play</span>
              </>
            )}
          </button>

          {/* Frame Step Back */}
          <button
            onClick={() => onStepFrame(-1)}
            className="p-2 rounded-lg bg-[#1c1c21] hover:bg-[#26262d] text-zinc-300 hover:text-white border border-[#2a2a31] transition-colors cursor-pointer"
            title="Step Back 1 Frame (-0.033s)"
          >
            <ChevronLeft className="w-4 h-4 stroke-[1.75]" />
          </button>

          {/* Frame Step Forward */}
          <button
            onClick={() => onStepFrame(1)}
            className="p-2 rounded-lg bg-[#1c1c21] hover:bg-[#26262d] text-zinc-300 hover:text-white border border-[#2a2a31] transition-colors cursor-pointer"
            title="Step Forward 1 Frame (+0.033s)"
          >
            <ChevronRight className="w-4 h-4 stroke-[1.75]" />
          </button>

          <div className="h-5 w-px bg-[#26262d] mx-1" />

          {/* Prev Scene */}
          <button
            onClick={onPrevScene}
            className="p-2 rounded-lg bg-[#1c1c21] hover:bg-[#26262d] text-zinc-300 hover:text-white border border-[#2a2a31] transition-colors cursor-pointer"
            title="Jump to Previous Scene"
          >
            <SkipBack className="w-4 h-4 stroke-[1.75]" />
          </button>

          {/* Next Scene */}
          <button
            onClick={onNextScene}
            className="p-2 rounded-lg bg-[#1c1c21] hover:bg-[#26262d] text-zinc-300 hover:text-white border border-[#2a2a31] transition-colors cursor-pointer"
            title="Jump to Next Scene"
          >
            <SkipForward className="w-4 h-4 stroke-[1.75]" />
          </button>

          {/* Stop Scene Loop */}
          {isSceneLooping && (
            <button
              onClick={onStopSceneLoop}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 hover:text-red-200 border border-red-500/40 text-xs font-medium transition-colors cursor-pointer"
              title="Stop Scene Loop and return to normal playback (Esc)"
            >
              <Square className="w-3 h-3 fill-red-400 text-red-400" />
              <span>Stop Loop (Esc)</span>
            </button>
          )}

          {/* Time Display */}
          <div className="font-mono text-xs sm:text-[13px] text-zinc-400 ml-1.5 px-3 py-1.5 rounded-lg bg-[#0e0e11] border border-[#24242a] flex items-center gap-1.5">
            <span className="text-zinc-100 font-medium">{formatTimestamp(currentTime)}</span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-500">{formatTimestamp(duration)}</span>
          </div>
        </div>

        {/* Right Controls: Playback Rate, Volume, Fullscreen */}
        <div className="flex items-center gap-2">
          {/* Playback Speed Selector */}
          <div className="flex items-center gap-1.5 bg-[#1c1c21] border border-[#2a2a31] rounded-lg px-2.5 py-1">
            <FastForward className="w-3.5 h-3.5 text-zinc-400 stroke-[1.75]" />
            <select
              value={playbackRate}
              onChange={(e) => onPlaybackRateChange(parseFloat(e.target.value))}
              className="bg-transparent text-xs text-zinc-100 font-mono font-medium py-0.5 pr-1 focus:outline-none cursor-pointer"
              title="Playback Speed"
            >
              {speedOptions.map((rate) => (
                <option key={rate} value={rate} className="bg-[#141417] text-zinc-100">
                  {rate}x
                </option>
              ))}
            </select>
          </div>

          {/* Repeat Entire Video Toggle Button */}
          {onToggleRepeatWholeVideo && (
            <button
              type="button"
              onClick={onToggleRepeatWholeVideo}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                repeatWholeVideo
                  ? 'bg-blue-500/15 text-blue-300 border-blue-500/45 hover:bg-blue-500/20'
                  : 'bg-[#1c1c21] hover:bg-[#26262d] text-zinc-400 hover:text-zinc-200 border-[#2a2a31]'
              }`}
              title={
                repeatWholeVideo
                  ? 'Repeat Video: ON'
                  : 'Repeat Video: OFF'
              }
            >
              <Repeat
                className={`w-3.5 h-3.5 stroke-[1.75] ${
                  repeatWholeVideo ? 'text-blue-400' : 'text-zinc-500'
                }`}
              />
              <span className="font-mono text-[11px]">
                {repeatWholeVideo ? 'Repeat ON' : 'Repeat OFF'}
              </span>
            </button>
          )}

          {/* Volume Control (0% to 200% range with smooth Green -> Yellow -> Red color transition) */}
          <div className="flex items-center gap-2 bg-[#1c1c21] border border-[#2a2a31] rounded-lg px-3 py-1.5">
            <button
              onClick={onToggleMute}
              className="text-zinc-400 hover:text-white transition-colors flex items-center justify-center cursor-pointer"
              title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-red-400 stroke-[1.75]" />
              ) : (
                <Volume2
                  className="w-4 h-4 transition-colors stroke-[1.75]"
                  style={{ color: getVolumeColor(volume) }}
                />
              )}
            </button>
            <div className="relative flex items-center">
              <input
                type="range"
                min="0"
                max="2"
                step="0.05"
                value={volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                style={getVolumeTrackStyle(volume, isMuted)}
                className="w-20 sm:w-24 h-1 rounded-full appearance-none cursor-pointer transition-colors"
                title={`Volume: ${Math.round(volume * 100)}%${isMuted ? ' (Muted)' : ''}`}
              />
              {/* 100% midpoint marker (unity gain default) */}
              <div
                className="absolute left-1/2 top-0 bottom-0 w-0.5 pointer-events-none bg-[#1c1c21] -translate-x-1/2"
                title="100% (Default Volume)"
              />
            </div>
            <span
              className="font-mono text-[11px] font-medium min-w-[40px] text-right transition-colors"
              style={{ color: isMuted ? '#71717a' : getVolumeColor(volume) }}
            >
              {isMuted ? 'Muted' : `${Math.round(volume * 100)}%`}
            </span>
          </div>

          {/* Fullscreen Button */}
          <button
            onClick={onToggleFullscreen}
            className="p-2 rounded-lg bg-[#1c1c21] hover:bg-[#26262d] text-zinc-300 hover:text-white border border-[#2a2a31] transition-colors cursor-pointer"
            title="Toggle Fullscreen"
          >
            <Maximize2 className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>
      </div>
    </div>
  );
};
