# 🔥 Mr. Muévase — Felicidad = Progreso

Aplicación Web Progresiva (PWA) de hábitos diarios y acompañamiento comunitario creada por **Jesús Sanabria (Mr. Muévase)** bajo la filosofía **Felicidad = Progreso**.

> **Aviso Médico:** Mr. Muévase es una herramienta de motivación y registro de hábitos saludables; **no sustituye consulta médica ni nutricional**. Si vives con diabetes, hipertensión, enfermedad cardíaca o lesiones articulares, consulta a tu médico y nutriólogo antes de modificar tu alimentación, medicamentos o actividad física.

## 🚀 Acceso y uso sin internet (PWA)
- **Web pública:** https://ingjesussanabria-mrmuevase.github.io/mr-muevase-app/
- Funciona en computadora y celular, con **Service Worker (`sw.js`)** para abrir sin conexión y sincronizar automáticamente con Supabase al recuperar internet.

## 🧩 Qué incluye la aplicación

1. **Registro Seguro y Privacidad (LFPDPPP):**
   - Autenticación en la nube con **Supabase Auth + RLS**.
   - Solicita **Nombre** y **Correo Electrónico**; el **Teléfono / WhatsApp**, el punto de partida y la intención personal son **opcionales**.
   - Incluye **Aviso Médico**, 3 preguntas de autocuidado (con confirmación médica si aplica) y **Aviso de Privacidad** actualizado conforme a la legislación vigente en México.

2. **Modo Día 1 (Inicio Suave) y 3 Pilares:**
   - **🌱 Día 1 (3 pasos de bebé):** Pantalla limpia con solo 3 misiones ganables y señal de alto de seguridad física.
   - **🏛️ 3 Pilares (18 hábitos):** **Fisiología** (Postura, Rutinas, Movimiento, NEAT), **Enfoque** (Objetivos, Espejo del Futuro, 4 Llaves y 7 Hábitos) y **Lenguaje** (Respiración 4-4-4, Alimentación consciente, Hábitos de felicidad, Manifiesto, Gratitud, Amor propio y Sueño).
   - **⏰ Paso a Paso:** Vista cronológica del día en 4 bloques.

3. **Progreso en la Nube, Eventos Wellness y Comunidad:**
   - Sincronización de XP, monedas, racha compasiva, checks, pasos, foto de compromiso comprimida, pendientes liberados y victorias en `public.user_progress` (acceso exclusivo por usuario mediante RLS).
   - **Eventos Wellness**, **Mi Resumen** (diario/semanal + inventario de fin de semana) y **Comunidad** con moderación y límites anti-spam.
