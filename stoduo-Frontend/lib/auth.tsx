const AUTH_CHANGE_EVENT = "stoduo:auth-change";

// Dengarkan perubahan token dari tab ini maupun tab browser lain.
export function subscribeToAuth(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

// Token yang tersimpan menandakan pengguna sudah login di sisi frontend.
export function getIsAuthenticated() {
  return Boolean(localStorage.getItem("token"));
}

// Snapshot server selalu anonim karena localStorage hanya tersedia di browser.
export function getServerAuthenticationSnapshot() {
  return false;
}

// storage event tidak berjalan di tab yang mengubah token, jadi kirim event lokal.
export function notifyAuthChange() {
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}