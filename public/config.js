/* Configuration publique de CodeRoute.
   La clé « publishable » de Supabase est faite pour être exposée côté navigateur :
   la sécurité des données repose sur les règles RLS (voir supabase/migrations).
   Ne JAMAIS mettre ici la clé secrète (service_role / sb_secret_…). */
window.CODEROUTE_CONFIG = {
  appName: 'CodeRoute',
  supabaseUrl: 'https://mumzklxcyeycpzzlngdr.supabase.co',
  supabaseKey: 'sb_publishable_E3w7N8UBycPZd9wVSIOnBQ_CRhq29P4',
};
