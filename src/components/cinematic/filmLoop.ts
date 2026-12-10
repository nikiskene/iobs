/** Two decoders overlap: the incoming film continues after the dissolve,
 * rather than seeking the visible decoder back to zero. */
export function createFilmLoop(clips: readonly [HTMLVideoElement, HTMLVideoElement], overlap = 1.8) {
 let active = 0, blending = false, running = false, disposed = false;
 let lastIncoming = 0, blendTime = 0;
 const play = (clip: HTMLVideoElement) => { if (running && clip.paused && !clip.ended) void clip.play().catch(() => {}); };
 clips.forEach((clip, index) => { clip.style.opacity = index === 0 ? '1' : '0'; clip.style.zIndex = '0'; });
 return {
  setRunning(value: boolean) {
   running = value;
   if (!value) clips.forEach(clip => clip.pause());
   else { play(clips[active]); if (blending) play(clips[1 - active]); }
  },
  tick() {
   if (!running || disposed) return;
   const current = clips[active], next = clips[1 - active];
   const duration = current.duration;
   if (!Number.isFinite(duration) || duration <= 0) return;
   const fade = Math.min(overlap, duration / 4);
   if (!blending && duration - current.currentTime <= fade && next.readyState >= 2 && !next.seeking) {
    blending = true; lastIncoming = next.currentTime; blendTime = 0;
    current.style.zIndex = '0'; current.style.opacity = '1';
    next.style.zIndex = '1'; next.style.opacity = '0'; play(next);
   }
   if (!blending) return;
   // Advance the blend only with decoded incoming frames. If it buffers,
   // keep the outgoing frame underneath rather than expose the poster/black.
   if (!next.paused && !next.seeking && next.readyState >= 2) {
    blendTime += Math.max(0, next.currentTime - lastIncoming);
    lastIncoming = next.currentTime;
    const t = Math.min(1, blendTime / fade), mix = t * t * (3 - 2 * t);
    next.style.opacity = String(mix);
    if (t >= 1) {
     current.style.opacity = '0'; current.pause(); current.currentTime = 0;
     active = 1 - active; blending = false;
    }
   }
  },
  dispose() { disposed = true; running = false; clips.forEach(clip => clip.pause()); },
 };
}
