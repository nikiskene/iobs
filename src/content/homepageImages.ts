import type { AwardSiteContent } from '../providers/AwardSiteContentProvider';
export const homepageImageSlots = [
 ['institute_introduction', 'Institute · A different measure'],
 ['institute_approach', 'Institute · What makes success beautiful'],
 ['institute_invitation', 'Institute · An invitation'],
 ['principles', 'Five principles'], ['rays', 'Seven rays'], ['chapters', 'Chapters'],
 ['youros', 'YourOS'], ['beau', 'BEAU'],
] as const;
export const homepageImageDefaults: AwardSiteContent[] = homepageImageSlots.map(([id, label], index) => ({
 content_key: `light_home_image_${id}`, locale:'en', section:'homepage_images', label,
 headline:label, subheadline:null, body:null, media_url:null, media_path:null,
 display_order:950+index, is_active:true,
}));
