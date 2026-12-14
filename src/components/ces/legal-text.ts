export type LegalLanguage = 'es' | 'en' | 'fr' | 'pt';
type Pack = { back: string; privacyTitle: string; termsTitle: string; updated: string; seeTerms: string; seePrivacy: string; support: string; privacy: [string, string][]; terms: [string, string][] };

export const legalText: Record<LegalLanguage, Pack> = {
  es: {
    back: 'Volver', privacyTitle: 'Declaración de Privacidad', termsTitle: 'Términos y Condiciones', updated: 'Última actualización: noviembre de 2026',
    seeTerms: 'Ver Términos y Condiciones', seePrivacy: 'Ver Declaración de Privacidad', support: 'Contactar con Soporte técnico',
    privacy: [
      ['Responsable', 'BreakFree Safeliz (Centro de Entrenamiento y Salud CES) trata los datos de las personas que usan esta app. Puedes contactar con atención técnica y solicitar ayuda sobre tus datos desde nuestra página pública de Soporte técnico, sin iniciar sesión.'],
      ['Datos que tratamos', 'Email, nombre, datos básicos de perfil, progreso del programa, hábitos, registros de nutrición y entrenamiento, fotos que subas voluntariamente y publicaciones en la comunidad.'],
      ['Para qué los usamos', 'Para darte acceso a tu programa, guardar tu progreso, permitir que tu consultor te acompañe y mantener la comunidad segura. No vendemos tus datos ni los usamos para publicidad de terceros.'],
      ['Cámara y fotos', 'La cámara y la galería solo se usan cuando tú lo pides: escanear alimentos, registrar comidas o subir fotos de perfil y progreso. Las fotos privadas solo las ve tu cuenta.'],
      ['Conservación y eliminación', 'Guardamos tus datos mientras tengas cuenta. Puedes eliminar tu cuenta y tus datos en cualquier momento desde Mi perfil → Cuenta → Eliminar mi cuenta.'],
      ['Tus derechos', 'Puedes solicitar acceso, corrección o eliminación de tus datos, u oponerte a su uso, contactando con Soporte técnico desde esta web o desde la app. Verificaremos tu identidad antes de gestionar solicitudes sobre datos personales.'],
    ],
    terms: [
      ['Uso de la app', 'BreakFree es un programa de hábitos, nutrición y entrenamiento de 10 semanas. El contenido es educativo y no sustituye el consejo médico. Consulta a un profesional antes de empezar si tienes una condición de salud.'],
      ['Tu cuenta', 'Eres responsable de mantener tu contraseña segura. Puedes cerrar sesión o eliminar tu cuenta desde Mi perfil.'],
      ['Comunidad', 'No se tolera contenido ofensivo, acoso, odio, contenido sexual, violento o spam. Puedes reportar publicaciones y comentarios y bloquear a otras personas. Revisamos los reportes en un máximo de 24 horas y eliminamos el contenido y a los usuarios que incumplan estas normas.'],
      ['Contenido', 'Los textos, revistas, videos y rutinas pertenecen a BreakFree Safeliz y sus licenciantes, y son solo para uso personal.'],
      ['Cambios', 'Podemos actualizar estos términos; te avisaremos dentro de la app cuando haya cambios importantes.'],
    ],
  },
  en: {
    back: 'Back', privacyTitle: 'Privacy Statement', termsTitle: 'Terms & Conditions', updated: 'Last updated: November 2026',
    seeTerms: 'View Terms & Conditions', seePrivacy: 'View Privacy Statement', support: 'Contact Technical Support',
    privacy: [
      ['Data controller', 'BreakFree Safeliz (CES Training and Health Centre) processes the data of people who use this app. You can contact technical support and ask for help with your data from our public Technical Support page, without signing in.'],
      ['Data we process', 'Email, name, basic profile details, program progress, habits, nutrition and training records, photos you choose to upload and community posts.'],
      ['How we use it', 'To give you access to your program, save your progress, let your consultant support you and keep the community safe. We do not sell your data or use it for third-party advertising.'],
      ['Camera and photos', 'The camera and photo library are only used when you ask: scanning foods, logging meals or uploading profile and progress photos. Private photos are visible only to your account.'],
      ['Retention and deletion', 'We keep your data while you have an account. You can delete your account and data at any time from My profile → Account → Delete my account.'],
      ['Your rights', 'You can request access, correction or deletion of your data, or object to its use, by contacting Technical Support from this website or the app. We will verify your identity before handling requests about personal data.'],
    ],
    terms: [
      ['Using the app', 'BreakFree is a 10-week habits, nutrition and training program. The content is educational and does not replace medical advice. Consult a professional before starting if you have a health condition.'],
      ['Your account', 'You are responsible for keeping your password secure. You can sign out or delete your account from My profile.'],
      ['Community', 'Offensive content, harassment, hate, sexual or violent content and spam are not tolerated. You can report posts and comments and block other people. We review reports within 24 hours and remove content and users that break these rules.'],
      ['Content', 'Texts, magazines, videos and routines belong to BreakFree Safeliz and its licensors and are for personal use only.'],
      ['Changes', 'We may update these terms; we will let you know in the app when there are important changes.'],
    ],
  },
  fr: {
    back: 'Retour', privacyTitle: 'Déclaration de confidentialité', termsTitle: 'Conditions générales', updated: 'Dernière mise à jour : novembre 2026',
    seeTerms: 'Voir les Conditions générales', seePrivacy: 'Voir la Déclaration de confidentialité', support: 'Contacter le support technique',
    privacy: [
      ['Responsable du traitement', 'BreakFree Safeliz (Centre d’Entraînement et de Santé CES) traite les données des personnes qui utilisent cette application. Vous pouvez contacter le support technique et demander de l’aide concernant vos données depuis notre page publique de Support technique, sans vous connecter.'],
      ['Données traitées', 'E-mail, nom, informations de profil de base, progression dans le programme, habitudes, journaux de nutrition et d’entraînement, photos que vous choisissez de publier et publications dans la communauté.'],
      ['Utilisation', 'Pour vous donner accès à votre programme, enregistrer votre progression, permettre à votre consultant de vous accompagner et assurer la sécurité de la communauté. Nous ne vendons pas vos données et ne les utilisons pas pour de la publicité de tiers.'],
      ['Appareil photo et photos', 'L’appareil photo et la galerie ne sont utilisés qu’à votre demande : scanner des aliments, enregistrer des repas ou publier des photos de profil et de progression. Les photos privées ne sont visibles que par votre compte.'],
      ['Conservation et suppression', 'Nous conservons vos données tant que vous avez un compte. Vous pouvez supprimer votre compte et vos données à tout moment depuis Mon profil → Compte → Supprimer mon compte.'],
      ['Vos droits', 'Vous pouvez demander l’accès, la rectification ou la suppression de vos données, ou vous opposer à leur utilisation, en contactant le Support technique depuis ce site ou l’application. Nous vérifierons votre identité avant de traiter toute demande concernant des données personnelles.'],
    ],
    terms: [
      ['Utilisation de l’application', 'BreakFree est un programme de 10 semaines sur les habitudes, la nutrition et l’entraînement. Le contenu est éducatif et ne remplace pas un avis médical. Consultez un professionnel avant de commencer si vous avez un problème de santé.'],
      ['Votre compte', 'Vous êtes responsable de la sécurité de votre mot de passe. Vous pouvez vous déconnecter ou supprimer votre compte depuis Mon profil.'],
      ['Communauté', 'Les contenus offensants, le harcèlement, la haine, les contenus sexuels ou violents et le spam ne sont pas tolérés. Vous pouvez signaler des publications et des commentaires et bloquer d’autres personnes. Nous examinons les signalements sous 24 heures et supprimons les contenus et les utilisateurs qui enfreignent ces règles.'],
      ['Contenu', 'Les textes, magazines, vidéos et routines appartiennent à BreakFree Safeliz et à ses concédants de licence et sont réservés à un usage personnel.'],
      ['Modifications', 'Nous pouvons mettre à jour ces conditions ; nous vous informerons dans l’application en cas de changements importants.'],
    ],
  },
  pt: {
    back: 'Voltar', privacyTitle: 'Declaração de Privacidade', termsTitle: 'Termos e Condições', updated: 'Última atualização: novembro de 2026',
    seeTerms: 'Ver Termos e Condições', seePrivacy: 'Ver Declaração de Privacidade', support: 'Contactar o Suporte técnico',
    privacy: [
      ['Responsável', 'A BreakFree Safeliz (Centro de Treino e Saúde CES) trata os dados das pessoas que utilizam esta app. Pode contactar o apoio técnico e pedir ajuda sobre os seus dados a partir da nossa página pública de Suporte técnico, sem iniciar sessão.'],
      ['Dados que tratamos', 'Email, nome, dados básicos de perfil, progresso no programa, hábitos, registos de nutrição e treino, fotos que carregue voluntariamente e publicações na comunidade.'],
      ['Para que os usamos', 'Para lhe dar acesso ao seu programa, guardar o seu progresso, permitir que o seu consultor o acompanhe e manter a comunidade segura. Não vendemos os seus dados nem os usamos para publicidade de terceiros.'],
      ['Câmara e fotos', 'A câmara e a galeria só são usadas quando o pede: digitalizar alimentos, registar refeições ou carregar fotos de perfil e de progresso. As fotos privadas só são visíveis para a sua conta.'],
      ['Conservação e eliminação', 'Guardamos os seus dados enquanto tiver conta. Pode eliminar a sua conta e os seus dados a qualquer momento em O meu perfil → Conta → Eliminar a minha conta.'],
      ['Os seus direitos', 'Pode pedir acesso, retificação ou eliminação dos seus dados, ou opor-se à sua utilização, contactando o Suporte técnico a partir deste site ou da app. Verificaremos a sua identidade antes de tratar pedidos sobre dados pessoais.'],
    ],
    terms: [
      ['Utilização da app', 'A BreakFree é um programa de 10 semanas de hábitos, nutrição e treino. O conteúdo é educativo e não substitui o aconselhamento médico. Consulte um profissional antes de começar se tiver alguma condição de saúde.'],
      ['A sua conta', 'É responsável por manter a sua palavra-passe segura. Pode terminar sessão ou eliminar a sua conta em O meu perfil.'],
      ['Comunidade', 'Não é tolerado conteúdo ofensivo, assédio, ódio, conteúdo sexual, violento ou spam. Pode denunciar publicações e comentários e bloquear outras pessoas. Revemos as denúncias num prazo máximo de 24 horas e removemos o conteúdo e os utilizadores que violem estas regras.'],
      ['Conteúdo', 'Os textos, revistas, vídeos e rotinas pertencem à BreakFree Safeliz e aos seus licenciadores e destinam-se apenas a uso pessoal.'],
      ['Alterações', 'Podemos atualizar estes termos; avisaremos dentro da app quando houver alterações importantes.'],
    ],
  },
};
