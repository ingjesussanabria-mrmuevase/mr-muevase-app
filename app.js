// =========================================================================
// MR. MUÉVASE — STITCH HEROIC QUEST UI + LOGIN SEGURO + CRM + EVENTOS + COACH
// Versión 5.0 — Hardening de Seguridad (PBKDF2, Anti-XSS, Anti-CSV Injection)
// =========================================================================

const STORAGE_KEY = 'mr_muevase_app_state_v5';
const ACCOUNTS_KEY = 'mr_muevase_accounts_v1';
const ADMIN_CRED_KEY = 'mr_muevase_admin_cred_v1';
const ADMIN_SESSION_KEY = 'mr_muevase_admin_session_v1';
const LOGIN_ATTEMPTS_KEY = 'mr_muevase_login_lockout_v1';

const HAPPINESS_HABITS_POOL = [
  'Dile "Te amo" mirándolo a los ojos o con un mensaje sincero a alguien importante para ti.',
  'Dale un abrazo de al menos 20 segundos a alguien que quieras hoy (libera oxitocina y paz).',
  'Mándale un mensaje de voz a una persona especial que hace mucho tiempo no ves.',
  'Dedica 10 minutos hoy a algo que te haga genuinamente feliz y sonríe frente al espejo.',
  'Perdona de corazón un resentimiento pasado para caminar más ligero hoy.',
  'Sorprende a alguien con un cumplido sincero y agradece un logro propio de esta semana.'
];

const DAILY_BOSSES = [
  {
    emoji: '👹',
    name: 'El Monstruo del Azúcar y la Excusa',
    taunt: '“¡Cada check que marcas en Fisiología, Enfoque o Lenguaje me quita vida!”'
  },
  {
    emoji: '🛋️',
    name: 'El Gigante del Sofá y la Apatía',
    taunt: '“¡Quería que hoy no te movieras, pero tus pasos NEAT me están derrotando!”'
  },
  {
    emoji: '🌧️',
    name: 'El Fantasma de la Cabeza Baja',
    taunt: '“¡No soporto cuando sonríes, agradeces y te hablas con amor frente al espejo!”'
  }
];

const LIGHTNING_QUESTS = [
  '⚡ ¡Ponte de pie, saca el pecho con orgullo, levanta los brazos en V y respira profundo 5 veces!',
  '💧 ¡Levántate por un vaso de agua natural fresca y bébelo agradeciendo a tu cuerpo!',
  '👟 ¡Marcha en tu propio lugar durante 60 segundos con una sonrisa de campeón!',
  '💌 ¡Mándale un mensaje de cariño o gratitud a alguien que quieras mucho!',
  '🪞 ¡Mírate al espejo, sonríe y di en voz alta: "Soy poderoso y hoy cumplo mi palabra"!'
];

const SHOP_REWARDS = [
  { id: 'reward_music', icon: '🎧', title: '30 Min de mi Música o Serie sin culpa', desc: 'Descanso merecido tras tus pasos de bebé.', cost: 40 },
  { id: 'reward_shield', icon: '🛡️', title: 'Escudo Protector de Racha (+1 Día)', desc: 'Suma +1 día extra a tu contador de constancia.', cost: 60 },
  { id: 'reward_spa', icon: '🛀', title: 'Noche de Autocuidado Rey/Reina', desc: 'Ducha relajante y descanso reparador temprano.', cost: 80 },
  { id: 'reward_outfit', icon: '👕', title: 'Fondo para Ropa de mi Nueva Talla', desc: 'Ahorro simbólico para celebrar tu nueva talla.', cost: 100 }
];

const MANIFESTO_TOPICS = {
  poder: '“¡Hoy será un día increíble! ¡Siempre me va bien! ¡Soy poderoso, tengo disciplina y todo conspira a mi favor!”',
  salud: '“¡Cuido mi cuerpo con respeto, paciencia y cariño! Hoy elijo comida real y movimiento a mi propio ritmo.”',
  dinero: '“¡Hoy abro las puertas a la abundancia económica! Mi energía alta crea oportunidades y prosperidad.”',
  pareja: '“¡Doy y recibo amor sano y sincero! Empiezo amándome a mí mismo y atraigo relaciones llenas de paz.”',
  exito: '“¡Hoy avanzo con enfoque total en mis proyectos! Donde pongo mi disciplina, cosecho grandes resultados.”'
};

const INITIAL_WELLNESS_EVENTS = [
  {
    id: 'evt-live-oficial',
    title: '🔥 En Vivo de Entrenamiento Mr. Muévase',
    date: 'Lun a Vie y Dom • 19:30 hrs (CDMX)',
    location: 'TikTok Live @mr_muevase (Sábado descanso)',
    category: 'Live Entrenamiento',
    desc: 'Entrenamiento adaptado en comunidad de Lunes a Viernes y Domingos a las 19:30 hrs (hora CDMX). ¡Solo descansamos los sábados!',
    attendees: 0,
    joined: false
  },
  {
    id: 'evt-caminata-am',
    title: '👟 Salida a Caminar en Grupo — Turno Mañana',
    date: 'Sábados • 09:00 hrs (CDMX)',
    location: 'Salida Comunitaria 3K / 5K (Pasos de Bebé)',
    category: 'Caminata Grupal',
    desc: 'Salida sabatina matutina adaptada para todos los niveles (Grado I, II, III y familias). ¡A caminar, convivir y sumar pasos NEAT juntos!',
    attendees: 0,
    joined: false
  },
  {
    id: 'evt-caminata-pm',
    title: '🌇 Salida a Caminar en Grupo — Turno Tarde',
    date: 'Sábados • 17:00 hrs (CDMX)',
    location: 'Salida Comunitaria 3K / 5K (Pasos de Bebé)',
    category: 'Caminata Grupal',
    desc: '¿No pudiste en la mañana? Únete a la salida sabatina de las 17:00 hrs para cerrar el sábado en movimiento y comunidad.',
    attendees: 0,
    joined: false
  },
  {
    id: 'evt-proximos-wellness',
    title: '🧘‍♂️ Meditación y Convivencia Saludable (Próximos)',
    date: 'Aviso en Vivo • Próximamente',
    location: 'Notificación Oficial de la Comunidad',
    category: 'Wellness & Comunidad',
    desc: 'Las fechas especiales de meditación guiada y comidas/convivencias saludables se notificarán directamente aquí en la app para toda la tribu.',
    attendees: 0,
    joined: false
  }
];

const INITIAL_BLOG_POSTS = [
  {
    id: 'founder-story-1',
    author: 'Jesús Sanabria (Mr. Muévase)',
    profileTag: 'Fundador • Experiencia personal',
    category: 'Avance de Peso y Hábitos',
    milestone: '🔥 Bienvenida Oficial Mr. Muévase',
    title: '¡Bienvenido(a) a la comunidad Mr. Muévase! Aquí vamos con pasos de bebé',
    content:
      '¡Hola familia Mr. Muévase! Creé esta comunidad a partir de mi propia experiencia personal transformando mis hábitos con mentalidad, ejercicio adaptado, comida sencilla y disciplina.\n\nCada cuerpo y cada proceso médico es distinto — por eso aquí celebramos tu progreso real sin culpas ni perfeccionismo. Comparte aquí tus avances reales para inspirar a otros miembros de la tribu.',
    date: 'Bienvenida Oficial',
    featured: true,
    image: '',
    reactions: { fire: 1, heart: 1, clap: 1 },
    comments: []
  }
];

const defaultState = {
  user: null,
  healthFlags: {
    diabetes: false,
    bp: false,
    joints: false
  },
  privacyAccepted: false,
  xp: 50,
  coins: 50,
  soundEnabled: true,
  bossIndex: 0,
  leadsDatabase: [],
  adminConfig: {
    ownerEmail: '',
    ownerWhatsapp: '',
    webhookUrl: ''
  },
  wellnessEvents: INITIAL_WELLNESS_EVENTS,
  lastActiveDate: '',
  streak: 1,
  photoDataUrl: '',
  pendingPhotoSync: false,
  visionKgText: '',
  futureVisionText: '',
  visionTraits: ['⚡ Más Energía', '😁 Orgullo y Paz'],
  activeManifestTopic: 'poder',
  stepsGoal: 3000,
  currentSteps: 0,
  stairsCount: 0,
  checks: {
    fis_postura: false,
    fis_rutina_yt: false,
    fis_movimiento: false,
    fis_neat: false,
    fis_extra: false,
    enf_objetivos: false,
    enf_foto_paciencia: false,
    enf_impulso: false,
    enf_terminacion: false,
    enf_reflexion: false,
    enf_celebracion: false,
    len_meditar: false,
    len_alimentos: false,
    len_habitos_felicidad: false,
    len_manifestar: false,
    len_gratitud: false,
    len_amor: false,
    len_sueno: false
  },
  subChecks: {
    ruleNoSugar: false,
    ruleNoUltra: false,
    manifestMorning: false,
    manifestNight: false,
    impulseDays: { L: false, M: false, X: false, J: false, V: false, S: false, D: false },
    habits7: { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false }
  },
  inputs: {
    fisEjercicio: '',
    fisExtra: '',
    goalShortText: '',
    goalShortPct: 0,
    goalMediumText: '',
    goalMediumPct: 0,
    goalLongText: '',
    goalLongPct: 0,
    enfImpulsoMinimo: '',
    enfTerminacion: '',
    enfReflexion: '',
    enfReflexionLearning: '',
    enfCelebracion: '',
    habitInput1: '',
    habitInput2: '',
    habitInput3: '',
    habitInput4: '',
    habitInput5: '',
    habitInput6: '',
    habitInput7: '',
    lenManifiestoCustom: '',
    lenGratitud: '',
    lenAmorAction: 'espejo',
    lenAmorNote: '',
    sleepHours: 7.5,
    sleepQuality: 'Excelente'
  },
  releasedBurdens: [],
  victoriesWall: [],
  blogPosts: INITIAL_BLOG_POSTS,
  weekendInventories: [],
  dailySnapshots: []
};

let state = loadState();
let currentHabitIndex = 0;
let powerPoseInterval = null;
let breatheInterval = null;
let ritualInterval = null;
let questTimerInterval = null;
let pendingBlogImageData = '';
let audioCtx = null;
let lastExternalSubmitAt = 0;
let currentCoachMode = 'daily';

// =========================================================================
// SEGURIDAD: CRIPTOGRAFÍA WEB CRYPTO (PBKDF2 + SHA-256) Y SANITIZACIÓN
// =========================================================================
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeImageDataUrl(url) {
  if (typeof url !== 'string') return false;
  return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url);
}

function isValidHttpsUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function sanitizeCsvCell(value) {
  let str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str; // Previene CSV Formula Injection en Excel
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function bytesToHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return arr;
}

async function hashPasswordPBKDF2(password, existingSaltHex = null) {
  const enc = new TextEncoder();
  const salt = existingSaltHex ? hexToBytes(existingSaltHex) : crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const derivedBits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return {
    saltHex: bytesToHex(salt),
    hashHex: bytesToHex(new Uint8Array(derivedBits))
  };
}

function getLockoutInfo(scope) {
  try {
    const all = JSON.parse(localStorage.getItem(LOGIN_ATTEMPTS_KEY) || '{}');
    return all[scope] || { fails: 0, lockedUntil: 0 };
  } catch {
    return { fails: 0, lockedUntil: 0 };
  }
}

function recordAuthAttempt(scope, success) {
  try {
    const all = JSON.parse(localStorage.getItem(LOGIN_ATTEMPTS_KEY) || '{}');
    if (success) {
      all[scope] = { fails: 0, lockedUntil: 0 };
    } else {
      const cur = all[scope] || { fails: 0, lockedUntil: 0 };
      cur.fails += 1;
      if (cur.fails >= 5) {
        cur.lockedUntil = Date.now() + 5 * 60 * 1000; // 5 minutos de bloqueo
        cur.fails = 0;
      }
      all[scope] = cur;
    }
    localStorage.setItem(LOGIN_ATTEMPTS_KEY, JSON.stringify(all));
  } catch {}
}

let crmLeadsMemory = []; // Leads CRM estrictamente en memoria RAM (nunca en localStorage)

function compressImageToSafeDataUrl(file, maxWidth = 640, quality = 0.82, maxChars = 0) {
  return new Promise((resolve, reject) => {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      reject(new Error('Formato no permitido. Usa PNG, JPG, WEBP o GIF.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('La imagen supera 5 MB. Elige una foto más ligera.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const renderAt = (w, q) => {
          const scale = Math.min(1, w / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL('image/webp', q);
        };
        let outUrl = renderAt(maxWidth, quality);
        if (maxChars > 0 && outUrl.length > maxChars) {
          const steps = [
            [200, 0.55],
            [160, 0.48],
            [130, 0.42],
            [110, 0.36]
          ];
          for (const [w, q] of steps) {
            outUrl = renderAt(w, q);
            if (outUrl.length <= maxChars) break;
          }
        }
        resolve(outUrl);
      };
      img.onerror = () => reject(new Error('No se pudo procesar la imagen.'));
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// =========================================================================
// CARGA Y GUARDADO DE ESTADO (SIN PII DE CRM NI CONTRASEÑAS EN LOCALSTORAGE)
// =========================================================================
function loadState() {
  try {
    // Limpiar claves locales heredadas que ya fueron reemplazadas por Supabase Auth
    localStorage.removeItem(ACCOUNTS_KEY);
    localStorage.removeItem(ADMIN_CRED_KEY);
    sessionStorage.removeItem(ADMIN_SESSION_KEY);

    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('mr_muevase_app_state_v4') ||
      localStorage.getItem('mr_muevase_app_state_v3');
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      xp: Number(parsed.xp) || 50,
      coins: Number(parsed.coins) || 50,
      adminConfig: { ...defaultState.adminConfig, ...(parsed.adminConfig || {}) },
      checks: { ...defaultState.checks, ...(parsed.checks || {}) },
      subChecks: {
        ...defaultState.subChecks,
        ...(parsed.subChecks || {}),
        impulseDays: { ...defaultState.subChecks.impulseDays, ...(parsed.subChecks?.impulseDays || {}) },
        habits7: { ...defaultState.subChecks.habits7, ...(parsed.subChecks?.habits7 || {}) }
      },
      inputs: { ...defaultState.inputs, ...(parsed.inputs || {}) },
      visionTraits: Array.isArray(parsed.visionTraits) ? parsed.visionTraits : defaultState.visionTraits,
      wellnessEvents:
        parsed.wellnessEvents?.length && parsed.wellnessEvents.some((e) => e.id === 'evt-live-oficial')
          ? parsed.wellnessEvents
          : INITIAL_WELLNESS_EVENTS,
      leadsDatabase: [],
      blogPosts: parsed.blogPosts?.length ? parsed.blogPosts : INITIAL_BLOG_POSTS
    };
  } catch {
    return structuredClone(defaultState);
  }
}

let cloudProgressSaveTimer = null;
let isApplyingCloudProgress = false;

function buildCloudProgressPayload() {
  const safeInputs = {};
  Object.entries(state.inputs || {}).forEach(([k, v]) => {
    safeInputs[k] = typeof v === 'string' ? v.slice(0, 500) : v;
  });
  const progressJson = {
    checks: state.checks,
    subChecks: state.subChecks,
    inputs: safeInputs,
    stepsGoal: state.stepsGoal,
    currentSteps: state.currentSteps,
    stairsCount: state.stairsCount,
    visionKgText: String(state.visionKgText || '').slice(0, 140),
    futureVisionText: String(state.futureVisionText || '').slice(0, 240),
    visionTraits: state.visionTraits,
    healthFlags: state.healthFlags,
    dailySnapshots: (state.dailySnapshots || []).slice(0, 30),
    weekendInventories: (state.weekendInventories || []).slice(0, 20),
    releasedBurdens: (state.releasedBurdens || []).slice(0, 15),
    victoriesWall: (state.victoriesWall || []).slice(0, 15)
  };

  // Garantizar que progress_json siempre quede por debajo del límite de 32 KB en Supabase
  // (la foto de compromiso se guarda aparte en la columna commitment_photo)
  const byteSize = (obj) => new TextEncoder().encode(JSON.stringify(obj)).length;
  if (byteSize(progressJson) > 30000) {
    progressJson.dailySnapshots = progressJson.dailySnapshots.slice(0, 10);
    progressJson.weekendInventories = progressJson.weekendInventories.slice(0, 8);
  }
  if (byteSize(progressJson) > 30000) {
    progressJson.dailySnapshots = progressJson.dailySnapshots.slice(0, 5);
    progressJson.weekendInventories = progressJson.weekendInventories.slice(0, 4);
  }

  return {
    xp: Number(state.xp) || 50,
    coins: Number(state.coins) || 50,
    streak: Number(state.streak) || 1,
    lastActiveDate: state.lastActiveDate || getLocalDateKey(),
    progressJson
  };
}

async function trySyncCommitmentPhoto({ notifyOnFail = false } = {}) {
  if (!state.pendingPhotoSync || !state.photoDataUrl || !isSafeImageDataUrl(state.photoDataUrl)) {
    return true;
  }
  if (!window.MrMuevaseCloud?.getSession()) {
    if (notifyOnFail) {
      showToast('📸 Foto guardada en tu celular. Se subirá a la nube al iniciar sesión.');
    }
    return false;
  }
  try {
    const ok = await window.MrMuevaseCloud.saveCommitmentPhoto(state.photoDataUrl);
    if (ok) {
      state.pendingPhotoSync = false;
      saveState();
      return true;
    }
  } catch {}
  if (notifyOnFail) {
    showToast('⚠️ Foto guardada en tu celular, pero sin conexión a la nube. Se reintentará automáticamente.');
  }
  return false;
}

async function flushCloudProgressSaveNow() {
  if (cloudProgressSaveTimer) {
    clearTimeout(cloudProgressSaveTimer);
    cloudProgressSaveTimer = null;
  }
  if (isApplyingCloudProgress || !window.MrMuevaseCloud?.getSession()) return false;
  try {
    const progOk = await window.MrMuevaseCloud.saveUserProgress(buildCloudProgressPayload());
    const photoOk = await trySyncCommitmentPhoto({ notifyOnFail: false });
    return Boolean(progOk && photoOk);
  } catch {
    return false;
  }
}

function scheduleCloudProgressSave() {
  if (isApplyingCloudProgress || !window.MrMuevaseCloud?.getSession()) return;
  if (cloudProgressSaveTimer) clearTimeout(cloudProgressSaveTimer);
  cloudProgressSaveTimer = setTimeout(() => {
    cloudProgressSaveTimer = null;
    window.MrMuevaseCloud.saveUserProgress(buildCloudProgressPayload()).catch(() => {});
  }, 1500);
}

function saveState() {
  try {
    // Nunca persistir leadsDatabase ni roles privilegiados en localStorage
    const safeToPersist = {
      ...state,
      leadsDatabase: [],
      user: state.user
        ? {
            name: state.user.name,
            email: state.user.email,
            profile: state.user.profile,
            goalKg: state.user.goalKg
          }
        : null
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safeToPersist));
    scheduleCloudProgressSave();
  } catch (e) {
    console.warn('Error guardando estado:', e);
  }
}

// =========================================================================
// AUDIO ARCADE & CELEBRACIONES
// =========================================================================
function playGameSound(type = 'coin') {
  if (!state.soundEnabled) return;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    if (type === 'coin') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now);
      osc.frequency.setValueAtTime(1318.51, now + 0.08);
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    } else {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.14, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.25);
      });
    }
  } catch {}
}

function awardXPAndCoins(xpAmount, coinsAmount, reasonText = '') {
  state.xp = Math.max(0, (Number(state.xp) || 0) + xpAmount);
  state.coins = Math.max(0, (Number(state.coins) || 0) + coinsAmount);
  saveState();
  playGameSound(xpAmount >= 50 ? 'fanfare' : 'coin');
  spawnFloatingXPPopup(`+${xpAmount} XP • +${coinsAmount} 🪙`);

  const bossBox = document.getElementById('rpg-boss-box');
  if (bossBox) {
    bossBox.classList.remove('boss-hit');
    void bossBox.offsetWidth;
    bossBox.classList.add('boss-hit');
  }
  updateBatteryUI();
  renderArcadeView();
  renderCoachSummary(currentCoachMode);
  if (reasonText) showToast(`${reasonText} (+${xpAmount} XP, +${coinsAmount} 🪙)`);
}

function spawnFloatingXPPopup(text) {
  const popup = document.createElement('div');
  popup.className = 'floating-xp-popup';
  popup.textContent = text;
  popup.style.left = `${36 + Math.random() * 24}%`;
  popup.style.top = '32%';
  document.body.appendChild(popup);
  setTimeout(() => popup.remove(), 1200);
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function launchConfetti() {
  const layer = document.getElementById('celebration-fx-layer');
  if (!layer) return;
  const colors = ['#f25c22', '#ffd028', '#00e3fd', '#17b890', '#8b5cf6'];
  for (let i = 0; i < 32; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.35}s`;
    layer.appendChild(piece);
    setTimeout(() => piece.remove(), 2400);
  }
}

// =========================================================================
// REINICIO DIARIO AUTOMÁTICO (PILA DE FELICIDAD, PASOS, JEFE Y RACHA)
// =========================================================================
function getLocalDateKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function resetDailyBoardState({ incrementStreak = false, snapshotLabel = '' } = {}) {
  const prevChecksDone = Object.values(state.checks || {}).filter(Boolean).length;
  const prevPct = Math.round((prevChecksDone / 18) * 100);

  if (prevChecksDone > 0) {
    state.dailySnapshots.unshift({
      date: snapshotLabel || `Cierre ${getLocalDateKey()}`,
      pct: prevPct,
      steps: Number(state.currentSteps) || 0,
      reflexion: state.inputs.enfReflexion || `Completaste ${prevChecksDone}/18 hábitos ese día.`
    });
  }

  if (incrementStreak && prevChecksDone > 0) {
    state.streak = (Number(state.streak) || 1) + 1;
  }

  Object.keys(state.checks).forEach((k) => {
    state.checks[k] = false;
  });
  state.subChecks.ruleNoSugar = false;
  state.subChecks.ruleNoUltra = false;
  state.subChecks.manifestMorning = false;
  state.subChecks.manifestNight = false;
  state.currentSteps = 0;
  state.stairsCount = 0;
  state.bossIndex = ((Number(state.bossIndex) || 0) + 1) % DAILY_BOSSES.length;
  state.lastActiveDate = getLocalDateKey();
  saveState();
}

function refreshAllDailyWidgetsUI() {
  const ruleSugar = document.getElementById('rule-no-sugar');
  const ruleUltra = document.getElementById('rule-no-ultra');
  const manMorn = document.getElementById('manifest-morning');
  const manNight = document.getElementById('manifest-night');
  if (ruleSugar) ruleSugar.checked = false;
  if (ruleUltra) ruleUltra.checked = false;
  if (manMorn) manMorn.checked = false;
  if (manNight) manNight.checked = false;

  const stepsSlider = document.getElementById('steps-slider');
  const curStepsEl = document.getElementById('current-steps-label');
  const stairsEl = document.getElementById('stairs-count');
  if (stepsSlider) stepsSlider.value = 0;
  if (curStepsEl) curStepsEl.textContent = '0';
  if (stairsEl) stairsEl.textContent = '0';

  syncCheckboxesFromState();
  updateUserHeaderUI();
  updateBatteryUI();
  renderHistoryLists();
  renderBurdensAndVictoriesUI();
  renderCoachSummary(currentCoachMode);
  renderArcadeView();
}

function renderBurdensAndVictoriesUI() {
  const burdensBox = document.getElementById('released-burdens-list');
  if (burdensBox) {
    burdensBox.innerHTML = (state.releasedBurdens || [])
      .slice(0, 3)
      .map((x) => `<div class="mini-tag-item">🕊️ ${escapeHtml(x)}</div>`)
      .join('');
  }
  const victoriesBox = document.getElementById('victories-wall-list');
  if (victoriesBox) {
    victoriesBox.innerHTML = (state.victoriesWall || [])
      .slice(0, 3)
      .map((v) => `<div class="mini-tag-item">🌟 ${escapeHtml(v)}</div>`)
      .join('');
  }
}

function checkAndRunDailyReset(refreshLiveUI = false) {
  const todayKey = getLocalDateKey();
  if (!state.lastActiveDate) {
    state.lastActiveDate = todayKey;
    saveState();
    return;
  }
  if (state.lastActiveDate === todayKey) return;

  const prevDate = new Date(`${state.lastActiveDate}T00:00:00`);
  const currDate = new Date(`${todayKey}T00:00:00`);
  const diffDays = Math.round((currDate - prevDate) / (1000 * 60 * 60 * 24));
  const prevLabel = `Cierre ${state.lastActiveDate}`;

  // Racha honesta y compasiva: 1 día de gracia (diffDays <= 2); si pasaron más de 2 días, reinicia a Día 1 sin perder XP ni medallas
  const streakWasReset = diffDays > 2;
  if (streakWasReset) {
    state.streak = 1;
  }
  resetDailyBoardState({ incrementStreak: diffDays <= 2, snapshotLabel: prevLabel });

  if (refreshLiveUI) {
    refreshAllDailyWidgetsUI();
  }

  setTimeout(() => {
    if (streakWasReset) {
      showToast('🌅 ¡Qué gusto tenerte de vuelta! Hoy empezamos una nueva racha desde Día 1 (tu XP y medallas siguen intactas).');
    } else {
      showToast(`🌅 ¡Nuevo día en Mr. Muévase! Tu Pila inició en 0% para tu nueva partida (Racha: 🔥 ${state.streak}d).`);
    }
  }, 400);
}

// Detectar cambio de día aunque el usuario deje la app abierta en su celular sin recargar
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    checkAndRunDailyReset(true);
  }
});
window.addEventListener('focus', () => {
  checkAndRunDailyReset(true);
});

// =========================================================================
// ARRANQUE PRINCIPAL
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  checkAndRunDailyReset(false);
  const btnNewDay = document.getElementById('btn-manual-new-day');
  if (btnNewDay) {
    btnNewDay.addEventListener('click', () => {
      if (!confirm('¿Guardar tu avance actual en el historial y reiniciar tu Pila de Felicidad a 0% para empezar un nuevo día?')) {
        return;
      }
      resetDailyBoardState({ incrementStreak: true, snapshotLabel: `Cierre manual (${new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })})` });
      refreshAllDailyWidgetsUI();
      showToast(`🌅 ¡Nuevo día iniciado! Tu XP y Monedas siguen intactos (Racha: 🔥 ${state.streak}d).`);
    });
  }
  initSecureAuth();
  initAdminCRMPanel();
  initNavigationTabs();
  initRPGArenaAndRoulette();
  initVisionMirror();
  initChecklistsAndInputs();
  initEnfoqueDeepKeysAndHabits();
  initLenguajeManifestAndLove();
  initNEATSteps();
  initTimersAndExactMeditation();
  initScheduleModeSync();
  initWellnessEvents();
  initCoachSummaryAgent();
  initBlog();
  initHistoryAndInventory();
  initPWAAndAccessibility();
  updateBatteryUI();
  renderArcadeView();
  syncCloudData(false);
});

async function syncCloudData(includeAdminCRM = false) {
  const cloud = window.MrMuevaseCloud;
  if (!cloud || !cloud.isConfigured()) return;

  try {
    // Restaurar progreso personal del usuario desde la nube si tiene sesión activa
    if (cloud.getSession()) {
      const cloudProg = await cloud.fetchUserProgress();
      if (cloudProg && cloudProg.progress_json) {
        isApplyingCloudProgress = true;
        const pj = cloudProg.progress_json;
        const localDate = state.lastActiveDate || '';
        const cloudDate = cloudProg.last_active_date || '';
        const cloudChecksCount = pj.checks ? Object.values(pj.checks).filter(Boolean).length : 0;
        const localChecksCount = Object.values(state.checks || {}).filter(Boolean).length;
        const cloudIsNewer = !!cloudDate && (!localDate || cloudDate > localDate);
        const sameDayCloudHasProgress = !!cloudDate && cloudDate === localDate && localChecksCount === 0 && cloudChecksCount > 0;

        state.xp = Math.max(Number(state.xp) || 0, Number(cloudProg.xp) || 50);
        state.coins = Math.max(Number(state.coins) || 0, Number(cloudProg.coins) || 50);

        if (cloudIsNewer) {
          state.streak = Number(cloudProg.streak) || 1;
          state.lastActiveDate = cloudDate;
        } else if (sameDayCloudHasProgress) {
          state.streak = Number(cloudProg.streak) || 1;
        }

        if (cloudIsNewer || !localDate) {
          if (pj.checks) state.checks = { ...state.checks, ...pj.checks };
          if (pj.subChecks) {
            state.subChecks = {
              ...state.subChecks,
              ...pj.subChecks,
              impulseDays: { ...state.subChecks.impulseDays, ...(pj.subChecks.impulseDays || {}) },
              habits7: { ...state.subChecks.habits7, ...(pj.subChecks.habits7 || {}) }
            };
          }
          if (typeof pj.currentSteps === 'number') state.currentSteps = pj.currentSteps;
          if (typeof pj.stairsCount === 'number') state.stairsCount = pj.stairsCount;
        } else if (cloudDate === localDate) {
          // Mismo día en dos dispositivos: combinar checks (OR) y conservar el mayor avance de pasos/escaleras
          if (pj.checks) {
            Object.keys(state.checks).forEach((k) => {
              state.checks[k] = Boolean(state.checks[k] || pj.checks[k]);
            });
          }
          if (pj.subChecks) {
            state.subChecks.ruleNoSugar = Boolean(state.subChecks.ruleNoSugar || pj.subChecks.ruleNoSugar);
            state.subChecks.ruleNoUltra = Boolean(state.subChecks.ruleNoUltra || pj.subChecks.ruleNoUltra);
            state.subChecks.manifestMorning = Boolean(state.subChecks.manifestMorning || pj.subChecks.manifestMorning);
            state.subChecks.manifestNight = Boolean(state.subChecks.manifestNight || pj.subChecks.manifestNight);
            if (pj.subChecks.impulseDays) {
              Object.keys(state.subChecks.impulseDays).forEach((d) => {
                state.subChecks.impulseDays[d] = Boolean(state.subChecks.impulseDays[d] || pj.subChecks.impulseDays[d]);
              });
            }
            if (pj.subChecks.habits7) {
              Object.keys(state.subChecks.habits7).forEach((h) => {
                state.subChecks.habits7[h] = Boolean(state.subChecks.habits7[h] || pj.subChecks.habits7[h]);
              });
            }
          }
          if (typeof pj.currentSteps === 'number') state.currentSteps = Math.max(Number(state.currentSteps) || 0, pj.currentSteps);
          if (typeof pj.stairsCount === 'number') state.stairsCount = Math.max(Number(state.stairsCount) || 0, pj.stairsCount);
        }
        if (pj.inputs) state.inputs = { ...state.inputs, ...pj.inputs };
        if (typeof pj.stepsGoal === 'number') state.stepsGoal = pj.stepsGoal;
        const cloudPhoto =
          (typeof cloudProg.commitment_photo === 'string' && isSafeImageDataUrl(cloudProg.commitment_photo) && cloudProg.commitment_photo) ||
          (typeof pj.photoDataUrl === 'string' && isSafeImageDataUrl(pj.photoDataUrl) && pj.photoDataUrl) ||
          '';
        if (state.pendingPhotoSync && state.photoDataUrl && isSafeImageDataUrl(state.photoDataUrl)) {
          // Conservar foto local pendiente de subir y reintentar subida a la nube
          renderCurrentPhoto(state.photoDataUrl);
        } else if (cloudPhoto) {
          state.photoDataUrl = cloudPhoto;
          renderCurrentPhoto(cloudPhoto);
        }
        if (typeof pj.visionKgText === 'string') state.visionKgText = pj.visionKgText;
        if (typeof pj.futureVisionText === 'string') state.futureVisionText = pj.futureVisionText;
        if (Array.isArray(pj.visionTraits)) state.visionTraits = pj.visionTraits;
        if (pj.healthFlags) state.healthFlags = { ...state.healthFlags, ...pj.healthFlags };
        if (Array.isArray(pj.dailySnapshots) && pj.dailySnapshots.length) state.dailySnapshots = pj.dailySnapshots;
        if (Array.isArray(pj.weekendInventories) && pj.weekendInventories.length) state.weekendInventories = pj.weekendInventories;
        if (Array.isArray(pj.releasedBurdens) && pj.releasedBurdens.length) state.releasedBurdens = pj.releasedBurdens;
        if (Array.isArray(pj.victoriesWall) && pj.victoriesWall.length) state.victoriesWall = pj.victoriesWall;

        const healthBanner = document.getElementById('health-adapted-banner');
        if (healthBanner) {
          const hf = state.healthFlags || {};
          healthBanner.classList.toggle('hidden', !(hf.diabetes || hf.bp || hf.joints));
        }

        checkAndRunDailyReset(false);
        renderVisionCard();
        refreshAllDailyWidgetsUI();
        isApplyingCloudProgress = false;
        if (state.pendingPhotoSync) {
          trySyncCommitmentPhoto({ notifyOnFail: false });
        }
      } else {
        // Si es su primera vez con la tabla en la nube, subir su progreso actual y foto pendiente
        scheduleCloudProgressSave();
        if (state.pendingPhotoSync) {
          trySyncCommitmentPhoto({ notifyOnFail: false });
        }
      }
    }

    const cloudEvents = await cloud.fetchWellnessEvents();
    if (Array.isArray(cloudEvents) && cloudEvents.length) {
      const joinedMap = new Map((state.wellnessEvents || []).map((e) => [e.id, !!e.joined]));
      state.wellnessEvents = cloudEvents.map((ev) => ({
        id: ev.id,
        title: ev.title,
        date: ev.event_date,
        location: ev.location,
        category: ev.category,
        desc: ev.description || '',
        attendees: Number(ev.attendees_count) || 0,
        joined: joinedMap.get(ev.id) || false
      }));
      renderWellnessEvents();
    }

    const cloudPosts = await cloud.fetchBlogPosts();
    if (Array.isArray(cloudPosts) && cloudPosts.length) {
      state.blogPosts = cloudPosts.map((p) => ({
        id: p.id,
        author: p.author_name,
        profileTag: p.profile_tag || 'Comunidad Mr. Muévase',
        category: p.category || 'Avance de Peso y Hábitos',
        milestone: p.milestone || '⚡ Felicidad = Progreso',
        title: p.title,
        content: p.content,
        date: new Date(p.created_at).toLocaleDateString('es-MX'),
        featured: !!p.is_featured,
        image: '',
        reactions: {
          fire: Number(p.fire_count) || 1,
          heart: Number(p.heart_count) || 1,
          clap: Number(p.clap_count) || 1
        },
        comments: []
      }));
      renderBlogFeed();
    }

    if (includeAdminCRM && isVerifiedCloudAdmin) {
      const cloudLeads = await cloud.fetchAllCRMLeads();
      if (Array.isArray(cloudLeads)) {
        crmLeadsMemory = cloudLeads.map((l) => ({
          id: l.id,
          date: new Date(l.created_at).toLocaleDateString('es-MX'),
          name: l.name,
          email: l.email,
          phone: l.phone,
          profile: l.profile_type || 'Comunidad',
          goalKg: l.goal_kg || '',
          stage: l.stage || '🆕 Nuevo Ingreso'
        }));
        renderCRMLeadsTable();
      }
    }
    saveState();
  } catch (err) {
    console.warn('Sincronización Supabase:', err);
  }
}

let isVerifiedCloudAdmin = false;

async function refreshVerifiedAdminUI() {
  const btnOpen = document.getElementById('btn-open-admin-gate');
  isVerifiedCloudAdmin = false;
  if (window.MrMuevaseCloud?.getSession()) {
    const profile = await window.MrMuevaseCloud.fetchMyProfile();
    if (profile && profile.role === 'admin') {
      isVerifiedCloudAdmin = true;
      if (state.user) state.user.role = 'admin';
    }
  }
  if (btnOpen) {
    btnOpen.classList.toggle('hidden', !isVerifiedCloudAdmin);
  }
  renderBlogFeed();
}

// =========================================================================
// 1. LOGIN SEGURO CON SUPABASE AUTH (SIN FALLBACK LOCAL DE CONTRASEÑAS)
// =========================================================================
function initSecureAuth() {
  const authModal = document.getElementById('auth-modal');
  const regForm = document.getElementById('register-form');
  const loginForm = document.getElementById('login-form');
  const tabBtns = document.querySelectorAll('.auth-tab-btn');
  const btnProfile = document.getElementById('btn-edit-profile');
  const regErr = document.getElementById('reg-error-msg');
  const loginErr = document.getElementById('login-error-msg');
  const activeSessionBar = document.getElementById('auth-active-session-bar');
  const activeUserEmailEl = document.getElementById('auth-active-user-email');
  const btnUserSignout = document.getElementById('btn-user-signout');
  const btnCloseAuth = document.getElementById('btn-close-auth-modal');
  const privacyModal = document.getElementById('privacy-modal');
  const btnOpenPrivacy = document.getElementById('btn-open-privacy-modal');
  const btnClosePrivacy = document.getElementById('btn-close-privacy-modal');
  const btnAcceptPrivacy = document.getElementById('btn-accept-close-privacy');

  const syncHealthBannerUI = () => {
    const banner = document.getElementById('health-adapted-banner');
    if (!banner) return;
    const hf = state.healthFlags || {};
    const hasAny = !!(hf.diabetes || hf.bp || hf.joints);
    banner.classList.toggle('hidden', !hasAny);
  };
  syncHealthBannerUI();

  const healthCheckIds = ['health-q-diabetes', 'health-q-bp', 'health-q-joints'];
  const doctorConfirmWrap = document.getElementById('health-doctor-confirm-wrap');
  const doctorConfirmInput = document.getElementById('health-doctor-confirm');
  const syncDoctorConfirmVisibility = () => {
    const anyChecked = healthCheckIds.some((id) => document.getElementById(id)?.checked);
    if (doctorConfirmWrap) doctorConfirmWrap.classList.toggle('hidden', !anyChecked);
    if (doctorConfirmInput && !anyChecked) doctorConfirmInput.checked = false;
  };
  healthCheckIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', syncDoctorConfirmVisibility);
  });
  syncDoctorConfirmVisibility();

  if (btnOpenPrivacy && privacyModal) {
    btnOpenPrivacy.addEventListener('click', () => privacyModal.classList.remove('hidden'));
  }
  if (btnClosePrivacy && privacyModal) {
    btnClosePrivacy.addEventListener('click', () => privacyModal.classList.add('hidden'));
  }
  if (btnAcceptPrivacy && privacyModal) {
    btnAcceptPrivacy.addEventListener('click', () => {
      const cb = document.getElementById('reg-privacy-consent');
      if (cb) cb.checked = true;
      privacyModal.classList.add('hidden');
    });
  }

  const syncAuthModalHeader = () => {
    const hasSession = !!window.MrMuevaseCloud?.getSession();
    if (activeSessionBar) {
      activeSessionBar.classList.toggle('hidden', !hasSession);
      if (hasSession && activeUserEmailEl) {
        activeUserEmailEl.textContent = state.user?.email || window.MrMuevaseCloud.getSession()?.user?.email || '';
      }
    }
  };

  if (!window.MrMuevaseCloud?.getSession() && !state.user) {
    authModal.classList.remove('hidden');
  } else {
    updateUserHeaderUI();
    refreshVerifiedAdminUI();
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.authtab;
      tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      regForm.classList.toggle('hidden', target !== 'register');
      loginForm.classList.toggle('hidden', target !== 'login');
      regErr.classList.add('hidden');
      loginErr.classList.add('hidden');
    });
  });

  btnProfile.addEventListener('click', () => {
    if (state.user) {
      document.getElementById('login-email').value = state.user.email || '';
    }
    syncAuthModalHeader();
    authModal.classList.remove('hidden');
  });

  if (btnCloseAuth) {
    btnCloseAuth.addEventListener('click', () => authModal.classList.add('hidden'));
  }

  if (btnUserSignout) {
    btnUserSignout.addEventListener('click', async () => {
      await performFullSignOut();
      syncAuthModalHeader();
    });
  }

  // Registro directo en Supabase Auth (sin guardar contraseñas en localStorage)
  regForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    regErr.classList.add('hidden');

    const hp = document.getElementById('reg-website-hp').value;
    if (hp) return;

    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim().toLowerCase();
    const phone = document.getElementById('reg-phone').value.trim() || 'Opcional';
    const password = document.getElementById('reg-password').value;
    const confirmPwd = document.getElementById('reg-password-confirm').value;
    const profile = document.getElementById('reg-profile').value;
    const goalKg = document.getElementById('reg-goal-kg').value.trim();
    const privacyConsent = document.getElementById('reg-privacy-consent')?.checked;
    const hfDiabetes = !!document.getElementById('health-q-diabetes')?.checked;
    const hfBp = !!document.getElementById('health-q-bp')?.checked;
    const hfJoints = !!document.getElementById('health-q-joints')?.checked;
    const anyHealthCondition = hfDiabetes || hfBp || hfJoints;
    const doctorConfirmed = !!document.getElementById('health-doctor-confirm')?.checked;

    if (anyHealthCondition && !doctorConfirmed) {
      regErr.textContent = '⚠️ Al marcar una condición de salud, confirma primero que lo comentarás con tu médico o nutriólogo.';
      regErr.classList.remove('hidden');
      return;
    }
    if (!privacyConsent) {
      regErr.textContent = '⚠️ Debes aceptar el Aviso de Privacidad y el Aviso Médico para continuar.';
      regErr.classList.remove('hidden');
      return;
    }
    if (password.length < 8) {
      regErr.textContent = '⚠️ La contraseña debe tener al menos 8 caracteres.';
      regErr.classList.remove('hidden');
      return;
    }
    if (password !== confirmPwd) {
      regErr.textContent = '⚠️ Las contraseñas no coinciden.';
      regErr.classList.remove('hidden');
      return;
    }

    try {
      await window.MrMuevaseCloud.signUp({
        name,
        email,
        phone,
        password,
        profileType: profile,
        goalKg: goalKg || 'Mi bienestar y hábitos diarios'
      });
    } catch (cloudErr) {
      regErr.textContent = `❌ ${cloudErr.message}`;
      regErr.classList.remove('hidden');
      return;
    }

    state.healthFlags = { diabetes: hfDiabetes, bp: hfBp, joints: hfJoints };
    state.privacyAccepted = true;
    syncHealthBannerUI();

    const newLead = {
      id: 'lead-' + Date.now(),
      date: new Date().toLocaleDateString('es-MX'),
      name,
      email,
      phone,
      profile,
      goalKg: goalKg || 'Mi bienestar y hábitos diarios',
      stage: '🆕 Nuevo Ingreso'
    };

    state.user = { name, email, profile, goalKg: goalKg || '', role: 'member' };
    state.visionKgText = goalKg ? `🎯 ${goalKg}` : '';
    const vKg = document.getElementById('vision-kg-input');
    if (vKg) vKg.value = state.visionKgText;

    saveState();
    updateUserHeaderUI();
    renderVisionCard();
    await refreshVerifiedAdminUI();
    authModal.classList.add('hidden');
    regForm.reset();
    launchConfetti();
    awardXPAndCoins(50, 25, `🔐 ¡Cuenta creada en la nube, ${name}!`);

    await notifyOwnerOfNewLead(newLead);
  });

  // Login estricto contra Supabase Auth con bloqueo tras 5 fallos
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginErr.classList.add('hidden');

    const lock = getLockoutInfo('user_login');
    if (lock.lockedUntil > Date.now()) {
      const mins = Math.ceil((lock.lockedUntil - Date.now()) / 60000);
      loginErr.textContent = `🔒 Demasiados intentos fallidos. Intenta de nuevo en ${mins} min.`;
      loginErr.classList.remove('hidden');
      return;
    }

    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;

    try {
      await window.MrMuevaseCloud.signIn(email, password);
      const cloudProfile = await window.MrMuevaseCloud.fetchMyProfile();
      recordAuthAttempt('user_login', true);
      state.user = {
        name: cloudProfile?.name || email.split('@')[0],
        email,
        profile: cloudProfile?.profile_type || 'Comunidad Mr. Muévase',
        goalKg: cloudProfile?.goal_kg || 'Sentirme pleno y feliz',
        role: cloudProfile?.role || 'member'
      };
      saveState();
      updateUserHeaderUI();
      await refreshVerifiedAdminUI();
      authModal.classList.add('hidden');
      loginForm.reset();
      syncCloudData(isVerifiedCloudAdmin);
      showToast(`☁️ ¡Sesión en la nube iniciada, ${state.user.name}!`);
    } catch (cloudLoginErr) {
      recordAuthAttempt('user_login', false);
      loginErr.textContent = `❌ ${cloudLoginErr.message || 'Correo o contraseña incorrectos.'}`;
      loginErr.classList.remove('hidden');
    }
  });
}

async function performFullSignOut() {
  const hadSession = !!window.MrMuevaseCloud?.getSession();
  const savedOk = hadSession ? await flushCloudProgressSaveNow() : true;
  if (hadSession && !savedOk) {
    const forceSignOut = confirm(
      '⚠️ No pudimos guardar tus últimos cambios en la nube (revisa tu conexión a internet). Si cierras sesión ahora, esos cambios recientes en este dispositivo se perderán. ¿Cerrar sesión de todas formas?'
    );
    if (!forceSignOut) {
      showToast('💾 Cierre de sesión cancelado. Tus datos siguen guardados en este dispositivo.');
      return;
    }
  }
  await window.MrMuevaseCloud.signOut();
  crmLeadsMemory = [];
  isVerifiedCloudAdmin = false;
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('mr_muevase_app_state_v4');
    localStorage.removeItem('mr_muevase_app_state_v3');
  } catch {}
  state = structuredClone(defaultState);
  const photoPreview = document.getElementById('current-photo-preview');
  if (photoPreview) {
    photoPreview.innerHTML = `<div class="photo-placeholder"><span class="material-symbols-outlined" style="font-size:28px;color:var(--primary)">add_a_photo</span><span>Sube tu foto</span></div>`;
  }
  const healthBanner = document.getElementById('health-adapted-banner');
  if (healthBanner) healthBanner.classList.add('hidden');
  renderVisionCard();
  refreshAllDailyWidgetsUI();
  const btnOpen = document.getElementById('btn-open-admin-gate');
  if (btnOpen) btnOpen.classList.add('hidden');
  const adminModal = document.getElementById('admin-crm-modal');
  if (adminModal) adminModal.classList.add('hidden');
  renderCRMLeadsTable();
  renderBlogFeed();
  showToast(
    !hadSession
      ? '🚪 Datos locales limpiados en este dispositivo.'
      : savedOk
        ? '🚪 Progreso guardado en la nube, sesión cerrada y datos locales limpiados.'
        : '🚪 Sesión cerrada y datos locales limpiados (los últimos cambios sin conexión no pudieron subirse).'
  );
}

// =========================================================================
// 2. PANEL ADMIN CRM (EXCLUSIVO PARA SUPABASE ROLE === 'admin', LEADS EN RAM)
// =========================================================================
function initAdminCRMPanel() {
  const btnOpen = document.getElementById('btn-open-admin-gate');
  const modal = document.getElementById('admin-crm-modal');
  const btnClose = document.getElementById('btn-close-admin-modal');
  const btnLogout = document.getElementById('btn-admin-logout');
  const btnSaveCfg = document.getElementById('btn-save-admin-config');
  const btnExportCsv = document.getElementById('btn-export-csv');
  const createEventForm = document.getElementById('admin-create-event-form');
  const btnSyncSb = document.getElementById('btn-sync-supabase-now');

  if (btnSyncSb) {
    btnSyncSb.addEventListener('click', async () => {
      await syncCloudData(true);
      showToast('🔄 CRM y Eventos sincronizados desde Supabase.');
    });
  }

  btnOpen.addEventListener('click', async () => {
    await refreshVerifiedAdminUI();
    if (!isVerifiedCloudAdmin) {
      showToast('🔒 Acceso restringido exclusivamente a cuentas Admin verificadas.');
      return;
    }
    const waInput = document.getElementById('admin-owner-whatsapp');
    if (waInput) waInput.value = state.adminConfig.ownerWhatsapp || '';
    modal.classList.remove('hidden');
    await syncCloudData(true);
    renderCRMLeadsTable();
  });

  btnClose.addEventListener('click', () => {
    crmLeadsMemory = []; // Limpia PII de memoria al cerrar el panel
    renderCRMLeadsTable();
    modal.classList.add('hidden');
  });

  btnLogout.addEventListener('click', async () => {
    await performFullSignOut();
  });

  btnSaveCfg.addEventListener('click', () => {
    const waInput = document.getElementById('admin-owner-whatsapp');
    state.adminConfig.ownerEmail = '';
    state.adminConfig.webhookUrl = '';
    state.adminConfig.ownerWhatsapp = waInput ? waInput.value.replace(/\D/g, '') : '';
    saveState();
    showToast('✅ Configuración Admin CRM guardada.');
  });

  btnExportCsv.addEventListener('click', exportLeadsToCSV);

  createEventForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isVerifiedCloudAdmin) {
      showToast('🔒 Solo el Admin puede publicar eventos.');
      return;
    }
    const title = document.getElementById('evt-title').value.trim();
    const date = document.getElementById('evt-date').value.trim();
    const location = document.getElementById('evt-location').value.trim();
    const category = document.getElementById('evt-category').value;
    if (!title || !date || !location) return;

    const desc = 'Evento oficial publicado desde el Admin de Mr. Muévase. ¡Acompáñanos a movernos en comunidad!';
    try {
      const created = await window.MrMuevaseCloud.createWellnessEvent({ title, date, location, category, desc });
      const newId = created?.[0]?.id || 'evt-' + Date.now();
      state.wellnessEvents.unshift({
        id: newId,
        title,
        date,
        location,
        category,
        desc,
        attendees: 1,
        joined: true
      });
      saveState();
      createEventForm.reset();
      renderWellnessEvents();
      renderCRMLeadsTable();
      showToast('☁️ ¡Nuevo Evento Wellness publicado en vivo para toda la comunidad!');
    } catch (err) {
      showToast(`❌ ${err.message}`);
    }
  });
}

function renderCRMLeadsTable() {
  const tbody = document.getElementById('leads-table-body');
  if (!tbody) return;

  const leads = crmLeadsMemory || [];
  const totalEl = document.getElementById('crm-total-leads');
  const welcomedEl = document.getElementById('crm-welcomed-count');
  const rsvpEl = document.getElementById('crm-events-rsvp-count');

  if (totalEl) totalEl.textContent = leads.length;
  if (welcomedEl) welcomedEl.textContent = leads.filter((l) => l.stage && l.stage !== '🆕 Nuevo Ingreso').length;
  if (rsvpEl) rsvpEl.textContent = (state.wellnessEvents || []).reduce((acc, ev) => acc + (Number(ev.attendees) || 0), 0);

  tbody.innerHTML = leads
    .map((l, idx) => {
      const stage = l.stage || '🆕 Nuevo Ingreso';
      return `
      <tr>
        <td>${escapeHtml(l.date)}</td>
        <td><strong>${escapeHtml(l.name)}</strong><br/><small style="color:var(--text-muted)">${escapeHtml(l.profile)}</small></td>
        <td>${escapeHtml(l.email)}<br/><small>${escapeHtml(l.phone)}</small></td>
        <td><span class="pill-tag tag-turquoise">${escapeHtml(stage)}</span></td>
        <td>
          <div class="crm-seq-btns">
            <button type="button" class="btn-crm-wa" data-seq="welcome" data-idx="${idx}">👋 Bienvenida</button>
            <button type="button" class="btn-crm-wa" data-seq="day3" data-idx="${idx}">📅 Día 3</button>
            <button type="button" class="btn-crm-wa" data-seq="weekly" data-idx="${idx}">🔥 Semanal</button>
          </div>
        </td>
      </tr>`;
    })
    .join('');

  tbody.querySelectorAll('.btn-crm-wa').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      const seq = btn.dataset.seq;
      const lead = crmLeadsMemory[idx];
      if (!lead) return;

      const cleanPhone = String(lead.phone || '').replace(/\D/g, '');
      const firstName = (lead.name || 'Campeón').split(' ')[0];
      let msg = '';

      if (seq === 'welcome') {
        msg = `¡Hola ${firstName}! 🔥 Soy Jesús Sanabria (Mr. Muévase). ¡Bienvenido(a) a la comunidad Mr. Muévase! Vi que tu intención es: "${lead.goalKg}". Recuerda: Felicidad = Progreso. ¿Ya hiciste tu Posición de Poder hoy?`;
        lead.stage = '👋 Bienvenida Enviada';
      } else if (seq === 'day3') {
        msg = `¡Hola ${firstName}! ⚡ ¿Cómo vas en tu Día 3 en Mr. Muévase? Recuerda ir con pasos de bebé (comida real a tu ritmo y tus pasos NEAT). ¡Cuéntame cómo va tu Pila de Felicidad hoy!`;
        lead.stage = '📅 En Seguimiento';
      } else {
        msg = `¡Hola ${firstName}! 🏆 Llegó el momento del Resumen Semanal en Mr. Muévase. Entra a la pestaña "Mi Resumen" de la app para ver tu avance, llena tu Inventario de Fin de Semana y súmate a nuestra próxima salida grupal Wellness. ¡Vamos con todo!`;
        lead.stage = '⭐ Miembro Activo';
      }

      renderCRMLeadsTable();
      if (window.MrMuevaseCloud?.isConfigured() && lead.id && !String(lead.id).startsWith('lead-')) {
        window.MrMuevaseCloud.updateLeadStage(lead.id, lead.stage).catch(() => {});
      }
      const waUrl = cleanPhone
        ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast(`💬 Secuencia "${seq}" lista para enviar a ${firstName} (1 clic anti-baneo).`);
    });
  });
}

async function notifyOwnerOfNewLead() {
  // Desactivado por privacidad (LFPDPPP): todos los registros se guardan únicamente en Supabase.
  return;
}

function exportLeadsToCSV() {
  const rows = [['Fecha', 'Nombre', 'Correo', 'Telefono', 'Perfil', 'Meta', 'Etapa CRM']];
  (crmLeadsMemory || []).forEach((l) => {
    rows.push([l.date, l.name, l.email, l.phone, l.profile, l.goalKg, l.stage || 'Nuevo Ingreso']);
  });
  const csvContent = '\uFEFF' + rows.map((r) => r.map(sanitizeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CRM_Mr_Muevase_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('📥 Excel (.CSV seguro) descargado.');
}

function updateUserHeaderUI() {
  const greetingBar = document.getElementById('user-greeting-bar');
  const streakEl = document.getElementById('streak-count');
  if (state.user) {
    greetingBar.textContent = `${state.user.name} • ${state.user.profile}`;
  } else {
    greetingBar.textContent = 'Comunidad Global Mr. Muévase';
  }
  if (streakEl) streakEl.textContent = Number(state.streak) || 1;
}

// =========================================================================
// 3. NAVEGACIÓN UNIFICADA (STITCH BOTTOM BAR MÓVIL + DESKTOP TOP BAR)
// =========================================================================
function initNavigationTabs() {
  const allNavBtns = document.querySelectorAll('.bottom-tab-btn, .desktop-nav-tab');
  const views = {
    dashboard: document.getElementById('tab-dashboard'),
    events: document.getElementById('tab-events'),
    coach: document.getElementById('tab-coach'),
    arcade: document.getElementById('tab-arcade'),
    blog: document.getElementById('tab-blog')
  };

  allNavBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      allNavBtns.forEach((b) => b.classList.toggle('active', b.dataset.tab === target));
      Object.keys(views).forEach((k) => {
        if (views[k]) views[k].classList.toggle('hidden', k !== target);
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (target === 'arcade') renderArcadeView();
      if (target === 'coach') renderCoachSummary(currentCoachMode);
      if (target === 'events') renderWellnessEvents();
    });
  });
}

// =========================================================================
// 4. EVENTOS WELLNESS Y SALIDAS EN GRUPO
// =========================================================================
function initWellnessEvents() {
  renderWellnessEvents();
}

function renderWellnessEvents() {
  const listEl = document.getElementById('wellness-events-list');
  if (!listEl) return;

  listEl.innerHTML = (state.wellnessEvents || [])
    .map(
      (ev) => `
    <article class="event-card">
      <div class="event-card-top">
        <div>
          <span class="pill-tag tag-turquoise">${escapeHtml(ev.category)}</span>
          <h3 style="font-size:1rem;margin-top:0.35rem">${escapeHtml(ev.title)}</h3>
        </div>
        <div class="event-date-badge">${escapeHtml(ev.date)}</div>
      </div>
      <p style="font-size:0.8rem;color:var(--text-muted)">${escapeHtml(ev.desc)}</p>
      <div class="event-meta-row">
        <span>📍 ${escapeHtml(ev.location)}</span>
        <span>${Number(ev.attendees) > 0 ? `👥 <strong>${Number(ev.attendees)}</strong> confirmados` : '👥 Comunidad abierta'}</span>
      </div>
      <div class="event-actions-row">
        <button type="button" class="btn-primary event-rsvp-btn ${ev.joined ? 'joined' : ''}" data-evt-id="${escapeHtml(ev.id)}" style="padding:0.55rem 0.85rem">
          ${ev.joined ? '✅ ¡Lugar Reservado! (Cancelar)' : '🙌 Confirmar Asistencia (+40 XP)'}
        </button>
      </div>
    </article>`
    )
    .join('');

  listEl.querySelectorAll('.event-rsvp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.evtId;
      const ev = state.wellnessEvents.find((x) => x.id === id);
      if (!ev) return;
      ev.joined = !ev.joined;
      ev.attendees = Math.max(0, (Number(ev.attendees) || 0) + (ev.joined ? 1 : -1));
      saveState();
      renderWellnessEvents();
      if (ev.joined) {
        launchConfetti();
        awardXPAndCoins(40, 15, `🗓️ ¡Confirmado en "${ev.title}"!`);
      }
    });
  });
}

// =========================================================================
// 5. AGENTE COACH: RESUMEN INTELIGENTE DEL DÍA Y DE LA SEMANA
// =========================================================================
function initCoachSummaryAgent() {
  const btnDaily = document.getElementById('btn-coach-daily');
  const btnWeekly = document.getElementById('btn-coach-weekly');
  const btnCopy = document.getElementById('btn-copy-coach-summary');
  const btnShareWa = document.getElementById('btn-share-coach-wa');

  btnDaily.addEventListener('click', () => {
    currentCoachMode = 'daily';
    btnDaily.classList.add('active');
    btnWeekly.classList.remove('active');
    renderCoachSummary('daily');
  });

  btnWeekly.addEventListener('click', () => {
    currentCoachMode = 'weekly';
    btnWeekly.classList.add('active');
    btnDaily.classList.remove('active');
    renderCoachSummary('weekly');
  });

  btnCopy.addEventListener('click', () => {
    const txt = document.getElementById('coach-summary-output').textContent;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(txt).then(() => showToast('📋 Resumen copiado al portapapeles.'));
    }
  });

  btnShareWa.addEventListener('click', () => {
    const txt = document.getElementById('coach-summary-output').textContent;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank', 'noopener,noreferrer');
  });

  renderCoachSummary('daily');
}

function renderCoachSummary(mode = 'daily') {
  const outEl = document.getElementById('coach-summary-output');
  if (!outEl) return;

  const fisIds = ['fis_postura', 'fis_rutina_yt', 'fis_movimiento', 'fis_neat', 'fis_extra'];
  const enfIds = ['enf_objetivos', 'enf_foto_paciencia', 'enf_impulso', 'enf_terminacion', 'enf_reflexion', 'enf_celebracion'];
  const lenIds = ['len_meditar', 'len_alimentos', 'len_habitos_felicidad', 'len_manifestar', 'len_gratitud', 'len_amor', 'len_sueno'];

  const fis = fisIds.filter((id) => state.checks[id]).length;
  const enf = enfIds.filter((id) => state.checks[id]).length;
  const len = lenIds.filter((id) => state.checks[id]).length;
  const total = fis + enf + len;
  const pct = Math.round((total / 18) * 100);
  const name = state.user?.name ? state.user.name.split(' ')[0] : 'Campeón(a)';

  const mBat = document.getElementById('coach-metric-battery');
  const mSteps = document.getElementById('coach-metric-steps');
  const mStreak = document.getElementById('coach-metric-streak');
  if (mBat) mBat.textContent = `${pct}%`;
  if (mSteps) mSteps.textContent = Number(state.currentSteps || 0).toLocaleString('es-MX');
  if (mStreak) mStreak.textContent = `${Number(state.streak || 1)}d`;

  if (mode === 'daily') {
    const statusEmoji = pct >= 75 ? '🟢 PILA EN VERDE (¡Victoria!)' : pct >= 35 ? '🟡 PILA EN AMARILLO (En impulso)' : '🔴 PILA EN ROJO (Momento de recarga)';
    const weakest =
      fis / 5 <= enf / 6 && fis / 5 <= len / 7
        ? 'Fisiología (haz 2 min de Posición de Poder o suma +500 pasos NEAT)'
        : enf / 6 <= len / 7
        ? 'Enfoque (escribe 1 línea en tu Hoja Final del Día o celebra una victoria)'
        : 'Lenguaje (haz 60s de respiración 4s-4s-4s o declara tu manifiesto)';

    outEl.textContent =
      `📊 RESUMEN DEL DÍA — MR. MUÉVASE\n` +
      `Hola ${name}, así va tu progreso hoy:\n\n` +
      `🔋 Pila de Felicidad: ${pct}% — ${statusEmoji}\n` +
      `💪 Fisiología: ${fis}/5  |  🎯 Enfoque: ${enf}/6  |  💬 Lenguaje: ${len}/7\n` +
      `👟 Pasos NEAT: ${Number(state.currentSteps || 0).toLocaleString('es-MX')} / ${Number(state.stepsGoal || 3000).toLocaleString('es-MX')}\n` +
      `😴 Descanso registrado: ${state.inputs.sleepHours || 7.5} hrs (${state.inputs.sleepQuality || 'Bueno'})\n\n` +
      `🎯 Sugerencia de siguiente paso de bebé:\n` +
      `Tu oportunidad más sencilla para sumar hoy está en: ${weakest}.\n\n` +
      `Recuerda: ¡Felicidad = Progreso!`;
  } else {
    const snaps = state.dailySnapshots || [];
    const avgPct = snaps.length
      ? Math.round(snaps.reduce((s, x) => s + (Number(x.pct) || 0), 0) / snaps.length)
      : pct;
    const activeDays = Object.values(state.subChecks.impulseDays || {}).filter(Boolean).length;
    const joinedEvents = (state.wellnessEvents || []).filter((e) => e.joined).length;

    outEl.textContent =
      `📅 RESUMEN SEMANAL ESTRATÉGICO — MR. MUÉVASE\n` +
      `Héroe: ${name} | Racha: 🔥 ${state.streak || 1} días | Nivel XP: ⭐ ${state.xp || 0} XP\n\n` +
      `📊 Promedio de Pila de Felicidad: ${avgPct}%\n` +
      `📆 Días de Impulso marcados esta semana: ${activeDays}/7\n` +
      `🏃‍♂️ Eventos Wellness confirmados: ${joinedEvents}\n` +
      `🎯 Avance en Objetivos: Corto ${state.inputs.goalShortPct}% | Mediano ${state.inputs.goalMediumPct}% | Largo ${state.inputs.goalLongPct}%\n\n` +
      `💡 Diagnóstico de la Semana:\n` +
      (avgPct >= 70
        ? `¡Semana extraordinaria! Estás construyendo identidad ganadora. Sube tu meta de pasos al siguiente escalón cuando te sientas listo.`
        : `Cada paso de bebé cuenta. La clave esta semana es definir 1 Mínimo No Negociable diario y sumarte a una salida grupal de la tribu para multiplicar tu impulso.`);
  }
}

// =========================================================================
// 6. ARENA RPG, SONIDO, JEFE Y RULETA 60S
// =========================================================================
function initRPGArenaAndRoulette() {
  const btnSound = document.getElementById('btn-toggle-sound');
  const soundGlyph = document.getElementById('sound-icon-glyph');
  const btnChangeBoss = document.getElementById('btn-change-boss');
  const btnSpinQuest = document.getElementById('btn-spin-quest');
  const btnCompleteQuest = document.getElementById('btn-complete-quest');
  const questDisplay = document.getElementById('roulette-quest-display');
  const questTimerSec = document.getElementById('quest-timer-sec');

  const updateSoundBtn = () => {
    if (soundGlyph) soundGlyph.textContent = state.soundEnabled ? 'volume_up' : 'volume_off';
  };
  updateSoundBtn();

  btnSound.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    updateSoundBtn();
    if (state.soundEnabled) playGameSound('coin');
  });

  btnChangeBoss.addEventListener('click', () => {
    state.bossIndex = ((Number(state.bossIndex) || 0) + 1) % DAILY_BOSSES.length;
    saveState();
    updateBatteryUI();
  });

  btnSpinQuest.addEventListener('click', () => {
    playGameSound('coin');
    const q = LIGHTNING_QUESTS[Math.floor(Math.random() * LIGHTNING_QUESTS.length)];
    questDisplay.textContent = q;
    btnCompleteQuest.classList.remove('hidden');

    if (questTimerInterval) clearInterval(questTimerInterval);
    let sec = 60;
    questTimerSec.textContent = `${sec}s`;
    questTimerInterval = setInterval(() => {
      sec--;
      questTimerSec.textContent = sec > 0 ? `${sec}s` : '¡Ya!';
      if (sec <= 0) {
        clearInterval(questTimerInterval);
        questTimerInterval = null;
      }
    }, 1000);
  });

  btnCompleteQuest.addEventListener('click', () => {
    if (questTimerInterval) {
      clearInterval(questTimerInterval);
      questTimerInterval = null;
    }
    btnCompleteQuest.classList.add('hidden');
    questDisplay.textContent = '🏆 ¡Misión Relámpago superada! Gira de nuevo cuando quieras otra dosis de energía.';
    launchConfetti();
    awardXPAndCoins(50, 20, '🎲 ¡Misión Relámpago completada!');
  });
}

function renderArcadeView() {
  const xp = Number(state.xp) || 0;
  const worldThresholds = { 1: 0, 2: 300, 3: 800, 4: 1500 };
  document.querySelectorAll('#worlds-trail-grid .world-node').forEach((node) => {
    const w = Number(node.dataset.world);
    node.classList.toggle('unlocked', xp >= worldThresholds[w]);
  });

  const trophiesGrid = document.getElementById('trophies-badges-grid');
  if (trophiesGrid) {
    const totalChecks = Object.values(state.checks).filter(Boolean).length;
    const trophies = [
      { icon: '🦸‍♂️', title: 'Pecho de Acero', desc: 'Posición de Poder completada.', earned: !!state.checks.fis_postura },
      { icon: '🥗', title: 'Alimentación Consciente', desc: 'Comida real y plan a tu ritmo.', earned: !!state.checks.len_alimentos },
      { icon: '👟', title: 'Caminante Imparable', desc: 'NEAT diario activado.', earned: !!state.checks.fis_neat },
      { icon: '🧘‍♂️', title: 'Maestro Zen', desc: 'Meditación 60s completada.', earned: !!state.checks.len_meditar },
      { icon: '🗓️', title: 'Alma de Tribu', desc: 'Confirmar asistencia a un Evento Wellness.', earned: (state.wellnessEvents || []).some((e) => e.joined) },
      { icon: '👑', title: 'Campeón del Día', desc: 'Pila en Verde (>75%).', earned: totalChecks >= 14 }
    ];

    trophiesGrid.innerHTML = trophies
      .map(
        (t) => `
      <div class="trophy-card ${t.earned ? 'earned' : ''}">
        <div class="trophy-icon">${t.icon}</div>
        <div class="trophy-info">
          <strong>${escapeHtml(t.title)} ${t.earned ? '✅' : '🔒'}</strong>
          <span>${escapeHtml(t.desc)}</span>
        </div>
      </div>`
      )
      .join('');
  }

  const shopBalance = document.getElementById('shop-coins-balance');
  if (shopBalance) shopBalance.textContent = Number(state.coins) || 0;

  const shopList = document.getElementById('shop-items-list');
  if (shopList) {
    shopList.innerHTML = SHOP_REWARDS.map(
      (item) => `
      <div class="shop-item-row" style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem">
        <div>
          <strong style="font-size:0.84rem;display:block">${item.icon} ${escapeHtml(item.title)}</strong>
          <span style="font-size:0.72rem;color:var(--text-muted)">${escapeHtml(item.desc)}</span>
        </div>
        <button type="button" class="btn-primary btn-buy-reward" data-id="${escapeHtml(item.id)}" data-cost="${Number(item.cost)}" style="width:auto;padding:0.45rem 0.7rem;font-size:0.76rem">
          🪙 ${Number(item.cost)}
        </button>
      </div>`
    ).join('');

    shopList.querySelectorAll('.btn-buy-reward').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cost = Number(btn.dataset.cost);
        const id = btn.dataset.id;
        if ((Number(state.coins) || 0) < cost) {
          showToast('🪙 Necesitas más monedas. ¡Completa misiones para ganar monedas!');
          return;
        }
        state.coins -= cost;
        if (id === 'reward_shield') {
          state.streak = (Number(state.streak) || 1) + 1;
          updateUserHeaderUI();
        }
        saveState();
        playGameSound('fanfare');
        launchConfetti();
        updateBatteryUI();
        renderArcadeView();
        showToast('🎁 ¡Recompensa canjeada! Disfrútala con orgullo.');
      });
    });
  }
}

// =========================================================================
// 7. ESPEJO DE VISUALIZACIÓN DEL FUTURO (CON VALIDACIÓN SEGURA DE IMAGEN)
// =========================================================================
function initVisionMirror() {
  const inputPhoto = document.getElementById('input-photo-upload');
  const kgInput = document.getElementById('vision-kg-input');
  const visionInput = document.getElementById('future-vision-input');
  const btnVisualizeCheck = document.getElementById('btn-visualize-check');
  const traitChips = document.querySelectorAll('.trait-chip');
  const btnOpenRitual = document.getElementById('btn-open-vision-ritual');
  const ritualModal = document.getElementById('vision-ritual-modal');
  const btnCloseRitual = document.getElementById('btn-close-ritual-modal');
  const btnStartRitual = document.getElementById('btn-start-ritual-30s');
  const ritualTimerEl = document.getElementById('ritual-timer-display');

  kgInput.value = state.visionKgText || '';
  visionInput.value = state.futureVisionText || '';

  if (state.photoDataUrl && isSafeImageDataUrl(state.photoDataUrl)) {
    renderCurrentPhoto(state.photoDataUrl);
  }
  renderVisionCard();

  inputPhoto.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const safeDataUrl = await compressImageToSafeDataUrl(file, 260, 0.65, 18000);
      if (!isSafeImageDataUrl(safeDataUrl)) throw new Error('Imagen inválida');
      state.photoDataUrl = safeDataUrl;
      state.pendingPhotoSync = true;
      saveState();
      renderCurrentPhoto(safeDataUrl);
      const uploaded = await trySyncCommitmentPhoto({ notifyOnFail: true });
      awardXPAndCoins(25, 10, uploaded ? '📸 ¡Foto de compromiso guardada en la nube!' : '📸 ¡Foto guardada localmente!');
    } catch (err) {
      showToast(`⚠️ ${err.message}`);
    }
  });

  kgInput.addEventListener('input', () => {
    state.visionKgText = kgInput.value;
    saveState();
    renderVisionCard();
  });

  visionInput.addEventListener('input', () => {
    state.futureVisionText = visionInput.value;
    saveState();
    renderVisionCard();
  });

  traitChips.forEach((chip) => {
    const t = chip.dataset.trait;
    chip.classList.toggle('active', state.visionTraits.includes(t));
    chip.addEventListener('click', () => {
      if (state.visionTraits.includes(t)) {
        state.visionTraits = state.visionTraits.filter((x) => x !== t);
      } else {
        state.visionTraits.push(t);
      }
      chip.classList.toggle('active', state.visionTraits.includes(t));
      saveState();
      renderVisionCard();
    });
  });

  btnVisualizeCheck.addEventListener('click', () => {
    state.checks.enf_foto_paciencia = true;
    syncCheckboxesFromState();
    launchConfetti();
    awardXPAndCoins(25, 10, '🌟 ¡Visualización del Futuro completada!');
  });

  btnOpenRitual.addEventListener('click', () => {
    document.getElementById('ritual-goal-headline').textContent = state.visionKgText || '🎯 Meta';
    document.getElementById('ritual-vision-paragraph').textContent = `“${state.futureVisionText}”`;
    ritualModal.classList.remove('hidden');
  });

  btnCloseRitual.addEventListener('click', () => {
    if (ritualInterval) { clearInterval(ritualInterval); ritualInterval = null; }
    ritualTimerEl.textContent = '30s';
    ritualModal.classList.add('hidden');
  });

  btnStartRitual.addEventListener('click', () => {
    if (ritualInterval) clearInterval(ritualInterval);
    let sec = 30;
    ritualTimerEl.textContent = `${sec}s`;
    ritualInterval = setInterval(() => {
      sec--;
      ritualTimerEl.textContent = `${sec}s`;
      if (sec <= 0) {
        clearInterval(ritualInterval);
        ritualInterval = null;
        ritualTimerEl.textContent = '✓';
        state.checks.enf_foto_paciencia = true;
        syncCheckboxesFromState();
        launchConfetti();
        awardXPAndCoins(30, 15, '✨ ¡Ritual de 30s completado!');
      }
    }, 1000);
  });
}

function renderCurrentPhoto(dataUrl) {
  const preview = document.getElementById('current-photo-preview');
  if (!preview || !isSafeImageDataUrl(dataUrl)) return;
  preview.textContent = '';
  const img = document.createElement('img');
  img.src = dataUrl;
  img.alt = 'Mi foto compromiso';
  preview.appendChild(img);
}

function renderVisionCard() {
  const badge = document.getElementById('vision-card-weight-badge');
  const quote = document.getElementById('vision-card-quote-text');
  const tagsBox = document.getElementById('vision-card-tags');
  if (badge) badge.textContent = state.visionKgText || '🎯 Escribe tu propia intención personal';
  if (quote) quote.textContent = `“${state.futureVisionText || 'Define cómo te gustaría sentirte: con más energía, descanso y paz.'}”`;
  if (tagsBox) {
    tagsBox.innerHTML = (state.visionTraits || []).map((t) => `<span>${escapeHtml(t)}</span>`).join('');
  }
}

// =========================================================================
// 8. CHECKLISTS, SINCRONIZACIÓN PASO A PASO, PILARES Y PILA DE FELICIDAD
// =========================================================================
function initChecklistsAndInputs() {
  syncCheckboxesFromState();

  document.querySelectorAll('.pillar-check').forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      state.checks[checkbox.dataset.id] = checkbox.checked;
      if (checkbox.checked) {
        awardXPAndCoins(25, 10, '⚔️ ¡Golpe al Jefe del Día!');
      } else {
        saveState();
        updateBatteryUI();
      }
    });
  });

  const ruleNoSugar = document.getElementById('rule-no-sugar');
  const ruleNoUltra = document.getElementById('rule-no-ultra');
  ruleNoSugar.checked = !!state.subChecks.ruleNoSugar;
  ruleNoUltra.checked = !!state.subChecks.ruleNoUltra;

  const updateNutritionCheck = () => {
    state.subChecks.ruleNoSugar = ruleNoSugar.checked;
    state.subChecks.ruleNoUltra = ruleNoUltra.checked;
    if (ruleNoSugar.checked && ruleNoUltra.checked && !state.checks.len_alimentos) {
      state.checks.len_alimentos = true;
      syncCheckboxesFromState();
      launchConfetti();
      awardXPAndCoins(35, 15, '🥗 ¡Alimentación Consciente completada!');
      return;
    }
    saveState();
    updateBatteryUI();
  };
  ruleNoSugar.addEventListener('change', updateNutritionCheck);
  ruleNoUltra.addEventListener('change', updateNutritionCheck);

  document.querySelectorAll('.btn-pillar-master-check').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pillar = btn.dataset.masterPillar;
      const boxes = document.querySelectorAll(`.pillar-check[data-pillar="${pillar}"]`);
      const allChecked = Array.from(boxes).every((cb) => cb.checked);
      boxes.forEach((cb) => {
        cb.checked = !allChecked;
        state.checks[cb.dataset.id] = !allChecked;
      });
      syncScheduleClones();
      if (!allChecked) {
        launchConfetti();
        awardXPAndCoins(75, 30, `🔥 ¡COMBO ${pillar.toUpperCase()} COMPLETADO!`);
      } else {
        saveState();
        updateBatteryUI();
      }
    });
  });

  [
    ['input-fis-ejercicio', 'fisEjercicio'],
    ['input-fis-extra', 'fisExtra'],
    ['goal-text-short', 'goalShortText'],
    ['goal-text-medium', 'goalMediumText'],
    ['goal-text-long', 'goalLongText'],
    ['input-enf-impulso-minimo', 'enfImpulsoMinimo'],
    ['input-enf-terminacion', 'enfTerminacion'],
    ['input-enf-reflexion', 'enfReflexion'],
    ['input-enf-reflexion-learning', 'enfReflexionLearning'],
    ['input-enf-celebracion', 'enfCelebracion'],
    ['input-len-manifiesto-custom', 'lenManifiestoCustom'],
    ['input-len-gratitud', 'lenGratitud'],
    ['input-len-amor-note', 'lenAmorNote'],
    ['input-sleep-hours', 'sleepHours'],
    ['select-sleep-quality', 'sleepQuality']
  ].forEach(([id, key]) => bindTextInput(id, key));

  for (let i = 1; i <= 7; i++) bindTextInput(`habit-input-${i}`, `habitInput${i}`);

  bindGoalSlider('goal-range-short', 'pct-label-short', 'goalShortPct');
  bindGoalSlider('goal-range-medium', 'pct-label-medium', 'goalMediumPct');
  bindGoalSlider('goal-range-long', 'pct-label-long', 'goalLongPct');

  document.getElementById('btn-quick-boost').addEventListener('click', () => {
    const targetBlock =
      document.getElementById('day1-starter-block') && !document.getElementById('day1-starter-block').classList.contains('hidden')
        ? document.getElementById('day1-starter-block')
        : document.getElementById('pillar-fisiologia');
    if (targetBlock) {
      targetBlock.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    showToast('🌱 ¡Listo! Completa tu primera misión y márcala para ganar tus primeros +25 XP reales.');
  });

  document.getElementById('btn-enable-reminders').addEventListener('click', async () => {
    if (!('Notification' in window)) {
      showToast('🔔 Alertas visuales activas dentro de la app.');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      localStorage.setItem('mr_muevase_reminders_enabled', '1');
      showLocalReminderNotification(
        '🌅 Recordatorios Mr. Muévase activos',
        'Te recordaremos con cariño dar tu paso de bebé diario cada vez que regreses.'
      );
      showToast('🔔 ¡Recordatorios activados! Te avisaremos con cariño cuando entres.');
    } else {
      showToast('🔔 Alertas visuales activas dentro de la app.');
    }
  });
}

function bindTextInput(id, key) {
  const el = document.getElementById(id);
  if (!el) return;
  el.value = state.inputs[key] ?? '';
  el.addEventListener('input', () => {
    state.inputs[key] = el.value;
    saveState();
  });
}

function bindGoalSlider(sliderId, labelId, key) {
  const slider = document.getElementById(sliderId);
  const label = document.getElementById(labelId);
  if (!slider || !label) return;
  slider.value = Number(state.inputs[key]) || 0;
  label.textContent = `${slider.value}%`;
  slider.addEventListener('input', () => {
    state.inputs[key] = Number(slider.value);
    label.textContent = `${slider.value}%`;
    state.checks.enf_objetivos = true;
    syncCheckboxesFromState();
    saveState();
    updateBatteryUI();
    if (Number(slider.value) === 100) {
      launchConfetti();
      awardXPAndCoins(60, 25, '🏆 ¡Objetivo al 100% desbloqueado!');
    }
  });
}

function syncCheckboxesFromState() {
  document.querySelectorAll('.pillar-check').forEach((cb) => {
    cb.checked = !!state.checks[cb.dataset.id];
  });
  syncScheduleClones();
}

function updateScheduleCounters() {
  [
    { selector: '#day1-starter-block input[type="checkbox"]', labelId: 'day1-prog-pill' },
    { selector: '.schedule-morning input[type="checkbox"]', labelId: 'sched-prog-morning' },
    { selector: '.schedule-day input[type="checkbox"]', labelId: 'sched-prog-day' },
    { selector: '.schedule-afternoon input[type="checkbox"]', labelId: 'sched-prog-afternoon' },
    { selector: '.schedule-night input[type="checkbox"]', labelId: 'sched-prog-night' }
  ].forEach((b) => {
    const inputs = document.querySelectorAll(b.selector);
    const checked = Array.from(inputs).filter((i) => i.checked).length;
    const label = document.getElementById(b.labelId);
    if (label) label.textContent = `${checked}/${inputs.length} listos`;
  });
}

function syncScheduleClones() {
  document.querySelectorAll('.sync-pillar-check').forEach((clone) => {
    const orig = document.querySelector(`.pillar-check[data-id="${clone.dataset.targetId}"]`);
    if (orig) clone.checked = orig.checked;
  });
  document.querySelectorAll('.sync-habit7-check').forEach((clone) => {
    const orig = document.querySelector(`.habit7-check[data-h="${clone.dataset.targetH}"]`);
    if (orig) clone.checked = orig.checked;
  });
  updateScheduleCounters();
}

function initScheduleModeSync() {
  const modeBtns = document.querySelectorAll('.mode-switch-btn[data-viewmode]');
  const day1Block = document.getElementById('day1-starter-block');
  const pillarsGrid = document.querySelector('.pillars-three-columns');
  const scheduleGrid = document.getElementById('schedule-four-blocks');
  const btnSwitchFull = document.getElementById('btn-switch-to-full-pillars');
  if (!pillarsGrid || !scheduleGrid) return;

  const dashboardTab = document.getElementById('tab-dashboard');
  function setViewMode(mode) {
    modeBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.viewmode === mode));
    if (dashboardTab) dashboardTab.classList.toggle('day1-mode', mode === 'day1');
    if (day1Block) day1Block.classList.toggle('hidden', mode !== 'day1');
    pillarsGrid.classList.toggle('hidden', mode !== 'pillars');
    scheduleGrid.classList.toggle('hidden', mode !== 'schedule');
    localStorage.setItem('mr_muevase_view_mode', mode);
    updateBatteryUI();
  }

  modeBtns.forEach((btn) => btn.addEventListener('click', () => setViewMode(btn.dataset.viewmode)));
  if (btnSwitchFull) {
    btnSwitchFull.addEventListener('click', () => setViewMode('pillars'));
  }

  document.querySelectorAll('.sync-pillar-check').forEach((clone) => {
    clone.addEventListener('change', () => {
      const orig = document.querySelector(`.pillar-check[data-id="${clone.dataset.targetId}"]`);
      if (orig && orig.checked !== clone.checked) {
        orig.checked = clone.checked;
        orig.dispatchEvent(new Event('change', { bubbles: true }));
      }
      updateScheduleCounters();
    });
  });

  document.querySelectorAll('.sync-habit7-check').forEach((clone) => {
    clone.addEventListener('change', () => {
      const orig = document.querySelector(`.habit7-check[data-h="${clone.dataset.targetH}"]`);
      if (orig && orig.checked !== clone.checked) {
        orig.checked = clone.checked;
        orig.dispatchEvent(new Event('change', { bubbles: true }));
      }
      updateScheduleCounters();
    });
  });

  document.querySelectorAll('.pillar-check, .habit7-check').forEach((orig) => {
    orig.addEventListener('change', syncScheduleClones);
  });

  syncScheduleClones();
  // Por defecto, alguien nuevo inicia en Modo "Día 1" (solo 3 misiones) para no abrumarse
  const savedMode = localStorage.getItem('mr_muevase_view_mode') || 'day1';
  setViewMode(savedMode);
}

// =========================================================================
// 9. ENFOQUE (4 LLAVES Y 7 HÁBITOS) + LENGUAJE (MANIFIESTO Y AMOR)
// =========================================================================
function initEnfoqueDeepKeysAndHabits() {
  const keyTabBtns = document.querySelectorAll('.key-tab-btn');
  const keyPanels = {
    impulso: document.getElementById('keypanel-impulso'),
    terminacion: document.getElementById('keypanel-terminacion'),
    reflexion: document.getElementById('keypanel-reflexion'),
    celebracion: document.getElementById('keypanel-celebracion')
  };

  keyTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.keytab;
      keyTabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      Object.keys(keyPanels).forEach((k) => keyPanels[k].classList.toggle('hidden', k !== target));
    });
  });

  document.querySelectorAll('#impulse-week-dots .day-dot').forEach((dot) => {
    const day = dot.dataset.day;
    dot.classList.toggle('active', !!state.subChecks.impulseDays?.[day]);
    dot.addEventListener('click', () => {
      state.subChecks.impulseDays[day] = !state.subChecks.impulseDays[day];
      dot.classList.toggle('active', state.subChecks.impulseDays[day]);
      state.checks.enf_impulso = true;
      syncCheckboxesFromState();
      if (state.subChecks.impulseDays[day]) awardXPAndCoins(15, 5, '🔥 Día de estabilidad marcado');
      else { saveState(); updateBatteryUI(); }
    });
  });

  const renderBurdens = () => {
    const box = document.getElementById('released-burdens-list');
    if (box) box.innerHTML = (state.releasedBurdens || []).slice(0, 3).map((x) => `<div class="mini-tag-item">🕊️ ${escapeHtml(x)}</div>`).join('');
  };
  renderBurdens();

  document.getElementById('btn-release-burden').addEventListener('click', () => {
    const termInput = document.getElementById('input-enf-terminacion');
    const cat = document.getElementById('select-terminacion-type').value;
    state.releasedBurdens.unshift(termInput.value.trim() ? `${cat}: ${termInput.value.trim()}` : `${cat} hoy`);
    termInput.value = '';
    state.checks.enf_terminacion = true;
    syncCheckboxesFromState();
    renderBurdens();
    awardXPAndCoins(25, 10, '🕊️ ¡Pendiente liberado!');
  });

  const renderVictories = () => {
    const box = document.getElementById('victories-wall-list');
    if (box) box.innerHTML = (state.victoriesWall || []).slice(0, 3).map((v) => `<div class="mini-tag-item">🌟 ${escapeHtml(v)}</div>`).join('');
  };
  renderVictories();

  document.getElementById('btn-celebrate-victory').addEventListener('click', () => {
    const celInput = document.getElementById('input-enf-celebracion');
    state.victoriesWall.unshift(celInput.value.trim() || 'Me sorprendí cuidándome con amor hoy.');
    celInput.value = '';
    state.checks.enf_celebracion = true;
    syncCheckboxesFromState();
    renderVictories();
    launchConfetti();
    awardXPAndCoins(25, 15, '🎉 ¡Victoria celebrada!');
  });

  const updateHabits7Counter = () => {
    const count = Object.values(state.subChecks.habits7).filter(Boolean).length;
    const el = document.getElementById('habits7-counter');
    if (el) el.textContent = `${count}/7`;
  };
  document.querySelectorAll('.habit7-check').forEach((chk) => {
    const h = chk.dataset.h;
    chk.checked = !!state.subChecks.habits7[h];
    chk.addEventListener('change', () => {
      state.subChecks.habits7[h] = chk.checked;
      updateHabits7Counter();
      if (chk.checked) awardXPAndCoins(10, 5, `🔥 Hábito #${h} activo`);
      else saveState();
    });
  });
  updateHabits7Counter();

  document.querySelectorAll('.habit-expand-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const body = document.getElementById(`habit-body-${btn.dataset.expand}`);
      if (!body) return;
      const hidden = body.classList.toggle('hidden');
      btn.textContent = hidden ? 'Abrir ▾' : 'Cerrar ▴';
    });
  });
}

function initLenguajeManifestAndLove() {
  const topicBtns = document.querySelectorAll('.m-topic-btn');
  const quoteBox = document.getElementById('manifesto-dynamic-quote');
  const manifestMorning = document.getElementById('manifest-morning');
  const manifestNight = document.getElementById('manifest-night');

  manifestMorning.checked = !!state.subChecks.manifestMorning;
  manifestNight.checked = !!state.subChecks.manifestNight;

  const currentTopic = state.activeManifestTopic || 'poder';
  quoteBox.textContent = MANIFESTO_TOPICS[currentTopic] || MANIFESTO_TOPICS.poder;

  topicBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mtopic === currentTopic);
    btn.addEventListener('click', () => {
      state.activeManifestTopic = btn.dataset.mtopic;
      topicBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      quoteBox.textContent = MANIFESTO_TOPICS[state.activeManifestTopic] || MANIFESTO_TOPICS.poder;
      saveState();
    });
  });

  const onManifestToggle = () => {
    state.subChecks.manifestMorning = manifestMorning.checked;
    state.subChecks.manifestNight = manifestNight.checked;
    if ((manifestMorning.checked || manifestNight.checked) && !state.checks.len_manifestar) {
      state.checks.len_manifestar = true;
      syncCheckboxesFromState();
      awardXPAndCoins(25, 10, '✨ ¡Manifiesto declarado!');
      return;
    }
    saveState();
    updateBatteryUI();
  };
  manifestMorning.addEventListener('change', onManifestToggle);
  manifestNight.addEventListener('change', onManifestToggle);

  const loveSelect = document.getElementById('select-love-action');
  if (loveSelect) {
    loveSelect.value = state.inputs.lenAmorAction || 'espejo';
    loveSelect.addEventListener('change', () => {
      state.inputs.lenAmorAction = loveSelect.value;
      state.checks.len_amor = true;
      syncCheckboxesFromState();
      awardXPAndCoins(25, 10, '❤️ ¡Acto de amor propio registrado!');
    });
  }
}

// =========================================================================
// 10. TEMPORIZADORES EXACTOS (POSICIÓN DE PODER Y MEDITACIÓN 4S-4S-4S)
// =========================================================================
function initTimersAndExactMeditation() {
  const btnPower = document.getElementById('btn-power-pose-timer');
  const timeSpan = document.getElementById('power-pose-time');
  let remPower = 120;

  btnPower.addEventListener('click', () => {
    if (powerPoseInterval) {
      clearInterval(powerPoseInterval);
      powerPoseInterval = null;
      remPower = 120;
      timeSpan.textContent = '02:00';
      return;
    }
    showToast('🦸‍♂️ ¡Pecho orgulloso, hombros atrás y mirada arriba!');
    powerPoseInterval = setInterval(() => {
      remPower--;
      timeSpan.textContent = `${String(Math.floor(remPower / 60)).padStart(2, '0')}:${String(remPower % 60).padStart(2, '0')}`;
      if (remPower <= 0) {
        clearInterval(powerPoseInterval);
        powerPoseInterval = null;
        remPower = 120;
        timeSpan.textContent = '02:00';
        state.checks.fis_postura = true;
        syncCheckboxesFromState();
        launchConfetti();
        awardXPAndCoins(50, 20, '🔥 ¡2 min de Posición de Poder completados!');
      }
    }, 1000);
  });

  const btnBreathe = document.getElementById('btn-breathe-guide');
  const breatheStatus = document.getElementById('breathe-status');
  const breatheSecNum = document.getElementById('breathe-seconds-num');
  const breatheCircle = document.getElementById('breathe-visual-circle');
  const breatheCycle = document.getElementById('breathe-cycle-counter');

  btnBreathe.addEventListener('click', () => {
    if (breatheInterval) {
      clearInterval(breatheInterval);
      breatheInterval = null;
      breatheCircle.className = 'breathe-circle';
      breatheSecNum.textContent = '4s';
      breatheStatus.textContent = 'Inhala (4s) • Sostén (4s) • Exhala (4s)';
      breatheCycle.textContent = '5 ciclos (60s exactos)';
      btnBreathe.textContent = '🧘‍♂️ Iniciar Respiración';
      return;
    }

    const phases = [
      { name: '🌬️ Inhala profundo...', cls: 'inhale' },
      { name: '✨ Sostén en calma...', cls: 'hold' },
      { name: '🕊️ Exhala y suelta...', cls: 'exhale' }
    ];
    let phaseIdx = 0;
    let secLeft = 4;
    let cycle = 0;

    const tickRender = () => {
      const p = phases[phaseIdx];
      breatheCircle.className = `breathe-circle ${p.cls}`;
      breatheSecNum.textContent = `${secLeft}s`;
      breatheStatus.textContent = `${p.name} (${secLeft}s)`;
      breatheCycle.textContent = `Ciclo ${cycle + 1} de 5`;
      btnBreathe.textContent = '⏹️ Detener';
    };
    tickRender();

    breatheInterval = setInterval(() => {
      secLeft--;
      if (secLeft <= 0) {
        phaseIdx++;
        if (phaseIdx >= phases.length) {
          phaseIdx = 0;
          cycle++;
          if (cycle >= 5) {
            clearInterval(breatheInterval);
            breatheInterval = null;
            breatheCircle.className = 'breathe-circle';
            breatheSecNum.textContent = '✓';
            breatheStatus.textContent = '¡Mente en paz! ✓';
            breatheCycle.textContent = 'Meditación de 60s completada';
            btnBreathe.textContent = '🧘‍♂️ Volver a Meditar';
            state.checks.len_meditar = true;
            syncCheckboxesFromState();
            launchConfetti();
            awardXPAndCoins(50, 20, '🧘‍♂️ ¡Meditación 60s completada!');
            return;
          }
        }
        secLeft = 4;
      }
      tickRender();
    }, 1000);
  });

  document.getElementById('btn-next-happiness-habit').addEventListener('click', () => {
    currentHabitIndex = (currentHabitIndex + 1) % HAPPINESS_HABITS_POOL.length;
    document.getElementById('suggested-habit-text').textContent = `💡 ${HAPPINESS_HABITS_POOL[currentHabitIndex]}`;
  });
}

// =========================================================================
// 11. NEAT STEPS + ACTUALIZACIÓN DE PILA Y HUD
// =========================================================================
function initNEATSteps() {
  const goalPills = document.querySelectorAll('.step-pill');
  const slider = document.getElementById('steps-slider');
  const curLabel = document.getElementById('current-steps-label');
  const goalLabel = document.getElementById('goal-steps-label');
  const stairsLabel = document.getElementById('stairs-count');

  const renderSteps = () => {
    slider.max = state.stepsGoal;
    slider.value = Math.min(state.currentSteps, state.stepsGoal);
    curLabel.textContent = Number(state.currentSteps).toLocaleString('es-MX');
    goalLabel.textContent = Number(state.stepsGoal).toLocaleString('es-MX');
    stairsLabel.textContent = Number(state.stairsCount) || 0;
    goalPills.forEach((p) => p.classList.toggle('active', Number(p.dataset.goal) === Number(state.stepsGoal)));

    if (state.currentSteps >= state.stepsGoal && !state.checks.fis_neat) {
      state.checks.fis_neat = true;
      syncCheckboxesFromState();
      launchConfetti();
      awardXPAndCoins(40, 20, '👟 ¡Meta de pasos diarios cumplida!');
    }
  };
  renderSteps();

  goalPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const val = pill.dataset.goal;
      if (val === 'custom') {
        const custom = parseInt(prompt('Nueva meta diaria de pasos (ej. 4000, 7500):', state.stepsGoal), 10);
        if (!isNaN(custom) && custom >= 500) state.stepsGoal = custom;
      } else {
        state.stepsGoal = Number(val);
      }
      saveState();
      renderSteps();
    });
  });

  slider.addEventListener('input', () => {
    state.currentSteps = Number(slider.value);
    saveState();
    renderSteps();
  });

  document.querySelectorAll('[data-add-steps]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const add = Number(btn.dataset.addSteps);
      state.currentSteps = Math.min(state.stepsGoal + 5000, (Number(state.currentSteps) || 0) + add);
      saveState();
      renderSteps();
      awardXPAndCoins(10, 5, `👟 +${add} pasos NEAT`);
    });
  });

  document.getElementById('btn-add-stairs').addEventListener('click', () => {
    state.stairsCount = (Number(state.stairsCount) || 0) + 1;
    state.currentSteps = (Number(state.currentSteps) || 0) + 150;
    state.checks.fis_neat = true;
    syncCheckboxesFromState();
    renderSteps();
    awardXPAndCoins(20, 10, '🪜 ¡Escaleras sumadas!');
  });
}

function updateBatteryUI() {
  const fisIds = ['fis_postura', 'fis_rutina_yt', 'fis_movimiento', 'fis_neat', 'fis_extra'];
  const enfIds = ['enf_objetivos', 'enf_foto_paciencia', 'enf_impulso', 'enf_terminacion', 'enf_reflexion', 'enf_celebracion'];
  const lenIds = ['len_meditar', 'len_alimentos', 'len_habitos_felicidad', 'len_manifestar', 'len_gratitud', 'len_amor', 'len_sueno'];

  const fisScore = fisIds.filter((id) => state.checks[id]).length;
  const enfScore = enfIds.filter((id) => state.checks[id]).length;
  const lenScore = lenIds.filter((id) => state.checks[id]).length;
  const totalDone = fisScore + enfScore + lenScore;

  const isDay1Mode = !!document.getElementById('tab-dashboard')?.classList.contains('day1-mode');
  const day1Done = ['fis_postura', 'enf_impulso', 'len_gratitud'].filter((id) => state.checks[id]).length;
  const pct = isDay1Mode ? Math.round((day1Done / 3) * 100) : Math.round((totalDone / 18) * 100);

  document.getElementById('score-fisiologia').textContent = `${fisScore}/5`;
  document.getElementById('score-enfoque').textContent = `${enfScore}/6`;
  document.getElementById('score-lenguaje').textContent = `${lenScore}/7`;
  document.getElementById('pill-prog-fis').textContent = `${fisScore}/5 listos`;
  document.getElementById('pill-prog-enf').textContent = `${enfScore}/6 listos`;
  document.getElementById('pill-prog-len').textContent = `${lenScore}/7 listos`;
  document.getElementById('total-checks-done-label').textContent = isDay1Mode ? `${day1Done} de 3` : `${totalDone} de 18`;

  const xp = Number(state.xp) || 0;
  document.getElementById('hud-xp-value').textContent = xp.toLocaleString('es-MX');
  document.getElementById('hud-coins-value').textContent = Number(state.coins || 0).toLocaleString('es-MX');
  document.getElementById('hud-battery-pct').textContent = isDay1Mode ? `${day1Done}/3` : `${pct}%`;

  const lvlBadge = document.getElementById('user-level-badge');
  const lvlChip = document.getElementById('hero-level-chip');
  const hudLvlShort = document.getElementById('hud-lvl-short');
  const avatarEmoji = document.getElementById('hero-avatar-emoji');
  const xpFill = document.getElementById('xp-bar-fill');
  const xpCur = document.getElementById('xp-current-level-text');
  const xpNext = document.getElementById('xp-next-level-text');

  if (xp >= 1500) {
    lvlBadge.textContent = '👑 Leyenda Mr. Muévase';
    lvlChip.textContent = 'LVL 4';
    hudLvlShort.textContent = 'Nvl 4';
    avatarEmoji.textContent = '🦸‍♂️';
    xpFill.style.width = '100%';
    xpCur.textContent = `${xp} XP`;
    xpNext.textContent = '¡Rango Máximo!';
  } else if (xp >= 800) {
    lvlBadge.textContent = '⚡ Guerrero de Disciplina';
    lvlChip.textContent = 'LVL 3';
    hudLvlShort.textContent = 'Nvl 3';
    avatarEmoji.textContent = '🦸‍♂️';
    xpFill.style.width = `${Math.min(100, ((xp - 800) / 700) * 100)}%`;
    xpCur.textContent = `${xp} / 1,500 XP`;
    xpNext.textContent = 'Siguiente: Nivel 4';
  } else if (xp >= 300) {
    lvlBadge.textContent = '🔥 Rompedor de Patrones';
    lvlChip.textContent = 'LVL 2';
    hudLvlShort.textContent = 'Nvl 2';
    avatarEmoji.textContent = '🏃‍♂️';
    xpFill.style.width = `${Math.min(100, ((xp - 300) / 500) * 100)}%`;
    xpCur.textContent = `${xp} / 800 XP`;
    xpNext.textContent = 'Siguiente: Nivel 3';
  } else {
    lvlBadge.textContent = '🌱 Aprendiz en Movimiento';
    lvlChip.textContent = 'LVL 1';
    hudLvlShort.textContent = 'Nvl 1';
    avatarEmoji.textContent = pct >= 50 ? '🏃‍♂️' : '🚶‍♂️';
    xpFill.style.width = `${Math.min(100, (xp / 300) * 100)}%`;
    xpCur.textContent = `${xp} / 300 XP`;
    xpNext.textContent = 'Siguiente: Nivel 2';
  }

  // Boss HP
  const boss = DAILY_BOSSES[Number(state.bossIndex) || 0] || DAILY_BOSSES[0];
  const bossHp = Math.max(0, 100 - pct);
  const bossBox = document.getElementById('rpg-boss-box');
  document.getElementById('boss-hp-fill').style.width = `${bossHp}%`;
  if (bossHp <= 20) {
    bossBox.classList.add('boss-defeated');
    document.getElementById('boss-emoji').textContent = '🏳️';
    document.getElementById('boss-name-title').textContent = `¡${boss.name} DERROTADO!`;
    document.getElementById('boss-taunt-text').textContent = '“¡Tu disciplina me venció por completo hoy!”';
    document.getElementById('boss-hp-label').textContent = `🏆 VICTORIA (${bossHp}%)`;
  } else {
    bossBox.classList.remove('boss-defeated');
    document.getElementById('boss-emoji').textContent = boss.emoji;
    document.getElementById('boss-name-title').textContent = boss.name;
    document.getElementById('boss-taunt-text').textContent = boss.taunt;
    document.getElementById('boss-hp-label').textContent = `${bossHp}%`;
  }

  // Batería 9 celdas
  const activeCells = Math.min(9, Math.ceil((pct / 100) * 9));
  document.querySelectorAll('#battery-cells-container .battery-cell').forEach((cell, idx) => {
    cell.classList.toggle('active', idx < activeCells || (pct > 0 && idx === 0));
  });

  const pctText = document.getElementById('battery-percent-text');
  const statusPill = document.getElementById('battery-status-pill');
  const lowBanner = document.getElementById('low-battery-banner');
  pctText.textContent = isDay1Mode ? `${day1Done}/3` : `${pct}%`;

  if (pct < 35) {
    statusPill.className = 'pill-tag tag-turquoise';
    statusPill.textContent = '🌱 INICIANDO TU DÍA — PASOS DE BEBÉ';
    pctText.style.color = '#9cf0ff';
    lowBanner.classList.remove('hidden');
  } else if (pct < 75) {
    statusPill.className = 'pill-tag tag-yellow';
    statusPill.textContent = '🟡 EN IMPULSO — ¡MUY BIEN!';
    pctText.style.color = '#ffd028';
    lowBanner.classList.add('hidden');
  } else {
    statusPill.className = 'pill-tag tag-green';
    statusPill.textContent = '🟢 ¡PILA LLENA! FELICIDAD = PROGRESO';
    pctText.style.color = '#17b890';
    lowBanner.classList.add('hidden');
  }

  [
    ['fisiologia', fisScore === 5],
    ['enfoque', enfScore === 6],
    ['lenguaje', lenScore === 7]
  ].forEach(([p, done]) => {
    const btn = document.querySelector(`.btn-pillar-master-check[data-master-pillar="${p}"]`);
    if (btn) {
      btn.classList.toggle('completed', done);
      btn.textContent = done ? `✅ COMBO ${p.toUpperCase()} COMPLETADO` : `☑️ COMPLETAR COMBO ${p.toUpperCase()}`;
    }
  });
}

// =========================================================================
// 12. BLOG & COMUNIDAD (XSS-SAFE DOM RENDERING)
// =========================================================================
function initBlog() {
  const form = document.getElementById('blog-post-form');
  const imgInput = document.getElementById('post-image-input');
  const imgLabel = document.getElementById('post-image-preview-name');

  imgInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      pendingBlogImageData = await compressImageToSafeDataUrl(file, 640);
      imgLabel.textContent = `✅ Foto lista: ${file.name}`;
    } catch (err) {
      showToast(`⚠️ ${err.message}`);
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('post-title').value.trim();
    const category = document.getElementById('post-category').value;
    const milestone = document.getElementById('post-milestone').value.trim();
    const content = document.getElementById('post-content').value.trim();
    if (!title || !content) return;

    const author = state.user?.name || 'Miembro Mr. Muévase';
    const profileTag = state.user?.profile || 'Comunidad Feliz';
    let postId = 'post-' + Date.now();

    if (window.MrMuevaseCloud?.getSession()) {
      try {
        const created = await window.MrMuevaseCloud.createBlogPost({
          author,
          profileTag,
          category,
          milestone: milestone || '⚡ Felicidad = Progreso',
          title,
          content
        });
        if (created?.[0]?.id) postId = created[0].id;
      } catch (err) {
        showToast(`⚠️ ${err.message}`);
        return;
      }
    }

    state.blogPosts.unshift({
      id: postId,
      author,
      profileTag,
      category,
      milestone: milestone || '⚡ Felicidad = Progreso',
      title,
      content,
      date: 'Justo ahora',
      featured: false,
      image: isSafeImageDataUrl(pendingBlogImageData) ? pendingBlogImageData : '',
      reactions: { fire: 1, heart: 1, clap: 1 },
      comments: []
    });

    pendingBlogImageData = '';
    imgLabel.textContent = '';
    form.reset();
    renderBlogFeed();
    launchConfetti();
    awardXPAndCoins(50, 25, '🌎 ¡Publicado en la Comunidad!');
  });

  renderBlogFeed();
}

function renderBlogFeed() {
  const feedEl = document.getElementById('blog-feed-list');
  const countBadge = document.getElementById('blog-count-badge');
  if (countBadge) countBadge.textContent = state.blogPosts.length;
  if (!feedEl) return;

  feedEl.textContent = '';

  state.blogPosts.forEach((post) => {
    const card = document.createElement('article');
    card.className = `blog-post-card ${post.featured ? 'featured-founder' : ''}`;
    const safeId = escapeHtml(post.id);
    const initials = escapeHtml(
      String(post.author || 'MM')
        .split(' ')
        .map((n) => n[0] || '')
        .join('')
        .slice(0, 2)
        .toUpperCase()
    );

    const commentsHtml = (post.comments || [])
      .map((c) => `<div class="comment-item"><strong>${escapeHtml(c.author)}:</strong> ${escapeHtml(c.text)}</div>`)
      .join('');

    card.innerHTML = `
      <div class="post-meta-top">
        <div class="post-author-info">
          <div class="author-avatar">${escapeHtml(initials)}</div>
          <div>
            <div class="author-name">${escapeHtml(post.author)}</div>
            <div class="author-sub">${escapeHtml(post.profileTag)} • ${escapeHtml(post.date)}</div>
          </div>
        </div>
        <span class="pill-tag tag-green">${escapeHtml(post.milestone)}</span>
      </div>
      <h3 class="post-title">${escapeHtml(post.title)}</h3>
      <p class="post-body">${escapeHtml(post.content)}</p>
      <div class="post-image-slot"></div>
      <div class="post-actions-bar">
        <button type="button" class="btn-reaction" data-react="fire" data-id="${safeId}">🔥 ¡Muévase! (${Number(post.reactions?.fire) || 0})</button>
        <button type="button" class="btn-reaction" data-react="heart" data-id="${safeId}">❤️ (${Number(post.reactions?.heart) || 0})</button>
        <button type="button" class="btn-reaction" data-react="clap" data-id="${safeId}">👏 (${Number(post.reactions?.clap) || 0})</button>
        ${isVerifiedCloudAdmin ? `<button type="button" class="btn-reaction btn-delete-post" data-id="${safeId}" style="border-color:var(--danger);color:#ffb4ab">🗑️ Moderar</button>` : ''}
      </div>
      <div class="comments-section">
        <div>${commentsHtml}</div>
        <form class="comment-form" data-post-id="${safeId}">
          <input type="text" placeholder="Escribe ánimo para ${escapeHtml(post.author)}..." required maxlength="300" />
          <button type="submit" class="btn-secondary-sm">+10 XP</button>
        </form>
      </div>`;

    if (post.image && isSafeImageDataUrl(post.image)) {
      const slot = card.querySelector('.post-image-slot');
      const img = document.createElement('img');
      img.src = post.image;
      img.alt = 'Avance comunitario';
      img.style.cssText = 'width:100%;max-height:280px;object-fit:cover;border-radius:10px;margin-bottom:0.65rem';
      slot.appendChild(img);
    }

    feedEl.appendChild(card);
  });

  feedEl.querySelectorAll('.btn-reaction:not(.btn-delete-post)').forEach((btn) => {
    btn.addEventListener('click', () => {
      const post = state.blogPosts.find((p) => p.id === btn.dataset.id);
      if (post) {
        post.reactions[btn.dataset.react] = (Number(post.reactions[btn.dataset.react]) || 0) + 1;
        awardXPAndCoins(5, 2);
        renderBlogFeed();
      }
    });
  });

  feedEl.querySelectorAll('.btn-delete-post').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!isVerifiedCloudAdmin) return;
      const postId = btn.dataset.id;
      if (window.MrMuevaseCloud?.getSession()) {
        await window.MrMuevaseCloud.deleteBlogPost(postId);
      }
      state.blogPosts = state.blogPosts.filter((p) => p.id !== postId);
      saveState();
      renderBlogFeed();
      showToast('🗑️ Publicación eliminada por moderación Admin.');
    });
  });

  feedEl.querySelectorAll('.comment-form').forEach((cForm) => {
    cForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const post = state.blogPosts.find((p) => p.id === cForm.dataset.postId);
      const input = cForm.querySelector('input');
      const text = input.value.trim();
      if (!post || !text) return;
      post.comments.push({ author: state.user?.name || 'Miembro Mr. Muévase', text });
      renderBlogFeed();
      awardXPAndCoins(10, 5, '💬 ¡Comentario enviado!');
    });
  });
}

// =========================================================================
// 13. PWA OFFLINE, RECORDATORIOS Y ACCESIBILIDAD (TECLADO / ESCAPE)
// =========================================================================
async function showLocalReminderNotification(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg && reg.showNotification) {
      await reg.showNotification(title, {
        body,
        icon: './logo-muevase.webp',
        badge: './logo-muevase.webp',
        tag: 'mr-muevase-daily-reminder'
      });
    } else {
      new Notification(title, { body, icon: './logo-muevase.webp' });
    }
  } catch {}
}

function initPWAAndAccessibility() {
  // Registrar Service Worker para funcionamiento sin internet (PWA)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Aviso suave cuando se pierde o recupera conexión
  window.addEventListener('offline', () => {
    showToast('📡 Sin conexión: tu progreso se guarda localmente y se sincronizará al volver el internet.');
  });
  window.addEventListener('online', () => {
    showToast('✅ Conexión recuperada. Sincronizando tu progreso con la nube...');
    scheduleCloudProgressSave();
    trySyncCommitmentPhoto({ notifyOnFail: false });
    syncCloudData(false);
  });

  // Recordatorio local diario si el usuario activó notificaciones y aún no marca misiones hoy
  if (localStorage.getItem('mr_muevase_reminders_enabled') === '1' && 'Notification' in window && Notification.permission === 'granted') {
    const todayKey = getLocalDateKey();
    const lastReminded = localStorage.getItem('mr_muevase_last_reminder_date');
    const doneCount = Object.values(state.checks || {}).filter(Boolean).length;
    if (lastReminded !== todayKey && doneCount === 0) {
      localStorage.setItem('mr_muevase_last_reminder_date', todayKey);
      setTimeout(() => {
        showLocalReminderNotification(
          '🌱 Mr. Muévase — Tu paso de bebé de hoy',
          'Con 1 sola misión suave ya enciendes tu día. ¡Felicidad = Progreso!'
        );
      }, 4000);
    }
  }

  // Accesibilidad: cerrar modales abiertos con la tecla Escape
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    ['privacy-modal', 'vision-ritual-modal', 'admin-crm-modal'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) {
        el.classList.add('hidden');
      }
    });
    const authModal = document.getElementById('auth-modal');
    if (authModal && !authModal.classList.contains('hidden') && (window.MrMuevaseCloud?.getSession() || state.user)) {
      authModal.classList.add('hidden');
    }
  });
}

// =========================================================================
// 14. INVENTARIO SEMANAL Y PARTIDAS GUARDADAS
// =========================================================================
function initHistoryAndInventory() {
  document.getElementById('weekend-inventory-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const wins = document.getElementById('inv-wins').value.trim();
    const improve = document.getElementById('inv-improve').value.trim();
    const weightNote = document.getElementById('inv-weight-note').value.trim();
    if (!wins && !improve) return;

    state.weekendInventories.unshift({
      date: new Date().toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }),
      wins: wins || 'Seguí con pasos de bebé.',
      improve: improve || 'Mantener constancia.',
      weightNote: weightNote || 'Progreso constante'
    });
    e.target.reset();
    renderHistoryLists();
    launchConfetti();
    awardXPAndCoins(100, 40, '📅 ¡Inventario Semanal guardado!');
  });

  document.getElementById('btn-save-day-snapshot').addEventListener('click', () => {
    const totalDone = Object.values(state.checks).filter(Boolean).length;
    const pct = Math.round((totalDone / 18) * 100);
    state.dailySnapshots.unshift({
      date: new Date().toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
      pct,
      steps: Number(state.currentSteps) || 0,
      reflexion: state.inputs.enfReflexion || 'Avancé con disciplina hoy.'
    });
    state.streak = (Number(state.streak) || 1) + 1;
    updateUserHeaderUI();
    renderHistoryLists();
    launchConfetti();
    awardXPAndCoins(50, 25, `🔥 ¡Partida guardada! Racha: ${state.streak}d`);
  });

  renderHistoryLists();
}

function renderHistoryLists() {
  const invList = document.getElementById('saved-inventories-list');
  const snapList = document.getElementById('daily-snapshots-list');

  if (invList) {
    invList.innerHTML = (state.weekendInventories || [])
      .slice(0, 5)
      .map(
        (item) => `
      <div class="history-item-card">
        <strong>📅 ${escapeHtml(item.date)}</strong>
        <p style="font-size:0.78rem;margin-top:0.25rem">✅ ${escapeHtml(item.wins)}</p>
        <p style="font-size:0.78rem;color:var(--text-muted)">🌱 ${escapeHtml(item.improve)}</p>
      </div>`
      )
      .join('');
  }

  if (snapList) {
    snapList.innerHTML = (state.dailySnapshots || []).length
      ? state.dailySnapshots
          .slice(0, 5)
          .map(
            (s) => `
        <div class="history-item-card">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong>🗓️ ${escapeHtml(s.date)}</strong>
            <span class="pill-tag ${Number(s.pct) >= 75 ? 'tag-green' : Number(s.pct) >= 35 ? 'tag-yellow' : 'tag-red'}">Pila: ${Number(s.pct) || 0}%</span>
          </div>
          <p style="font-size:0.76rem;color:var(--text-muted);margin-top:0.25rem">👟 ${Number(s.steps || 0).toLocaleString('es-MX')} pasos • ${escapeHtml(s.reflexion)}</p>
        </div>`
          )
          .join('')
      : `<div class="history-item-card" style="font-size:0.78rem;color:var(--text-muted)">Guarda el cierre de tu día para llevar el historial de tu Pila de Felicidad.</div>`;
  }
}
