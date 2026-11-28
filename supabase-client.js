// =========================================================================
// MR. MUÉVASE — CLIENTE SUPABASE EN LA NUBE (AUTH + CRM + EVENTOS + BLOG)
// Zero-dependency: usa la API oficial de Supabase sobre HTTPS (100% CSP-safe)
// =========================================================================

const SUPABASE_CONFIG_KEY = 'mr_muevase_supabase_cfg_v1';
const SUPABASE_SESSION_KEY = 'mr_muevase_supabase_session_v1';

// Configuración pública oficial de Mr. Muévase en Supabase
const DEFAULT_SUPABASE_URL = 'https://dswpqnzgsnryegwbwakm.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_krxYPDqZpxeoquxfn6vcVA_zgmlM07D';

window.MrMuevaseCloud = (function () {
  function getConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(SUPABASE_CONFIG_KEY) || '{}');
      const url = (saved.url || DEFAULT_SUPABASE_URL || '').trim().replace(/\/+$/, '');
      const anonKey = (saved.anonKey || DEFAULT_SUPABASE_ANON_KEY || '').trim();
      return { url, anonKey };
    } catch {
      return { url: DEFAULT_SUPABASE_URL, anonKey: DEFAULT_SUPABASE_ANON_KEY };
    }
  }

  function saveConfig(url, anonKey) {
    const cleanUrl = String(url || '').trim().replace(/\/+$/, '');
    const cleanKey = String(anonKey || '').trim();
    if (cleanUrl && !/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cleanUrl)) {
      throw new Error('La URL debe tener el formato https://tu-proyecto.supabase.co');
    }
    localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }));
  }

  function isConfigured() {
    const { url, anonKey } = getConfig();
    return Boolean(url && anonKey);
  }

  function getSession() {
    try {
      const raw = sessionStorage.getItem(SUPABASE_SESSION_KEY) || localStorage.getItem(SUPABASE_SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      return s && s.access_token ? s : null;
    } catch {
      return null;
    }
  }

  function setSession(sessionObj) {
    if (!sessionObj) {
      sessionStorage.removeItem(SUPABASE_SESSION_KEY);
      localStorage.removeItem(SUPABASE_SESSION_KEY);
      return;
    }
    const serialized = JSON.stringify(sessionObj);
    sessionStorage.setItem(SUPABASE_SESSION_KEY, serialized);
    localStorage.setItem(SUPABASE_SESSION_KEY, serialized);
  }

  function getHeaders(useAuth = true) {
    const { anonKey } = getConfig();
    const session = getSession();
    const headers = {
      apikey: anonKey,
      'Content-Type': 'application/json'
    };
    if (useAuth && session?.access_token) {
      headers.Authorization = `Bearer ${session.access_token}`;
    } else if (anonKey.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${anonKey}`;
    }
    return headers;
  }

  // 1. REGISTRO EN SUPABASE AUTH + CREACIÓN DE PERFIL Y LEAD CRM
  async function signUp({ name, email, phone, password, profileType, goalKg }) {
    const { url } = getConfig();
    const resp = await fetch(`${url}/auth/v1/signup`, {
      method: 'POST',
      headers: getHeaders(false),
      body: JSON.stringify({
        email,
        password,
        data: { name, phone, profile_type: profileType, goal_kg: goalKg }
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data.msg || data.error_description || data.message || 'Error al registrar cuenta en Supabase.');
    }

    const userId = data.user?.id || data.id;
    if (data.access_token) {
      setSession({ access_token: data.access_token, user: data.user });
    }

    if (userId && data.access_token) {
      // Crear perfil y registrar en la bandeja CRM del Admin
      await fetch(`${url}/rest/v1/profiles`, {
        method: 'POST',
        headers: { ...getHeaders(true), Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({
          id: userId,
          email,
          name,
          phone,
          profile_type: profileType,
          goal_kg: goalKg
        })
      }).catch(() => {});

      await fetch(`${url}/rest/v1/leads_crm`, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify({
          user_id: userId,
          name,
          email,
          phone,
          profile_type: profileType,
          goal_kg: goalKg,
          stage: '🆕 Nuevo Ingreso'
        })
      }).catch(() => {});
    }

    return data;
  }

  // 2. LOGIN EN SUPABASE AUTH
  async function signIn(email, password) {
    const { url } = getConfig();
    const resp = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: getHeaders(false),
      body: JSON.stringify({ email, password })
    });
    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data.error_description || data.msg || 'Correo o contraseña incorrectos.');
    }
    setSession({ access_token: data.access_token, user: data.user });
    return data;
  }

  // 3. OBTENER PERFIL Y VERIFICAR SI ES ADMIN REAL EN LA NUBE
  async function fetchMyProfile() {
    const { url } = getConfig();
    const session = getSession();
    if (!session?.user?.id) return null;
    const resp = await fetch(`${url}/rest/v1/profiles?id=eq.${encodeURIComponent(session.user.id)}&select=*`, {
      headers: getHeaders(true)
    });
    if (!resp.ok) return null;
    const rows = await resp.json();
    return rows[0] || null;
  }

  // 4. CRM ADMIN: LEER TODOS LOS NUEVOS INGRESOS Y ACTUALIZAR ETAPA
  async function fetchAllCRMLeads() {
    const { url } = getConfig();
    const resp = await fetch(`${url}/rest/v1/leads_crm?select=*&order=created_at.desc`, {
      headers: getHeaders(true)
    });
    if (!resp.ok) return null;
    return await resp.json();
  }

  async function updateLeadStage(leadId, stage) {
    const { url } = getConfig();
    await fetch(`${url}/rest/v1/leads_crm?id=eq.${encodeURIComponent(leadId)}`, {
      method: 'PATCH',
      headers: getHeaders(true),
      body: JSON.stringify({ stage })
    });
  }

  // 5. EVENTOS WELLNESS EN VIVO (LEER Y CREAR COMO ADMIN)
  async function fetchWellnessEvents() {
    const { url } = getConfig();
    const resp = await fetch(`${url}/rest/v1/wellness_events?is_active=eq.true&order=created_at.asc`, {
      headers: getHeaders(true)
    });
    if (!resp.ok) return null;
    return await resp.json();
  }

  async function createWellnessEvent({ title, date, location, category, desc }) {
    const { url } = getConfig();
    const resp = await fetch(`${url}/rest/v1/wellness_events`, {
      method: 'POST',
      headers: { ...getHeaders(true), Prefer: 'return=representation' },
      body: JSON.stringify({
        title,
        event_date: date,
        location,
        category,
        description: desc,
        attendees_count: 1
      })
    });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.message || 'Solo el Admin autorizado en Supabase puede publicar eventos globales.');
    }
    return await resp.json();
  }

  // 6. BLOG COMUNITARIO EN VIVO
  async function fetchBlogPosts() {
    const { url } = getConfig();
    const resp = await fetch(`${url}/rest/v1/blog_posts?select=*&order=created_at.desc&limit=40`, {
      headers: getHeaders(true)
    });
    if (!resp.ok) return null;
    return await resp.json();
  }

  async function createBlogPost({ author, profileTag, category, milestone, title, content }) {
    const { url } = getConfig();
    const session = getSession();
    if (!session?.user?.id) return null;
    const resp = await fetch(`${url}/rest/v1/blog_posts`, {
      method: 'POST',
      headers: { ...getHeaders(true), Prefer: 'return=representation' },
      body: JSON.stringify({
        user_id: session.user.id,
        author_name: author,
        profile_tag: profileTag,
        category,
        milestone,
        title,
        content
      })
    });
    if (!resp.ok) return null;
    return await resp.json();
  }

  return {
    getConfig,
    saveConfig,
    isConfigured,
    getSession,
    setSession,
    signUp,
    signIn,
    fetchMyProfile,
    fetchAllCRMLeads,
    updateLeadStage,
    fetchWellnessEvents,
    createWellnessEvent,
    fetchBlogPosts,
    createBlogPost
  };
})();
