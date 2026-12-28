export const isYourSuccessPath=(path:string)=>/^\/(your(?:\/|$)|youros(?:\/|$)|your-os(?:\/|$)|voices(?:\/|$)|beau(?:\/|$))/.test(path);
export function isYourSuccessLocation(path:string,search=''){
 const destination=new URLSearchParams(search).get('returnTo')||'';
 return path==='/acknowledgement/nominate'||path==='/nominate'||path==='/award/nominate'||isYourSuccessPath(path)||(path==='/login'&&isYourSuccessPath(destination.split(/[?#]/)[0]));
}
