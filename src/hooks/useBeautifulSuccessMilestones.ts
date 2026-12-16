import {useAwardSiteContent} from '../providers/AwardSiteContentProvider';
import {milestoneIds} from '../content/beautifulSuccess';
import {homepageEntryMap} from '../content/homepageSchema';
export function useBeautifulSuccessMilestones(){const {get}=useAwardSiteContent();return milestoneIds.map(id=>get(`light_home_milestone_${id}`)||homepageEntryMap.get(`light_home_milestone_${id}`)!.row).filter(row=>row.is_active).sort((a,b)=>a.display_order-b.display_order);}
