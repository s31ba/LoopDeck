import React, { useEffect } from 'react';
import { Trash2 } from 'lucide-react';

interface ConfirmRemoveScenesModalProps {
  isOpen: boolean;
  scenesCount?: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmRemoveScenesModal: React.FC<ConfirmRemoveScenesModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150 select-none"
    >
      <div
        className="relative w-full max-w-[300px] bg-[#141417] border border-[#2a2a31] rounded-xl p-5 shadow-2xl flex flex-col items-center text-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-400 shrink-0">
          <Trash2 className="w-5 h-5 stroke-[1.75]" />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-zinc-100 tracking-tight">
            Remove all scenes?
          </h3>
          <p className="text-[11px] text-zinc-500 mt-1">
            Are you sure you want to remove all scenes?
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 w-full pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2 px-3 rounded-lg bg-[#1c1c21] hover:bg-[#26262d] text-zinc-300 hover:text-zinc-100 text-xs font-medium transition-colors border border-[#2a2a31] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-2 px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold border border-red-500/50 transition-colors cursor-pointer"
          >
            Yes
          </button>
        </div>
      </div>
    </div>
  );
};
