import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { VideoItem, Scene } from '../types/scene';

interface ConfirmModalProps {
  isOpen: boolean;
  video: VideoItem | null;
  scenesCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  video,
  scenesCount,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen || !video) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-md bg-[#141417] border border-[#2a2a31] rounded-xl p-6 shadow-2xl flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-[#1c1c21] transition-colors"
        >
          <X className="w-4 h-4 stroke-[1.75]" />
        </button>

        {/* Header Icon & Title */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-400 shrink-0">
            <Trash2 className="w-5 h-5 stroke-[1.75]" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-zinc-100 tracking-tight">
              Remove Video from Deck?
            </h3>
            <p className="text-xs text-zinc-500">
              This action will delete the video and its scene assignments
            </p>
          </div>
        </div>

        {/* Video Details Card */}
        <div className="p-3 rounded-lg bg-[#0e0e11] border border-[#24242a] flex items-center gap-3">
          <div className="w-16 h-10 rounded-md overflow-hidden bg-black border border-[#2a2a31] shrink-0">
            {video.thumbnail ? (
              <img src={video.thumbnail} alt={video.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-600 font-mono text-[10px]">
                VIDEO
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <span className="font-medium text-zinc-100 text-sm block truncate" title={video.name}>
              {video.name}
            </span>
            <span className="text-xs text-red-400 font-medium">
              {scenesCount > 0
                ? `${scenesCount} scene marker(s) & hotkey(s) will be removed`
                : 'No scenes attached to this video'}
            </span>
          </div>
        </div>

        <p className="text-xs text-zinc-400 leading-relaxed">
          Are you sure you want to remove <strong className="text-zinc-100">"{video.name}"</strong>? If other videos are loaded, LoopDeck will automatically switch to the next available video.
        </p>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#24242a]">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg bg-[#1c1c21] hover:bg-[#26262d] text-zinc-300 hover:text-zinc-100 border border-[#2a2a31] text-xs font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold border border-red-500/50 transition-colors flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>Remove Video</span>
          </button>
        </div>
      </div>
    </div>
  );
};
