import React, { useRef } from 'react';
import { Scene, VideoItem, ProjectData } from '../types/scene';
import {
  Download,
  Upload,
  Keyboard,
  FileJson,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Film,
  Play,
  Sliders,
  Layers,
} from 'lucide-react';

interface HotkeysSidebarProps {
  scenes: Scene[];
  videos: VideoItem[];
  activeVideoId: string | null;
  activeSceneId: string | null;
  thumbnails?: Record<string, string>;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onTriggerScene: (scene: Scene) => void;
  onExportProject: () => void;
  onImportProject: (data: ProjectData) => void;
  onResetScenes: () => void;
}

export const HotkeysSidebar: React.FC<HotkeysSidebarProps> = ({
  scenes,
  videos,
  activeVideoId,
  activeSceneId,
  thumbnails = {},
  soundEnabled,
  onToggleSound,
  onTriggerScene,
  onExportProject,
  onImportProject,
  onResetScenes,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text) as ProjectData;
        if (parsed && Array.isArray(parsed.scenes)) {
          onImportProject(parsed);
        } else {
          alert('Invalid project JSON structure.');
        }
      } catch (err) {
        alert('Could not parse project JSON file.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Block Card 1: Keyboard Hotkeys Sampler Pad */}
      <div className="bg-[#141417] border border-[#24242a] rounded-xl p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between border-b border-[#24242a] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#1c1c21] text-blue-400 border border-[#2a2a31]">
              <Keyboard className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100 tracking-wide">Performance Hotkeys</h3>
              <p className="text-[11px] text-zinc-500">Instantly calls up scene from any video</p>
            </div>
          </div>

          <button
            onClick={onToggleSound}
            className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 border transition-colors ${
              soundEnabled
                ? 'bg-blue-500/15 text-blue-300 border-blue-500/40'
                : 'bg-[#1c1c21] text-zinc-400 border-[#2a2a31] hover:text-zinc-200'
            }`}
            title="Toggle audible click sound on hotkey triggers"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" /> : <VolumeX className="w-3.5 h-3.5 stroke-[1.75]" />}
            <span className="text-[10px] font-semibold">Chime</span>
          </button>
        </div>

        {/* Group 1: Playback & Timing */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider px-0.5">
            <Play className="w-3 h-3 text-zinc-400 stroke-[1.75]" />
            <span>Playback & Timing</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between p-2 rounded-lg bg-[#0e0e11] border border-[#24242a] hover:border-[#32323b] transition-colors">
              <span className="font-mono font-semibold text-zinc-200 bg-[#1c1c21] px-2 py-0.5 rounded-md text-[11px] border border-[#2e2e36]">
                Space
              </span>
              <span className="text-zinc-400 font-medium text-[11px]">Play/Pause</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-[#0e0e11] border border-[#24242a] hover:border-[#32323b] transition-colors">
              <span className="font-mono font-semibold text-red-300 bg-red-500/10 px-2 py-0.5 rounded-md text-[11px] border border-red-500/25">
                Esc
              </span>
              <span className="text-zinc-400 font-medium text-[11px]">Stop Loop</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-[#0e0e11] border border-[#24242a] hover:border-[#32323b] transition-colors">
              <span className="font-mono font-semibold text-zinc-200 bg-[#1c1c21] px-2 py-0.5 rounded-md text-[11px] border border-[#2e2e36]">
                ← / →
              </span>
              <span className="text-zinc-400 font-medium text-[11px]">Seek ±5s</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-[#0e0e11] border border-[#24242a] hover:border-[#32323b] transition-colors">
              <span className="font-mono font-semibold text-zinc-200 bg-[#1c1c21] px-2 py-0.5 rounded-md text-[11px] border border-[#2e2e36]">
                &lt; / &gt;
              </span>
              <span className="text-zinc-400 font-medium text-[11px]">Speed ±</span>
            </div>
          </div>
        </div>

        {/* Group 2: Audio & Display */}
        <div className="flex flex-col gap-2 pt-2 border-t border-[#24242a]">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider px-0.5">
            <Sliders className="w-3 h-3 text-zinc-400 stroke-[1.75]" />
            <span>Audio & Display</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between p-2 rounded-lg bg-[#0e0e11] border border-[#24242a] hover:border-[#32323b] transition-colors">
              <span className="font-mono font-semibold text-zinc-200 bg-[#1c1c21] px-2 py-0.5 rounded-md text-[11px] border border-[#2e2e36]">
                ↑ / ↓
              </span>
              <span className="text-zinc-400 font-medium text-[11px]">Volume (0–200%)</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-[#0e0e11] border border-[#24242a] hover:border-[#32323b] transition-colors">
              <span className="font-mono font-semibold text-zinc-200 bg-[#1c1c21] px-2.5 py-0.5 rounded-md text-[11px] border border-[#2e2e36]">
                M
              </span>
              <span className="text-zinc-400 font-medium text-[11px]">Mute</span>
            </div>

            <div className="col-span-2 flex items-center justify-between p-2 rounded-lg bg-[#0e0e11] border border-[#24242a] hover:border-[#32323b] transition-colors">
              <span className="font-mono font-semibold text-zinc-200 bg-[#1c1c21] px-2.5 py-0.5 rounded-md text-[11px] border border-[#2e2e36]">
                F
              </span>
              <span className="text-zinc-400 font-medium text-[11px]">Toggle Fullscreen (MultiBox / Video)</span>
            </div>
          </div>
        </div>

        {/* Group 3: Scenes & Deck */}
        <div className="flex flex-col gap-2 pt-2 border-t border-[#24242a]">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider px-0.5">
            <Layers className="w-3 h-3 text-zinc-400 stroke-[1.75]" />
            <span>Scenes & Deck</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between p-2 rounded-lg bg-[#0e0e11] border border-[#24242a] hover:border-[#32323b] transition-colors">
              <span className="font-mono font-semibold text-red-300 bg-red-500/10 px-2.5 py-0.5 rounded-md text-[11px] border border-red-500/25">
                R
              </span>
              <span className="text-zinc-400 font-medium text-[11px]">Record Scene</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-[#0e0e11] border border-[#24242a] hover:border-[#32323b] transition-colors">
              <span className="font-mono font-semibold text-red-300 bg-red-500/10 px-2 py-0.5 rounded-md text-[11px] border border-red-500/25">
                Delete
              </span>
              <span className="text-zinc-400 font-medium text-[11px]">Delete Scene</span>
            </div>

            <div className="col-span-2 flex items-center justify-between p-2 rounded-lg bg-[#0e0e11] border border-[#24242a] hover:border-[#32323b] transition-colors">
              <span className="font-mono font-semibold text-zinc-200 bg-[#1c1c21] px-2 py-0.5 rounded-md text-[11px] border border-[#2e2e36]">
                Shift+Drag
              </span>
              <span className="text-zinc-400 font-medium text-[11px]">Add Timeline Range</span>
            </div>

            <div className="col-span-2 flex items-center justify-between p-2 rounded-lg bg-[#0e0e11] border border-[#24242a] hover:border-[#32323b] transition-colors">
              <span className="font-mono font-semibold text-zinc-200 bg-[#1c1c21] px-2 py-0.5 rounded-md text-[11px] border border-[#2e2e36]">
                0-9 / A-Z
              </span>
              <span className="text-zinc-400 font-medium text-[11px]">Trigger Mapped Scene</span>
            </div>
          </div>
        </div>
      </div>

      {/* Block Card 2: Multi-Video Project Persistence */}
      <div className="bg-[#141417] border border-[#24242a] rounded-xl p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between border-b border-[#24242a] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#1c1c21] text-emerald-400 border border-[#2a2a31]">
              <FileJson className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100 tracking-wide">Multi-Video Project</h3>
              <p className="text-[11px] text-zinc-500">Save & share performance setup</p>
            </div>
          </div>
          <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/25">
            <CheckCircle2 className="w-3 h-3 stroke-[1.75]" />
            <span>Saved</span>
          </span>
        </div>

        {/* Video & Scene Summary */}
        <div className="text-xs bg-[#0e0e11] p-3 rounded-lg border border-[#24242a] flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="font-medium">Loaded Videos:</span>
            <span className="font-semibold text-zinc-100 font-mono">
              {videos.length} {videos.length === 1 ? 'file' : 'files'}
            </span>
          </div>
          <div className="flex items-center justify-between text-zinc-400">
            <span className="font-medium">Total Scenes:</span>
            <span className="font-mono font-semibold text-zinc-100">{scenes.length}</span>
          </div>
        </div>

        {/* Export & Import Buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={onExportProject}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#1c1c21] hover:bg-[#26262d] text-zinc-200 hover:text-zinc-100 border border-[#2a2a31] hover:border-[#3c3c46] text-xs font-medium transition-colors"
            title="Download multi-video scene configuration as JSON"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400 stroke-[1.75]" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#1c1c21] hover:bg-[#26262d] text-zinc-200 hover:text-zinc-100 border border-[#2a2a31] hover:border-[#3c3c46] text-xs font-medium transition-colors"
            title="Load project scene configuration from JSON"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400 stroke-[1.75]" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* Reset Option */}
        <div className="pt-2 border-t border-[#24242a]">
          <button
            onClick={onResetScenes}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#0e0e11] hover:bg-red-500/15 text-zinc-400 hover:text-red-300 border border-[#24242a] hover:border-red-500/30 text-xs font-medium transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>Clear All Scenes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
