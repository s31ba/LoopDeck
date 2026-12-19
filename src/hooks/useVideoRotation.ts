import {
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
  useMemo,
  useRef,
  RefObject,
  CSSProperties,
} from 'react';

export type RotationAngle = 0 | 90 | 180 | 270;

interface Dimensions {
  width: number;
  height: number;
}

interface UseVideoRotationOptions {
  getVideoElement?: () => HTMLVideoElement | null;
}

/**
 * Computes the exact uniform scale factor so a video fitted via `object-fit: contain`
 * inside a container of size (cw, ch) still fits tightly without clipping or distortion
 * when rotated by 90° or 270° using a pure GPU transform.
 */
function computeSidewaysScale(
  containerWidth: number,
  containerHeight: number,
  videoWidth: number,
  videoHeight: number
): number {
  if (containerWidth <= 0 || containerHeight <= 0) return 1;

  if (videoWidth > 0 && videoHeight > 0) {
    // Size of the video as rendered by `object-fit: contain` at 0°
    const containScale = Math.min(containerWidth / videoWidth, containerHeight / videoHeight);
    const renderedW = videoWidth * containScale;
    const renderedH = videoHeight * containScale;

    if (renderedW > 0 && renderedH > 0) {
      // After a 90°/270° rotation, width and height swap to (renderedH, renderedW)
      const scale = Math.min(containerWidth / renderedH, containerHeight / renderedW);
      return Math.round(scale * 100000) / 100000;
    }
  }

  // Fallback before video metadata is loaded: fit swapped container safely
  const fallback = Math.min(containerWidth / containerHeight, containerHeight / containerWidth);
  return Math.round(fallback * 100000) / 100000;
}

function readContainerSize(el: HTMLElement | null): Dimensions {
  if (!el) return { width: 0, height: 0 };
  const width = Math.round(el.clientWidth || el.getBoundingClientRect().width);
  const height = Math.round(el.clientHeight || el.getBoundingClientRect().height);
  return { width, height };
}

function readVideoSize(getVideoElement?: () => HTMLVideoElement | null): Dimensions {
  const video = getVideoElement?.();
  if (!video) return { width: 0, height: 0 };
  return {
    width: video.videoWidth || 0,
    height: video.videoHeight || 0,
  };
}

export function useVideoRotation(
  containerRef: RefObject<HTMLElement | null>,
  isFullscreen: boolean,
  options?: UseVideoRotationOptions
) {
  const getVideoElement = options?.getVideoElement;
  const [rotation, setRotation] = useState<RotationAngle>(0);
  const rotationRef = useRef<RotationAngle>(0);
  rotationRef.current = rotation;
  const [sidewaysScale, setSidewaysScale] = useState<number>(1);

  const isSideways = isFullscreen && (rotation === 90 || rotation === 270);

  const syncScale = useCallback(() => {
    const c = readContainerSize(containerRef.current);
    const v = readVideoSize(getVideoElement);
    const next = computeSidewaysScale(c.width, c.height, v.width, v.height);
    setSidewaysScale((prev) => (Math.abs(prev - next) < 0.0001 ? prev : next));
  }, [containerRef, getVideoElement]);

  // Reset rotation to 0° whenever exiting fullscreen
  useEffect(() => {
    if (!isFullscreen) {
      rotationRef.current = 0;
      setRotation(0);
      setSidewaysScale(1);
    }
  }, [isFullscreen]);

  // Only observe container resizes while rotated 90°/270° in fullscreen,
  // throttled via requestAnimationFrame to prevent layout thrashing and
  // unnecessary re-renders during fullscreen transitions or 4K playback.
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el || !isSideways) return;

    syncScale();

    let rafId: number | null = null;
    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        syncScale();
      });
    };

    const resizeObserver = new ResizeObserver(scheduleSync);
    resizeObserver.observe(el);
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', scheduleSync);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [containerRef, isSideways, syncScale]);

  const rotateClockwise = useCallback(() => {
    const next = ((rotationRef.current + 90) % 360) as RotationAngle;
    rotationRef.current = next;
    if (next === 90 || next === 270) {
      // Compute exact scale synchronously for the incoming sideways angle
      // so the first rendered frame at 90°/270° has the right size.
      const c = readContainerSize(containerRef.current);
      const v = readVideoSize(getVideoElement);
      const nextScale = computeSidewaysScale(c.width, c.height, v.width, v.height);
      setSidewaysScale((s) => (Math.abs(s - nextScale) < 0.0001 ? s : nextScale));
    }
    setRotation(next);
  }, [containerRef, getVideoElement]);

  const resetRotation = useCallback(() => {
    rotationRef.current = 0;
    setRotation(0);
    setSidewaysScale(1);
  }, []);

  const refreshRotationScale = useCallback(() => {
    if (isSideways) {
      syncScale();
    }
  }, [isSideways, syncScale]);

  // Pure GPU-composited transform applied to a single wrapper element around the video.
  // Keeping the <video> element's own layout box fixed avoids reflows, swapchain
  // tear-downs, decoder interruptions, and stalls on high-resolution 1080p/4K streams.
  // While in fullscreen, keep the layer promoted even at 0° so cycling angles never
  // destroys and recreates the GPU compositor layer.
  const rotationWrapperStyle = useMemo<CSSProperties | undefined>(() => {
    if (!isFullscreen) return undefined;

    const scale = isSideways ? sidewaysScale : 1;
    return {
      transform: `translate3d(0, 0, 0) rotate(${rotation}deg) scale(${scale})`,
      transformOrigin: 'center center',
      backfaceVisibility: 'hidden',
      willChange: 'transform',
    };
  }, [isFullscreen, isSideways, rotation, sidewaysScale]);

  return {
    rotation,
    isSideways,
    rotateClockwise,
    resetRotation,
    refreshRotationScale,
    rotationWrapperStyle,
  };
}
