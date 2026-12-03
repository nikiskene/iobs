import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useAwardSiteContent } from '../providers/AwardSiteContentProvider';
import poster from '../assets/homepage-preview-waves.webp';
import mobileWaves from '../assets/homepage-preview-waves-mobile.mp4';
import waves from '../assets/homepage-preview-waves.mp4';

/** Overlap the tail and head instead of jumping between unrelated frames.
 * Both decoders are ready before the first crossfade; the incoming clip keeps
 * playing after the transition, so there is no reset at the visible boundary.
 */
export default function SeamlessWaves({ source, image, startOnScroll = false }: { source?: string; image?: string; startOnScroll?: boolean }) {
  const { translate: tr } = useAwardSiteContent();
  const clips = useRef<(HTMLVideoElement | null)[]>([]);
  const [motion, setMotion] = useState(false);
  const [playing, setPlaying] = useState(!startOnScroll);
  const [failed, setFailed] = useState(false);
  const desired = useRef(!startOnScroll);
  const manualChoice = useRef(false);
  const prepareClips = () => {
    const url = source || (matchMedia('(max-width: 899px)').matches ? mobileWaves : waves);
    clips.current.forEach(clip => {
      if (clip && clip.getAttribute('src') !== url) { clip.src = url; clip.load(); }
    });
  };
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setMotion(!preference.matches);
    update(); preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!motion || failed) return;
    let active = 0, transitioning = false, disposed = false, frame = 0;
    const [first, second] = clips.current;
    if (!first || !second) return;
    const start = () => {
      if (!desired.current) return;
      prepareClips();
      void first.play().catch(() => { if (!disposed) { desired.current = false; setPlaying(false); } });
      // Mobile browsers often ignore preload for an unplayed video. Warm its
      // decoder during the same gesture, without interrupting an active blend.
      void second.play().then(() => {
        if (!disposed && !transitioning && active === 0) { second.pause(); second.currentTime = 0; }
      }).catch(() => {});
    };
    start();
    const beginOnScroll = (event: Event) => {
      if (!startOnScroll || manualChoice.current || desired.current || document.hidden) return;
      if (event.type === 'scroll' && scrollY < 2) return;
      if (event instanceof WheelEvent && !event.deltaX && !event.deltaY) return;
      if (event instanceof KeyboardEvent) {
        if (!['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key)
          || event.metaKey || event.ctrlKey || event.altKey
          || (event.target instanceof Element && event.target.closest('input,textarea,select,button,a,summary,[role="button"],[contenteditable="true"]'))) return;
      }
      // Start on the gesture itself, before the document has moved. If playback
      // is temporarily rejected, the next gesture can retry; manual pause wins.
      desired.current = true; setPlaying(true); start();
    };
    const scrollEvents = ['wheel','touchmove','keydown','scroll'] as const;
    if (startOnScroll) scrollEvents.forEach(name => window.addEventListener(name, beginOnScroll, {passive:true}));
    const compactViewport = matchMedia('(max-width: 899px)');
    const tick = () => {
      const current = clips.current[active]!, next = clips.current[1 - active]!;
      if (desired.current && !document.hidden && Number.isFinite(current.duration) && current.duration > 1) {
        const compact = compactViewport.matches;
        const overlap = Math.min(compact ? 2 : 1.6, current.duration / (compact ? 3 : 4));
        const remaining = current.duration - current.currentTime;
        if (!transitioning && remaining <= overlap) {
          transitioning = true;
          next.currentTime = 0;
          void next.play().catch(() => { transitioning = false; });
        }
        if (transitioning && !next.paused) {
          const linear = Math.min(next.currentTime / overlap, 1);
          const mix = compact ? linear * linear * (3 - 2 * linear) : linear;
          // Incoming video is on top; current remains opaque underneath it.
          current.style.zIndex = '0'; next.style.zIndex = '1';
          current.style.opacity = '1'; next.style.opacity = String(mix);
          if (mix >= 1) {
            current.style.opacity = '0'; current.pause(); current.currentTime = 0;
            active = 1 - active; transitioning = false;
          }
        } // Keep the outgoing final frame until a delayed decoder finishes its blend.
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const visibility = () => {
      if (document.hidden) clips.current.forEach(clip => clip?.pause());
      else if (desired.current) clips.current.forEach((clip, index) => {
        if (index === active || transitioning) void clip?.play().catch(() => {});
      });
    };
    document.addEventListener('visibilitychange', visibility);
    return () => { disposed = true; scrollEvents.forEach(name => window.removeEventListener(name, beginOnScroll)); cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', visibility); clips.current.forEach(clip => clip?.pause()); };
  }, [motion, failed, source, startOnScroll]);
  const toggle = () => {
    manualChoice.current = true; desired.current = !desired.current; setPlaying(desired.current);
    if (desired.current) prepareClips();
    clips.current.forEach(clip => {
      if (!clip) return;
      if (!desired.current) clip.pause();
      else if (clip.style.opacity !== '0') void clip.play().catch(() => { desired.current = false; setPlaying(false); });
    });
  };
  return <div className="light-waves">
    <img src={image || poster} alt="" fetchPriority="high" />
    {motion && !failed && [0, 1].map(index => <video key={`${source}-${index}`} ref={node => { clips.current[index] = node; }}
      src={startOnScroll ? undefined : source || waves} poster={image || poster} muted playsInline preload={startOnScroll ? 'none' : 'auto'} aria-hidden="true"
      style={{ opacity: index === 0 ? 1 : 0 }} onError={() => setFailed(true)} />)}
    {motion && !failed && <button className="light-video-toggle" type="button" onClick={toggle} aria-label={tr(playing ? 'Pause waves video' : 'Play waves video')}>
      {playing ? <Pause size={18} /> : <Play size={18} />}<span>{tr(playing ? 'Pause' : 'Play')}</span>
    </button>}
  </div>;
}
