// =========================================================================
// MR. MUÉVASE — CLIENTE SUPABASE ENDURECIDO (AUTH + REFRESH + CRM + BLOG)
// Zero-dependency: HTTPS directo al proyecto oficial (inmutable, CSP-safe)
// =========================================================================

const SUPABASE_SESSION_KEY = 'mr_muevase_supabase_session_v2';

// Credenciales públicas oficiales INMUTABLES de producción (nunca service_role)
const SUPABASE_URL = 'https://dswpqnzgsnryegwbwakm.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_krxYPDqZpxeoquxfn6vcVA_zgmlM07D';

window.MrMuevaseCloud = (function () {
  function isConfigured() {
    return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
  }

  function getSession() {
    try {
      const raw = sessionStorage.getItem(SUPABASE_SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      return s && s.access_token ? s : null;
    } catch {
      return null;
    }
  }

  function setSession(sessionObj) {
    // Limpiar cualquier copia heredada de localStorage por seguridad
    try { localStorage.removeItem('mr_muevase_supabase_session_v1'); } catch {}
    if (!sessionObj) {
      sessionStorage.removeItem(SUPABASE_SESSION_KEY);
      return;
    }
    const expiresIn = Number(sessionObj.expires_in) || 3600;
    const payload = {
      access_token: sessionObj.access_token,
      refresh_token: sessionObj.refresh_token || '',
      expires_at: sessionObj.expires_at || Date.now() + (expiresIn - 60) * 1000,
      user: sessionObj.user || null
    };
    sessionStorage.setItem(SUPABASE_SESSION_KEY, JSON.stringify(payload));
  }

  async function ensureValidSession() {
    const session = getSession();
    if (!session) return null;
    if (session.expires_at && Date.now() < session.expires_at) {
      return session;
    }
    if (!session.refresh_token) {
      setSession(null);
      return null;
    }
    try {
      const resp = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      if (!resp.ok) {
        setSession(null);
        return null;
      }
      const refreshed = await resp.json();
      setSession(refreshed);
      return getSession();
    } catch {
      return session;
    }
  }

  async function getHeaders(useAuth = true) {
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json'
    };
    if (useAuth) {
      const session = await ensureValidSession();
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }
    }
    return headers;
  }

  // 1. REGISTRO EN SUPABASE AUTH
  async function signUp({ name, email, phone, password, profileType, goalKg }) {
    const resp = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: 'POST',
      headers: await getHeaders(false),
      body: JSON.stringify({
        email,
        password,
        data: { name, phone, profile_type: profileType, goal_kg: goalKg }
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data.msg || data.error_description || data.message || 'No se pudo crear la cuenta.');
    }

    if (data.access_token) {
      setSession(data);
    }

    const userId = data.user?.id || data.id;
    if (userId && data.access_token) {
      const authHeaders = await getHeaders(true);
      await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
        method: 'POST',
        headers: { ...authHeaders, Prefer: 'resolution=ignore-duplicates' },
        body: JSON.stringify({ id: userId, email, name, phone, profile_type: profileType, goal_kg: goalKg })
      }).catch(() => {});

      await fetch(`${SUPABASE_URL}/rest/v1/leads_crm`, {
        method: 'POST',
        headers: { ...authHeaders, Prefer: 'resolution=ignore-duplicates' },
        body: JSON.stringify({ user_id: userId, name, email, phone, profile_type: profileType, goal_kg: goalKg, stage: '🆕 Nuevo Ingreso', notes: '' })
      }).catch(() => {});
    }
    return data;
  }

  // 2. LOGIN EN SUPABASE AUTH
  async function signIn(email, password) {
    const resp = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: await getHeaders(false),
      body: JSON.stringify({ email, password })
    });
    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data.error_description || data.msg || 'Correo o contraseña incorrectos.');
    }
    setSession(data);
    return data;
  }

  // 3. CERRAR SESIÓN REAL EN SERVIDOR Y LIMPIAR CLIENTE
  async function signOut() {
    try {
      const session = getSession();
      if (session?.access_token) {
        await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
          method: 'POST',
          headers: await getHeaders(true)
        });
      }
    } catch {}
    setSession(null);
  }

  // 4. OBTENER PERFIL Y ROL VERIFICADO EN SERVIDOR
  async function fetchMyProfile() {
    const session = await ensureValidSession();
    if (!session?.user?.id) return null;
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(session.user.id)}&select=*`, {
      headers: await getHeaders(true)
    });
    if (!resp.ok) return null;
    const rows = await resp.json();
    return rows[0] || null;
  }

  // 5. CRM ADMIN (SOLO FUNCIONA SI RLS CONFIRMA role === 'admin')
  async function fetchAllCRMLeads() {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/leads_crm?select=*&order=created_at.desc`, {
      headers: await getHeaders(true)
    });
    if (!resp.ok) return null;
    return await resp.json();
  }

  async function updateLeadStage(leadId, stage) {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/leads_crm?id=eq.${encodeURIComponent(leadId)}`, {
      method: 'PATCH',
      headers: await getHeaders(true),
      body: JSON.stringify({ stage })
    });
    return resp.ok;
  }

  // 6. EVENTOS WELLNESS EN VIVO
  async function fetchWellnessEvents() {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/wellness_events?is_active=eq.true&order=created_at.asc`, {
      headers: await getHeaders(true)
    });
    if (!resp.ok) return null;
    return await resp.json();
  }

  async function createWellnessEvent({ title, date, location, category, desc }) {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/wellness_events`, {
      method: 'POST',
      headers: { ...(await getHeaders(true)), Prefer: 'return=representation' },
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
      throw new Error(err.message || 'Solo el Admin autorizado en Supabase puede publicar eventos.');
    }
    return await resp.json();
  }

  // 7. BLOG COMUNITARIO EN VIVO + MODERACIÓN ADMIN
  async function fetchBlogPosts() {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/blog_posts?select=*&order=created_at.desc&limit=40`, {
      headers: await getHeaders(true)
    });
    if (!resp.ok) return null;
    return await resp.json();
  }

  async function createBlogPost({ author, profileTag, category, milestone, title, content }) {
    const session = await ensureValidSession();
    if (!session?.user?.id) throw new Error('Inicia sesión para publicar en la comunidad.');
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/blog_posts`, {
      method: 'POST',
      headers: { ...(await getHeaders(true)), Prefer: 'return=representation' },
      body: JSON.stringify({
        user_id: session.user.id,
        author_name: author,
        profile_tag: profileTag,
        category,
        milestone,
        title,
        content,
        is_featured: false,
        fire_count: 1,
        heart_count: 1,
        clap_count: 1
      })
    });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.message || 'No se pudo publicar el avance (revisa el límite por hora).');
    }
    return await resp.json();
  }

  async function deleteBlogPost(postId) {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/blog_posts?id=eq.${encodeURIComponent(postId)}`, {
      method: 'DELETE',
      headers: await getHeaders(true)
    });
    return resp.ok;
  }

  // 8. SINCRONIZACIÓN DE PROGRESO DEL USUARIO ENTRE DISPOSITIVOS
  async function fetchUserProgress() {
    const session = await ensureValidSession();
    if (!session?.user?.id) return null;
    const resp = await fetch(
      `${SUPABASE_URL}/rest/v1/user_progress?user_id=eq.${encodeURIComponent(session.user.id)}&select=*`,
      { headers: await getHeaders(true) }
    );
    if (!resp.ok) return null;
    const rows = await resp.json();
    return rows[0] || null;
  }

  async function saveUserProgress({ xp, coins, streak, lastActiveDate, progressJson }) {
    const session = await ensureValidSession();
    if (!session?.user?.id) return false;
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/user_progress`, {
      method: 'POST',
      headers: { ...(await getHeaders(true)), Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({
        user_id: session.user.id,
        xp: Math.max(0, Number(xp) || 0),
        coins: Math.max(0, Number(coins) || 0),
        streak: Math.max(1, Number(streak) || 1),
        last_active_date: String(lastActiveDate || '').slice(0, 20),
        progress_json: progressJson || {},
        updated_at: new Date().toISOString()
      })
    });
    return resp.ok;
  }

  async function saveCommitmentPhoto(photoDataUrl) {
    const session = await ensureValidSession();
    if (!session?.user?.id) return false;
    if (typeof photoDataUrl !== 'string' || !photoDataUrl) return false;
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/user_progress`, {
      method: 'POST',
      headers: { ...(await getHeaders(true)), Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({
        user_id: session.user.id,
        commitment_photo: photoDataUrl,
        updated_at: new Date().toISOString()
      })
    });
    return resp.ok;
  }

  return {
    isConfigured,
    getSession,
    setSession,
    ensureValidSession,
    signUp,
    signIn,
    signOut,
    fetchMyProfile,
    fetchAllCRMLeads,
    updateLeadStage,
    fetchWellnessEvents,
    createWellnessEvent,
    fetchBlogPosts,
    createBlogPost,
    deleteBlogPost,
    fetchUserProgress,
    saveUserProgress,
    saveCommitmentPhoto
  };
})();
