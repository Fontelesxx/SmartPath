/* Sessão e armazenamento isolado por conta. */
(() => {
  const CURRENT_USER_KEY = 'smartpath-current-user';
  const DATA_KEYS = [
    'smartpath-profile',
    'smartpath-study-sessions',
    'smartpath-performance',
    'smartpath-focus-by-subject',
    'smartpath-trail-completed',
    'smartpath-active-trail',
    'smartpath-active-session',
    'smartpath-ia-historico',
    'smartpath-ia-aberta',
    'smartpath-last-lesson',
    'smartpath-last-focus-subject'
  ];

  const normalizeEmail = email => String(email || '').trim().toLowerCase();
  const keyForUser = (key, email) => `smartpath:user:${encodeURIComponent(normalizeEmail(email))}:${key}`;

  function getUser() {
    try { return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || 'null'); } catch { return null; }
  }

  function setUser(user) {
    const email = normalizeEmail(user?.email);
    if (!email) throw new Error('A conta não possui e-mail válido.');

    const current = { email, name: String(user.name || '').trim() };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(current));
    localStorage.setItem('nomeUsuario', current.name);
    localStorage.setItem('emailUsuario', current.email);

    // Migra os dados antigos, que eram globais, apenas uma vez para a conta atual.
    DATA_KEYS.forEach(key => {
      const scopedKey = keyForUser(key, email);
      if (localStorage.getItem(scopedKey) === null && localStorage.getItem(key) !== null) {
        localStorage.setItem(scopedKey, localStorage.getItem(key));
      }
      // Impede que dados legados sejam associados à próxima conta que entrar.
      localStorage.removeItem(key);
    });
    return current;
  }

  function get(key, fallback = null) {
    const user = getUser();
    const value = user ? localStorage.getItem(keyForUser(key, user.email)) : null;
    return value === null ? fallback : value;
  }

  function set(key, value) {
    const user = getUser();
    if (!user) return;
    localStorage.setItem(keyForUser(key, user.email), String(value));
  }

  function remove(key) {
    const user = getUser();
    if (user) localStorage.removeItem(keyForUser(key, user.email));
  }

  function clearUserData() {
    const user = getUser();
    if (!user) return;
    DATA_KEYS.forEach(key => localStorage.removeItem(keyForUser(key, user.email)));
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem('nomeUsuario');
    localStorage.removeItem('emailUsuario');
  }

  function requireUser() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    if (!getUser() && path !== 'index.html' && path !== '') {
      window.location.replace('/index.html?login=required');
      return false;
    }
    return true;
  }

  window.SmartPathAuth = { getUser, setUser, get, set, remove, clearUserData, requireUser };
  requireUser();
})();
