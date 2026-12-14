import {createFileRoute,Outlet,redirect} from '@tanstack/react-router';
import {supabase} from '@/integrations/supabase/client';
// Local session first: a slow or failed network check must never bounce a signed-in user to /auth (redirect loop on iPad).
export const Route=createFileRoute('/_authenticated')({ssr:false,beforeLoad:async()=>{const {data}=await supabase.auth.getSession();const s=data.session;if(s?.user)return {user:s.user};if(navigator.onLine){try{const {data:u}=await supabase.auth.getUser();if(u.user)return {user:u.user};}catch{}}throw redirect({to:'/auth'});},component:()=> <Outlet/>});
