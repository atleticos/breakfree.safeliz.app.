import { useAccountSettings } from './account-settings';
import { useEffect,useRef,useState } from 'react';
import { Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function BarcodeCamera({onCode}:{onCode:(code:string)=>void}){const {t}=useAccountSettings();
 const video=useRef<HTMLVideoElement>(null);const [error,setError]=useState('');const [retry,setRetry]=useState(0);
 useEffect(()=>{let active=true;let stop:(()=>void)|undefined;let delivered=false;
 async function start(){try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('La cámara necesita una conexión segura y un navegador compatible.');const {BrowserMultiFormatReader}=await import('@zxing/browser');if(!active||!video.current)return;const reader=new BrowserMultiFormatReader();const controls=await reader.decodeFromConstraints({video:{facingMode:{ideal:'environment'}},audio:false},video.current,(result,_error,control)=>{if(result&&!delivered&&active){delivered=true;control.stop();onCode(result.getText());}});stop=()=>controls.stop();if(!active)stop();}catch(e){if(active)setError(e instanceof Error&&e.name==='NotAllowedError'?'Permite el acceso a la cámara o escribe el código manualmente.':e instanceof Error?e.message:'No se pudo abrir la cámara.');}}
 setError('');void start();return()=>{active=false;stop?.();const element=video.current;const stream=element?.srcObject;if(stream instanceof MediaStream)stream.getTracks().forEach(track=>track.stop());};
 },[retry]);
 return <div className="barcode-camera"><video ref={video} autoPlay muted playsInline aria-label={t("Cámara para escanear códigos")}/><div className="barcode-guide" aria-hidden="true"/>{error?<div role="alert"><p>{t(error)}</p><Button variant="outline" onClick={()=>setRetry(n=>n+1)}><Camera size={16}/>  {t("Reintentar cámara")}</Button></div>:<p role="status">{t("Apunta al código de barras del producto.")}</p>}</div>;
}