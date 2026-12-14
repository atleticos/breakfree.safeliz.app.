import { useEffect } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { claimReferral } from '@/lib/commerce.functions';
const key='breakfree-pending-referral';
export function rememberReferralFromUrl(){if(typeof window==='undefined')return;const code=new URLSearchParams(window.location.search).get('ref');if(code&&/^[a-z0-9]{6,16}$/i.test(code)){sessionStorage.setItem(key,code.toUpperCase());}}
export function ReferralCapture({userId}:{userId:string|null}){const claim=useServerFn(claimReferral);useEffect(()=>{if(!userId)return;const code=sessionStorage.getItem(key);if(!code)return;void claim({data:{code}}).then(()=>sessionStorage.removeItem(key)).catch(()=>{});},[userId]);return null;}