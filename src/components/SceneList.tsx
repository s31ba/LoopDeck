import React, { useState } from 'react';
import { Scene, VideoItem } from '../types/scene';
import { formatTimestamp, parseTimestamp, formatDuration, normalizeKey } from '../utils/time';
import { exportSceneClip } from '../utils/sceneExporter';
import { ConfirmRemoveScenesModal } from './ConfirmRemoveScenesModal';
import {
  Trash2,
  Key,
  AlertTriangle,
  Check,
  Edit2,
  Copy,
  Layers,
  Sparkles,
  Film,
  Repeat,
  Download,
  Loader2,
} from 'lucide-react';

interface SceneListProps {
  scenes: Scene[];
  videos: VideoItem[];
  activeVideoId: string | null;
  activeSceneId: string | null;
  selectedSceneId: string | null;
  currentTime: number;
  thumbnails?: Record<string, string>;
  isRecording?: boolean;
  recordingStartTime?: number | null;
  onToggleRecord?: () => void;
  onSelectScene: (id: string) => void;
  onPlayScene: (scene: Scene) => void;
  onAddScene: () => void;
  onUpdateScene: (updated: Scene) => void;
  onDeleteScene: (id: string) => void;
  onDuplicateScene: (scene: Scene) => void;
  onSwitchVideo: (videoId: string) => void;
  onRemoveAllScenes?: () => void;
}

export const SceneList: React.FC<SceneListProps> = ({
  scenes,
  videos,
  activeVideoId,
  activeSceneId,
  selectedSceneId,
  currentTime,
  thumbnails = {},
  onSelectScene,
  onPlayScene,
  onUpdateScene,
  onDeleteScene,
  onDuplicateScene,
  onSwitchVideo,
  onRemoveAllScenes,
}) => {
  const [listeningSceneId, setListeningSceneId] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'current'>('all');
  const [isConfirmRemoveAllOpen, setIsConfirmRemoveAllOpen] = useState(false);

  // Editable row state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');

  // Download clip state
  const [downloadingSceneId, setDownloadingSceneId] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);

  const handleDownloadScene = async (scene: Scene) => {
    const parentVideo = videos.find((v) => v.id === scene.videoId);
    const videoSrc = parentVideo?.src || (videos.length > 0 ? videos[0].src : null);
    if (!videoSrc) {
      alert('Video source is not loaded or unavailable for download.');
      return;
    }

    setDownloadingSceneId(scene.id);
    setDownloadProgress(0);

    try {
      await exportSceneClip({
        videoSrc,
        startTime: scene.startTime,
        endTime: scene.endTime,
        videoName: parentVideo?.name || scene.videoName || 'video',
        sceneName: scene.name || 'scene',
        onProgress: (pct) => setDownloadProgress(pct),
      });
    } catch (err) {
      console.error('Failed to export scene clip:', err);
      alert('Export failed: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setDownloadingSceneId(null);
      setDownloadProgress(0);
    }
  };

  // Check for duplicate hotkeys
  const hotkeyCounts: Record<string, number> = {};
  scenes.forEach((s) => {
    if (s.hotkey) {
      const k = s.hotkey.toUpperCase();
      hotkeyCounts[k] = (hotkeyCounts[k] || 0) + 1;
    }
  });

  const duplicateHotkeys = Object.keys(hotkeyCounts).filter((k) => hotkeyCounts[k] > 1);

  const startEditing = (scene: Scene) => {
    setEditingId(scene.id);
    setEditName(scene.name);
    setEditStart(formatTimestamp(scene.startTime));
    setEditEnd(formatTimestamp(scene.endTime));
  };

  const saveEditing = (scene: Scene) => {
    const parsedStart = parseTimestamp(editStart);
    const parsedEnd = parseTimestamp(editEnd);

    const validStart = parsedStart !== null ? parsedStart : scene.startTime;
    let validEnd = parsedEnd !== null ? parsedEnd : scene.endTime;

    if (validEnd <= validStart) {
      validEnd = validStart + 1.0;
    }

    onUpdateScene({
      ...scene,
      name: editName.trim() || scene.name,
      startTime: validStart,
      endTime: validEnd,
    });
    setEditingId(null);
  };

  // Hotkey listener window hook when listeningSceneId is active
  React.useEffect(() => {
    if (!listeningSceneId) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === 'Escape') {
        setListeningSceneId(null);
        return;
      }

      const keyName = normalizeKey(e);
      const targetScene = scenes.find((s) => s.id === listeningSceneId);
      if (targetScene) {
        onUpdateScene({
          ...targetScene,
          hotkey: keyName,
        });
      }
      setListeningSceneId(null);
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [listeningSceneId, scenes, onUpdateScene]);

  // Display scenes based on filter
  const displayedScenes = filterMode === 'current' && activeVideoId
    ? scenes.filter((s) => s.videoId === activeVideoId)
    : scenes;

  return (
    <div className="w-full bg-[#141417] border border-[#24242a] rounded-xl p-5 flex flex-col gap-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#24242a] pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[#1c1c21] text-blue-400 border border-[#2a2a31]">
            <Layers className="w-4 h-4 stroke-[1.75]" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-zinc-100 tracking-wide flex items-center gap-2">
              Performance Scene Sampler
              <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-[#1c1c21] text-zinc-300 border border-[#2a2a31]">
                {scenes.length} {scenes.length === 1 ? 'scene' : 'scenes'}
              </span>
            </h2>
            <p className="text-xs text-zinc-500">
              Manage scene ranges, key mappings, and loop configurations
            </p>
          </div>
        </div>

        {/* Action Controls & Filters */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Filter Tabs if multiple videos */}
          {videos.length > 1 && (
            <div className="flex items-center bg-[#0e0e11] p-1 rounded-lg border border-[#24242a] text-xs">
              <button
                onClick={() => setFilterMode('all')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  filterMode === 'all'
                    ? 'bg-blue-500/15 text-blue-300 border border-blue-500/40'
                    : 'text-zinc-400 hover:text-zinc-100 border border-transparent'
                }`}
              >
                All Videos ({scenes.length})
              </button>
              <button
                onClick={() => setFilterMode('current')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  filterMode === 'current'
                    ? 'bg-blue-500/15 text-blue-300 border border-blue-500/40'
                    : 'text-zinc-400 hover:text-zinc-100 border border-transparent'
                }`}
              >
                Current Video ({scenes.filter((s) => s.videoId === activeVideoId).length})
              </button>
            </div>
          )}

          {/* Remove All Scene Button */}
          {onRemoveAllScenes && (
            <button
              onClick={() => setIsConfirmRemoveAllOpen(true)}
              disabled={scenes.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 active:bg-red-500/25 text-red-400 hover:text-red-300 border border-red-500/25 hover:border-red-500/45 text-xs font-medium transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              title="Remove all scenes"
            >
              <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>Remove All Scene</span>
            </button>
          )}
        </div>
      </div>

      {/* Duplicate Hotkey Alert */}
      {duplicateHotkeys.length > 0 && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/35 text-amber-200 text-xs">
          <span title="Duplicate hotkey collision">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 stroke-[1.75]" />
          </span>
          <div>
            <strong className="text-amber-100 font-semibold">Hotkey conflict detected:</strong> Multiple scenes share the key{' '}
            {duplicateHotkeys.map((k) => (
              <span key={k} className="mx-1 px-1.5 py-0.5 bg-amber-500/15 text-amber-300 rounded font-mono font-semibold border border-amber-500/30">
                [{k}]
              </span>
            ))}
            . Reassign one to ensure distinct instant triggering.
          </div>
        </div>
      )}

      {/* Listening Mode Banner */}
      {listeningSceneId && (
        <div className="p-3.5 bg-blue-950/50 border border-blue-500/45 rounded-lg flex items-center justify-between text-xs text-blue-100">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/15 text-blue-300 border border-blue-500/30">
              <Key className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <strong className="text-sm font-semibold text-zinc-100 block">Press any keyboard key now...</strong>
              <span className="text-blue-200/80 text-xs">
                Supports 0-9, A-Z, F1-F12, Space, Arrow keys. Press <strong>Esc</strong> to cancel.
              </span>
            </div>
          </div>
          <button
            onClick={() => setListeningSceneId(null)}
            className="text-xs bg-[#1c1c21] hover:bg-[#26262d] px-3 py-1.5 rounded-lg text-zinc-100 font-medium border border-[#2e2e36] transition-colors"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Scenes Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-zinc-300 border-collapse">
          <thead>
            <tr className="bg-[#18181c] border-b border-[#24242a] text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
              <th className="py-2.5 px-3 w-12 text-center">#</th>
              <th className="py-2.5 px-3 w-28">Thumbnail</th>
              <th className="py-2.5 px-3 w-24">Hotkey</th>
              {videos.length > 1 && <th className="py-2.5 px-3">Video</th>}
              <th className="py-2.5 px-3">Scene Name</th>
              <th className="py-2.5 px-3">Start Time</th>
              <th className="py-2.5 px-3">End Time</th>
              <th className="py-2.5 px-3">Duration</th>
              <th className="py-2.5 px-3 text-center">Loop</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f1f24] font-medium">
            {displayedScenes.length === 0 ? (
              <tr>
                <td colSpan={videos.length > 1 ? 10 : 9} className="py-12 text-center text-zinc-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <span className="p-3 rounded-xl bg-[#1c1c21] text-zinc-400 border border-[#2a2a31]">
                      <Sparkles className="w-5 h-5 stroke-[1.5]" />
                    </span>
                    <span className="text-sm font-semibold text-zinc-300">No scenes created yet</span>
                    <span className="text-xs text-zinc-500 max-w-sm">
                      Use the <strong className="text-zinc-300">Record Scene</strong> button or Shift+Drag on the timeline to create scenes.
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              displayedScenes.map((scene, index) => {
                const isActive = activeSceneId === scene.id;
                const isSelected = selectedSceneId === scene.id;
                const isDuplicate = hotkeyCounts[scene.hotkey.toUpperCase()] > 1;
                const isListening = listeningSceneId === scene.id;
                const isEditing = editingId === scene.id;

                const parentVideo = videos.find((v) => v.id === scene.videoId);
                const isCurrentVideo = scene.videoId === activeVideoId;
                const thumb = thumbnails[scene.id];

                return (
                  <tr
                    key={scene.id}
                    onClick={() => {
                      onSelectScene(scene.id);
                      if (scene.videoId !== activeVideoId) {
                        onSwitchVideo(scene.videoId);
                      }
                    }}
                    className={`transition-colors cursor-pointer group ${
                      isActive
                        ? 'bg-blue-500/10 text-zinc-100'
                        : isSelected
                        ? 'bg-[#1a1a20] hover:bg-[#1e1e25]'
                        : 'hover:bg-[#1a1a1f]'
                    }`}
                  >
                    {/* Index Number */}
                    <td className="py-3 px-3 text-center font-mono text-zinc-500 font-medium">
                      {index + 1}
                    </td>

                    {/* Scene Thumbnail Preview (Requirement 1) */}
                    <td className="py-3 px-3">
                      <div className="relative w-20 h-11 rounded-md overflow-hidden bg-black border border-[#2a2a31] flex items-center justify-center">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={scene.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-[#0c0c0e] text-zinc-600">
                            <Film className="w-4 h-4 text-zinc-600 stroke-[1.5]" />
                          </div>
                        )}
                        {isActive && (
                          <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-blue-400" />
                        )}
                      </div>
                    </td>

                    {/* Hotkey Column */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setListeningSceneId(scene.id);
                          }}
                          className={`font-mono font-semibold text-xs px-2.5 py-1.5 rounded-md transition-colors flex items-center gap-1.5 border ${
                            isListening
                              ? 'bg-blue-600 text-white border-blue-400'
                              : isDuplicate
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/45 hover:bg-amber-500/25'
                              : 'bg-[#1c1c21] hover:bg-[#26262d] text-zinc-100 border-[#2e2e36] hover:border-[#3e3e48]'
                          }`}
                          title="Click to assign hotkey"
                        >
                          <Key className={`w-3 h-3 stroke-[1.75] ${isListening ? 'text-white' : 'text-zinc-500'}`} />
                          <span className="tracking-wider uppercase">{isListening ? '...' : scene.hotkey || '-'}</span>
                        </button>
                        {isDuplicate && (
                          <span title="Duplicate hotkey collision">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 stroke-[1.75]" />
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Video Name Badge (if multiple videos) */}
                    {videos.length > 1 && (
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[11px] font-medium truncate max-w-[130px] block ${
                            isCurrentVideo
                              ? 'bg-blue-500/10 border-blue-500/35 text-blue-300'
                              : 'bg-[#0e0e11] border-[#24242a] text-zinc-400'
                          }`}
                          title={parentVideo?.name || scene.videoName || 'Video'}
                        >
                          {parentVideo?.name || scene.videoName || 'Video'}
                        </span>
                      </td>
                    )}

                    {/* Scene Name Column */}
                    <td className="py-3 px-3">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full bg-[#0e0e11] border border-blue-500 rounded-md px-2.5 py-1 text-zinc-100 font-medium text-xs focus:outline-none"
                          placeholder="Scene name"
                        />
                      ) : (
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: scene.color }}
                          />
                          <span className="font-medium text-zinc-200 group-hover:text-zinc-100 tracking-wide">
                            {scene.name}
                          </span>
                          {isActive && (
                            <span className="px-1.5 py-0.2 rounded bg-blue-500/15 text-blue-300 text-[9px] font-mono font-semibold border border-blue-500/35">
                              ACTIVE
                            </span>
                          )}
                          {parentVideo?.vrSettings?.enabled && (
                            <span
                              className="px-1.5 py-0.2 rounded bg-[#1c1c21] text-blue-300 text-[9px] font-mono font-semibold border border-[#2e2e36]"
                              title={
                                scene.vrView
                                  ? `VR View Saved: Yaw ${Math.round(scene.vrView.yaw)}°, Pitch ${Math.round(scene.vrView.pitch)}°`
                                  : 'VR Video Scene'
                              }
                            >
                              VR{scene.vrView ? ` [${Math.round(scene.vrView.yaw)}°]` : ''}
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Start Time Column */}
                    <td className="py-3 px-3 font-mono">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editStart}
                          onChange={(e) => setEditStart(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-28 bg-[#0e0e11] border border-blue-500 rounded-md px-2 py-1 text-zinc-100 text-xs font-mono font-medium focus:outline-none"
                        />
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="text-zinc-300 font-medium">{formatTimestamp(scene.startTime)}</span>
                          {isCurrentVideo && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateScene({
                                  ...scene,
                                  startTime: currentTime,
                                  endTime: Math.max(scene.endTime, currentTime + 0.5),
                                });
                              }}
                              className="opacity-0 group-hover:opacity-100 px-1.5 py-0.5 rounded bg-[#1c1c21] hover:bg-[#26262d] text-blue-400 hover:text-zinc-100 text-[10px] font-medium border border-[#2e2e36] transition-opacity"
                              title="Set Start to current video time"
                            >
                              Set
                            </button>
                          )}
                        </div>
                      )}
                    </td>

                    {/* End Time Column */}
                    <td className="py-3 px-3 font-mono">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editEnd}
                          onChange={(e) => setEditEnd(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-28 bg-[#0e0e11] border border-blue-500 rounded-md px-2 py-1 text-zinc-100 text-xs font-mono font-medium focus:outline-none"
                        />
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="text-zinc-300 font-medium">{formatTimestamp(scene.endTime)}</span>
                          {isCurrentVideo && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateScene({
                                  ...scene,
                                  endTime: Math.max(scene.startTime + 0.5, currentTime),
                                });
                              }}
                              className="opacity-0 group-hover:opacity-100 px-1.5 py-0.5 rounded bg-[#1c1c21] hover:bg-[#26262d] text-blue-400 hover:text-zinc-100 text-[10px] font-medium border border-[#2e2e36] transition-opacity"
                              title="Set End to current video time"
                            >
                              Set
                            </button>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Duration Column */}
                    <td className="py-3 px-3 font-mono text-zinc-400 text-xs font-medium">
                      {formatDuration(scene.endTime - scene.startTime)}
                    </td>

                    {/* Loop Toggle Column */}
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateScene({ ...scene, loop: !scene.loop });
                        }}
                        className={`px-2.5 py-1 rounded-md font-mono text-[10px] font-semibold transition-colors border flex items-center justify-center gap-1 mx-auto ${
                          scene.loop
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35 hover:bg-emerald-500/25'
                            : 'bg-[#1c1c21] text-zinc-400 border-[#2a2a31] hover:bg-[#26262d]'
                        }`}
                        title="Toggle Scene Looping"
                      >
                        <Repeat className="w-3 h-3 stroke-[1.75]" />
                        <span>{scene.loop ? 'ON' : 'OFF'}</span>
                      </button>
                    </td>

                    {/* Actions Column (Edit, Duplicate, Delete) */}
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {isEditing ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              saveEditing(scene);
                            }}
                            className="p-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500/50"
                            title="Save Changes"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[2]" />
                          </button>
                        ) : (
                          <>
                            {/* Download Scene Clip Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownloadScene(scene);
                              }}
                              disabled={downloadingSceneId === scene.id}
                              className={`p-1.5 rounded-md border transition-colors flex items-center gap-1 ${
                                downloadingSceneId === scene.id
                                  ? 'bg-blue-500/15 text-blue-300 border-blue-500/45'
                                  : 'bg-[#1c1c21] hover:bg-[#26262d] text-zinc-300 hover:text-zinc-100 border-[#2a2a31]'
                              }`}
                              title={
                                downloadingSceneId === scene.id
                                  ? `Exporting clip: ${downloadProgress}%`
                                  : `Download Scene Clip (${formatTimestamp(scene.startTime)} - ${formatTimestamp(scene.endTime)})`
                              }
                            >
                              {downloadingSceneId === scene.id ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                                  <span className="text-[10px] font-mono font-medium text-blue-300">
                                    {downloadProgress}%
                                  </span>
                                </>
                              ) : (
                                <Download className="w-3.5 h-3.5 stroke-[1.75]" />
                              )}
                            </button>

                            {/* Edit Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                startEditing(scene);
                              }}
                              className="p-1.5 rounded-md bg-[#1c1c21] hover:bg-[#26262d] text-zinc-400 hover:text-zinc-100 border border-[#2a2a31] transition-colors"
                              title="Edit Scene Details"
                            >
                              <Edit2 className="w-3.5 h-3.5 stroke-[1.75]" />
                            </button>

                            {/* Duplicate Scene */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDuplicateScene(scene);
                              }}
                              className="p-1.5 rounded-md bg-[#1c1c21] hover:bg-[#26262d] text-zinc-400 hover:text-zinc-100 border border-[#2a2a31] transition-colors"
                              title="Duplicate Scene"
                            >
                              <Copy className="w-3.5 h-3.5 stroke-[1.75]" />
                            </button>

                            {/* Delete Scene */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteScene(scene.id);
                              }}
                              className="p-1.5 rounded-md bg-[#1c1c21] hover:bg-red-500/20 text-zinc-400 hover:text-red-400 border border-[#2a2a31] hover:border-red-500/35 transition-colors"
                              title="Delete Scene"
                            >
                              <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Confirmation Modal for Removing All Scenes */}
      <ConfirmRemoveScenesModal
        isOpen={isConfirmRemoveAllOpen}
        scenesCount={scenes.length}
        onConfirm={() => {
          setIsConfirmRemoveAllOpen(false);
          if (onRemoveAllScenes) {
            onRemoveAllScenes();
          }
        }}
        onCancel={() => setIsConfirmRemoveAllOpen(false)}
      />
    </div>
  );
};
