import type { AwardSiteContent } from '../providers/AwardSiteContentProvider';
export const homepageImageSlots = [
 ['institute_introduction', 'Institute · About'],
 ['institute_approach', 'Institute · What makes success beautiful'],
 ['institute_team', 'Institute · Team'],
 ['institute_invitation', 'Institute · An invitation'],
 ['principles', 'Five principles'], ['rays', 'Seven rays'], ['chapters', 'Chapters'],
 ['youros', 'YourOS'], ['beau', 'Your Beautiful Success Guide'],
] as const;
export const homepageImageDefaults: AwardSiteContent[] = homepageImageSlots.map(([id, label], index) => ({
 content_key: `light_home_image_${id}`, locale:'en', section:'homepage_images', label,
 headline:label, subheadline:null, body:null, media_url:id==='principles'?'https://bunfdlazirfheomhvjdz.supabase.co/storage/v1/object/public/homepage-images/Principles%20Cube.png':null, media_path:null,
 display_order:950+index, is_active:true,
}));
