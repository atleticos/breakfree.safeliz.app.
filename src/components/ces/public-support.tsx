import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, MessageCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import logo from '@/assets/break-free-logo.png.asset.json';
import { publicSupportOptions } from './public-support-data';
import { supportWhatsappUrl } from './support-contact-utils';
import { useAccountSettings } from './account-settings';

export function PublicSupportPage() {
  const { t } = useAccountSettings();
  const contact = useSuspenseQuery(publicSupportOptions());
  const href = supportWhatsappUrl(contact.data.phone, t('Hola, necesito ayuda técnica con la app Break Free.'));
  return <main className="legal-page public-support-page">
    <Link to="/" className="legal-back"><ArrowLeft size={20} />{t('Volver')}</Link>
    <div className="public-support-brand"><img src={logo.url} alt="BreakFree Safeliz" width={190} height={90} /></div>
    <p className="public-support-name">BreakFree Safeliz</p>
    <h1>{t('Soporte técnico')}</h1>
    <p>{t('¿Necesitas ayuda con tu cuenta o con la app? Contacta con nuestro equipo de atención técnica.')}</p>
    <section className="public-support-contact">
      <h2>{t('Atención por WhatsApp')}</h2>
      {href ? <><Button asChild size="lg" className="public-support-whatsapp"><a href={href} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} />{t('Contactar por WhatsApp')}</a></Button><p><a href={href} target="_blank" rel="noopener noreferrer">{contact.data.phone}</a></p></> : <><p role="status">{t(contact.data.unavailable ? 'No se pudo cargar el contacto de soporte.' : 'WhatsApp aún no disponible. Puedes enviar un reporte al equipo técnico.')}</p><Button variant="outline" disabled={contact.isFetching} onClick={() => void contact.refetch()}><RefreshCw size={18} />{t('Reintentar')}</Button></>}
      <p>{t('Indica qué ocurrió, el modelo de tu dispositivo y la versión de la app. No compartas tu contraseña ni información médica por este canal.')}</p>
      <p>{t('La atención no es un servicio de emergencias médicas. Ante una emergencia, contacta con los servicios de emergencia de tu país.')}</p>
    </section>
    <section><h2>{t('Recuperar el acceso')}</h2><p>{t('En la pantalla de acceso, escribe el email de tu cuenta y pulsa «¿Olvidaste tu contraseña?». Revisa también la carpeta de correo no deseado y abre el enlace recibido para elegir una nueva contraseña.')}</p><Button asChild variant="outline"><Link to="/auth">{t('Ir al acceso')}</Link></Button></section>
    <section><h2>{t('Eliminar tu cuenta o solicitar ayuda con tus datos')}</h2><p>{t('Dentro de la app, abre Mi perfil → Cuenta → Eliminar mi cuenta. Si no puedes acceder, contacta con soporte para solicitar ayuda; verificaremos tu identidad antes de gestionar tu solicitud.')}</p></section>
    <section><h2>{t('Reportar un problema')}</h2><p>{t('Si ya has iniciado sesión, abre Más → Soporte técnico para enviar un reporte. En Comunidad puedes reportar publicaciones y comentarios o bloquear a su autor desde las opciones del contenido.')}</p></section>
    <footer className="profile-legal-links mt-8"><Link to="/privacidad">{t('Declaración de Privacidad')}</Link><Link to="/terminos">{t('Términos y Condiciones')}</Link></footer>
  </main>;
}