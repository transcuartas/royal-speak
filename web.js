const field = document.querySelector('#private-link');
const feedback = document.querySelector('#web-error');
const serverDigest = '45cfd118a93b66e933e87324b3c5ae9bc9fa28b0316bc7f1f51371e0f3f5a912';
try {
  field.value = localStorage.getItem('royal-origin') || '';
} catch { /* El navegador puede bloquear el almacenamiento. */ }

document.querySelector('#open-web').addEventListener('submit', async event => {
  event.preventDefault();
  feedback.textContent = '';
  try {
    const link = new URL(field.value.trim());
    if (link.hostname.endsWith('.tailscale.com')) {
      feedback.textContent = 'Acepta ese enlace en Tailscale. Después pega aquí tu invitación personal de Royal Speak.';
      return;
    }
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(link.origin));
    const digest = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
    if (digest !== serverDigest || link.username || link.password || link.pathname !== '/' ||
        link.hash || (link.search && !/^\?(registro|invitacion)=[a-zA-Z0-9_-]{24}$/.test(link.search))) {
      throw new Error();
    }
    try { localStorage.setItem('royal-origin', link.origin); } catch { /* Acceso sin almacenamiento. */ }
    field.value = link.origin;
    location.assign(link.href);
  } catch {
    feedback.textContent = 'Usa la dirección del servidor o el enlace completo de Royal Speak que te envió el organizador.';
  }
});
