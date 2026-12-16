import globalFootprintNetwork from '../assets/partners/global-footprint-network.svg';

export type HomepagePartner = {id:string;name:string;image:string;size?:'compact'|'wide'};
// Add future strategic partners here; the layout automatically wraps their logos.
export const strategicPartners:HomepagePartner[]=[{
 id:'global-footprint-network',name:'Global Footprint Network',image:globalFootprintNetwork,
 size:'wide',
}];
// Keep founding identities and names stable when their CMS images change.
export const foundingPartnerDetails:Record<string,{name:string;size?:'compact'|'wide'}>={
 '3ce2e7bb-cf89-421d-ac80-79673abacbdb':{name:'IACy',size:'compact'},
 '993f6a15-1cc2-4bbf-a91e-0b67acbc0ca7':{name:'BRAINKICKS',size:'wide'},
};
// Official source: https://footprintnetwork.org/content/themes/gfn-theme/assets/svg/logo-blue.svg
