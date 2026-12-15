import {useEffect,useState} from 'react';
import {listenForCmsUpdates} from '../lib/cmsUpdates';
export function useCmsRevision(){const [revision,setRevision]=useState(0);useEffect(()=>listenForCmsUpdates(()=>setRevision(v=>v+1)),[]);return revision;}
