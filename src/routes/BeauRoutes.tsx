import {useBeauAccess} from '../hooks/useBeauAccess';
import { lazy, type ReactNode } from 'react';
import { Navigate, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import InstitutePublicFrame from '../components/institute/InstitutePublicFrame';
const BeauPage=lazy(()=>import('../pages/beau/BeauPage'));
const BeauAdmin=lazy(()=>import('../pages/beau/BeauAdmin'));
function BeauGate({children}:{children:ReactNode}){const {hasBeauAccess,beauAccessLoading}=useBeauAccess();if(beauAccessLoading)return <main className="pt-28 px-4"><p role="status">Checking Your Beautiful Success Guide access…</p></main>;return hasBeauAccess?<>{children}</>:<main className="pt-28 px-4 max-w-3xl mx-auto"><h1 className="text-2xl">Your Beautiful Success Guide access</h1><p className="mt-4">An Admin needs to approve your guide access before you can use it. Please contact an Admin.</p></main>}
export default function BeauRoutes(){return <><Route path="/beau" element={<Navigate to="/your/guide" replace/>}/><Route path="/your/guide" element={<ProtectedRoute><InstitutePublicFrame><BeauGate><BeauPage/></BeauGate></InstitutePublicFrame></ProtectedRoute>}/><Route path="/beau/knowledge" element={<ProtectedRoute><InstitutePublicFrame><BeauGate><main className="pt-28 px-4 pb-8 max-w-6xl mx-auto"><BeauAdmin/></main></BeauGate></InstitutePublicFrame></ProtectedRoute>}/></>}
