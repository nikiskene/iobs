import type { ImgHTMLAttributes } from 'react';
import { safeWebUrl } from '../lib/acknowledgements';

// Only resize this project's public Storage objects; external and private URLs
// retain their original delivery/access behaviour. Originals are never changed.
function thumbnail(source: string, width: number) {
  const safe = safeWebUrl(source);
  if (!safe) return undefined;
  const url = new URL(safe);
  if (url.origin !== new URL(import.meta.env.VITE_SUPABASE_URL).origin || !url.pathname.startsWith('/storage/v1/object/public/')) return safe;
  url.pathname = url.pathname.replace('/storage/v1/object/public/', '/storage/v1/render/image/public/');
  url.searchParams.set('width', String(width));
  url.searchParams.set('quality', '80');
  // Width-only cover crops against the original height, producing narrow strips.
  // Preserve the composition here; the display frame handles its own crop.
  url.searchParams.set('resize', 'contain');
  return url.href;
}
export default function ResponsivePublicImage({src, sizes, ...props}: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'|'srcSet'> & {src: string}) {
  const original = safeWebUrl(src);
  const resized = thumbnail(src, 640);
  const transformed = resized && resized !== original;
  return <img {...props} src={resized} srcSet={transformed ? [320,640,960].map(width=>`${thumbnail(src,width)} ${width}w`).join(', ') : undefined}
    sizes={sizes} decoding="async" onError={event=>{
      const image=event.currentTarget;
      if (transformed && !image.dataset.originalFallback) { image.dataset.originalFallback='true'; image.removeAttribute('srcset'); if(original) image.src=original; }
      else props.onError?.(event);
    }} />;
}
