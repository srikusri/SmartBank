export const SESSION_KEY = 'sb_unlocked';

/** Lock the app now (shows the PIN screen if a Secret Key is set). */
export const lockApp = () => {
    try { sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
    window.dispatchEvent(new Event('smartbank:lock'));
};
