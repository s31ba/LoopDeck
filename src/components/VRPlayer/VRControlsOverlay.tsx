import React from 'react';
import { VideoVRSettings } from '../../types/scene';

interface VRControlsOverlayProps {
  vrSettings: VideoVRSettings;
  videoElement: HTMLVideoElement | null;
  onUpdateVRSettings: (newSettings: Partial<VideoVRSettings>) => void;
}

export const VRControlsOverlay: React.FC<VRControlsOverlayProps> = ({
  vrSettings,
  onUpdateVRSettings,
}) => {
  return (
    <div className="flex flex-col gap-2 pointer-events-auto">
      {/* VR Main Controls Ribbon */}
      <div className="flex flex-wrap items-center gap-2 bg-[#121216]/90 border border-[#2e2e36] p-1.5 rounded-xl text-xs text-zinc-100">
        {/* Projection: 180 (Default) vs 360 */}
        <div className="flex items-center bg-[#1c1c21] rounded-lg p-0.5 border border-[#2a2a31]">
          <button
            onClick={() => onUpdateVRSettings({ projection: '180' })}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              vrSettings.projection === '180'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
            title="180° Dome VR Projection (Default)"
          >
            180°
          </button>
          <button
            onClick={() => onUpdateVRSettings({ projection: '360' })}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              vrSettings.projection === '360'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
            title="360° Spherical VR Projection"
          >
            360°
          </button>
        </div>

        {/* Eye Mode: Mono, Left, Right */}
        <div className="flex items-center bg-[#1c1c21] rounded-lg p-0.5 border border-[#2a2a31]">
          <span className="text-[10px] font-mono text-zinc-500 px-1.5 hidden sm:inline">
            Eye:
          </span>
          <button
            onClick={() => onUpdateVRSettings({ eyeMode: 'mono' })}
            className={`px-2 py-1 rounded-md text-xs font-semibold transition-colors ${
              vrSettings.eyeMode === 'mono'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
            title="Mono: Complete video frame across both eyes"
          >
            Mono
          </button>
          <button
            onClick={() => onUpdateVRSettings({ eyeMode: 'left' })}
            className={`px-2 py-1 rounded-md text-xs font-semibold transition-colors ${
              vrSettings.eyeMode === 'left'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
            title="Left: Left half of Side-by-Side (SBS) stereo video"
          >
            Left
          </button>
          <button
            onClick={() => onUpdateVRSettings({ eyeMode: 'right' })}
            className={`px-2 py-1 rounded-md text-xs font-semibold transition-colors ${
              vrSettings.eyeMode === 'right'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
            title="Right: Right half of Side-by-Side (SBS) stereo video"
          >
            Right
          </button>
        </div>

        {/* Lens: Regular vs Fish Eye */}
        <div className="flex items-center bg-[#1c1c21] rounded-lg p-0.5 border border-[#2a2a31]">
          <button
            onClick={() => onUpdateVRSettings({ lens: 'regular' })}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              vrSettings.lens === 'regular'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
            title="Regular Lens: Standard VR projection"
          >
            Regular
          </button>
          <button
            onClick={() => onUpdateVRSettings({ lens: 'fisheye' })}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              vrSettings.lens === 'fisheye'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
            title="Fish Eye Lens: Fisheye curvature distortion"
          >
            Fish Eye
          </button>
        </div>

        {/* FOV / Zoom Slider */}
        <div className="flex items-center gap-1.5 bg-[#1c1c21] rounded-lg px-2.5 py-1 border border-[#2a2a31]">
          <span className="text-[10px] font-mono text-zinc-500">FOV:</span>
          <input
            type="range"
            min={40}
            max={115}
            step={1}
            value={vrSettings.fov || 75}
            onChange={(e) => onUpdateVRSettings({ fov: parseInt(e.target.value, 10) })}
            className="w-16 h-1 bg-[#2c2c34] rounded-lg cursor-pointer outline-none"
            title={`Field of View / Zoom: ${vrSettings.fov || 75}°`}
          />
          <span className="font-mono text-[10px] text-zinc-200 min-w-[28px] text-right">
            {vrSettings.fov || 75}°
          </span>
        </div>
      </div>
    </div>
  );
};
