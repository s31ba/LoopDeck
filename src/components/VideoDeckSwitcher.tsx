import React, { useRef } from 'react';
import { VideoItem, Scene } from '../types/scene';
import { formatTimestamp } from '../utils/time';
import {
  Film,
  Plus,
  Trash2,
  Play,
  Layers,
  CheckCircle2,
  Clock,
  Sparkles,
  Link2,
} from 'lucide-react';

interface VideoDeckSwitcherProps {
  videos: VideoItem[];
  activeVideoId: string | null;
  scenes: Scene[];
  onSelectVideo: (videoId: string) => void;
  onAddVideos: (files: FileList | File[]) => void;
  onRemoveVideo: (videoId: string) => void;
  onOpenLinkVideo?: () => void;
}

export const VideoDeckSwitcher: React.FC<VideoDeckSwitcherProps> = ({
  videos,
  activeVideoId,
  scenes,
  onSelectVideo,
  onAddVideos,
  onRemoveVideo,
  onOpenLinkVideo,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeVideo = videos.find((v) => v.id === activeVideoId) || videos[0] || null;
  // Other videos to display in the thumbnail sidebar
  const otherVideos = videos.filter((v) => v.id !== activeVideoId);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddVideos(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <div className="w-full bg-[#141417] border border-[#24242a] rounded-xl p-4 flex flex-col gap-3 h-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#24242a] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-[#1c1c21] text-blue-400 border border-[#2a2a31]">
            <Film className="w-4 h-4 stroke-[1.75]" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100 tracking-wide flex items-center gap-2">
              Video Deck
              <span className="text-[10px] font-mono font-medium px-2 py-0.2 rounded-md bg-[#1c1c21] text-zinc-300 border border-[#2a2a31]">
                {videos.length} {videos.length === 1 ? 'clip' : 'clips'}
              </span>
            </h3>
            <p className="text-[11px] text-zinc-500">Click to switch main player</p>
          </div>
        </div>

        {/* Action Buttons: Add Video / Link Video */}
        <div className="flex items-center gap-1.5">
          {onOpenLinkVideo && (
            <button
              onClick={onOpenLinkVideo}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1c1c21] hover:bg-[#26262d] text-zinc-300 hover:text-zinc-100 border border-[#2a2a31] font-medium text-xs transition-colors"
              title="Add Video via URL"
            >
              <Link2 className="w-3.5 h-3.5 text-zinc-400 stroke-[1.75]" />
              <span>Link</span>
            </button>
          )}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs border border-blue-500/50 transition-colors"
            title="Add another video to the performance deck"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2]" />
            <span>Add</span>
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*,.mp4,.webm,.mov,.mkv,.avi,.m4v,.gif,image/gif"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Active Video Status Block */}
      {activeVideo && (
        <div className="p-2.5 rounded-lg bg-[#18181e] border border-blue-500/45 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-12 h-8 rounded-md overflow-hidden bg-black border border-blue-500/50 shrink-0">
              {activeVideo.thumbnail ? (
                <img src={activeVideo.thumbnail} alt={activeVideo.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-500">
                  <Film className="w-4 h-4 stroke-[1.5]" />
                </div>
              )}
              <span className="absolute bottom-0 right-0 px-1 text-[8px] font-mono bg-black/85 text-blue-300 font-semibold rounded-tl">
                MAIN
              </span>
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider block">
                Active in Main Player
              </span>
              <span className="text-xs font-medium text-zinc-100 truncate block max-w-[130px]" title={activeVideo.name}>
                {activeVideo.name}
              </span>
            </div>
          </div>

          <button
            onClick={() => onRemoveVideo(activeVideo.id)}
            className="p-1.5 rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/25 transition-colors shrink-0"
            title={`Remove "${activeVideo.name}" and its scenes from LoopDeck`}
          >
            <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
          </button>
        </div>
      )}

      {/* Other Videos Thumbnail Cards */}
      <div className="flex flex-col gap-2 overflow-y-auto max-h-[360px] pr-1">
        {otherVideos.length === 0 ? (
          <div className="text-center py-6 px-3 rounded-lg bg-[#0e0e11] border border-[#24242a] text-xs text-zinc-400 flex flex-col items-center gap-2">
            <Layers className="w-5 h-5 text-zinc-600 stroke-[1.5]" />
            <span className="text-zinc-300 font-medium">No other videos in deck</span>
            <span className="text-[11px] text-zinc-500">
              Click <strong className="text-zinc-300">Add Video</strong> above to load multiple clips and switch between them instantly.
            </span>
          </div>
        ) : (
          otherVideos.map((video) => {
            const videoScenesCount = scenes.filter((s) => s.videoId === video.id).length;

            return (
              <div
                key={video.id}
                onClick={() => onSelectVideo(video.id)}
                className="group relative p-2.5 rounded-lg bg-[#0e0e11] hover:bg-[#1a1a1f] border border-[#24242a] hover:border-[#3c3c46] transition-colors cursor-pointer flex items-center justify-between gap-3"
              >
                {/* Thumbnail & Info */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-16 h-10 rounded-md overflow-hidden bg-black border border-[#2a2a31] shrink-0 group-hover:border-blue-500/60 transition-colors">
                    {video.thumbnail ? (
                      <img src={video.thumbnail} alt={video.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-600">
                        <Film className="w-5 h-5 stroke-[1.5]" />
                      </div>
                    )}
                    {/* Play hover overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Play className="w-4 h-4 text-white fill-white" />
                    </div>
                    {video.duration > 0 && (
                      <span className="absolute bottom-0 right-0 px-1 py-0.2 text-[8px] font-mono bg-black/85 text-zinc-300 rounded-tl">
                        {formatTimestamp(video.duration, false).substring(3)}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <span
                      className="text-xs font-medium text-zinc-200 group-hover:text-zinc-100 truncate block max-w-[130px]"
                      title={video.name}
                    >
                      <span className="truncate">{video.name}</span>
                    </span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded bg-[#1c1c21] text-zinc-400 border border-[#2a2a31]">
                        {videoScenesCount} {videoScenesCount === 1 ? 'scene' : 'scenes'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions: Remove individual video */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveVideo(video.id);
                    }}
                    className="p-1.5 rounded-md opacity-45 group-hover:opacity-100 hover:bg-red-500/15 text-zinc-400 hover:text-red-400 border border-transparent hover:border-red-500/30 transition-colors"
                    title={`Remove "${video.name}" from deck`}
                  >
                    <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
