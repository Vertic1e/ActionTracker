/* ActionTracker — authenticated security project workspace. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const ICONS = {
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    timeline: '<path d="M4 5h7M4 12h12M4 19h9"/><circle cx="16" cy="5" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="15" cy="19" r="2"/>',
    check: '<path d="m5 12 4 4L19 6"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
    box: '<path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9L12 3Z"/><path d="m3.8 7.5 8.2 4.6 8.2-4.6M12 12.1V21"/>',
    report: '<path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.5Z"/><path d="M14 3.5V8h4M9 12h6M9 15.5h6M9 19h3"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
    edit: '<path d="m15 5 4 4M4 20l4.2-.9L19 8.3 15.7 5 4.9 15.8 4 20Z"/><path d="M12.5 20H21"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 14h11l1-14M9 7V4h6v3"/>',
    server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3c2.1 2.4 3.2 5.4 3.2 9s-1.1 6.6-3.2 9c-2.1-2.4-3.2-5.4-3.2-9S9.9 5.4 12 3Z"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .4-8A5.5 5.5 0 0 0 7 8.7 4.7 4.7 0 0 0 7 18Z"/>',
    shield: '<path d="M12 3 20 6v5.7c0 5.2-3.2 8.4-8 10.3-4.8-1.9-8-5.1-8-10.3V6l8-3Z"/><path d="m9 12 2 2 4-4"/>',
    activity: '<path d="M3 12h4l2.5-7 5 14 2.5-7h4"/>',
    flag: '<path d="M5 21V5m0 0c5-4 9 4 14 0v10c-5 4-9-4-14 0"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    file: '<path d="M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
    alert: '<path d="M12 3 2.8 19a1.5 1.5 0 0 0 1.3 2.2h15.8a1.5 1.5 0 0 0 1.3-2.2L12 3Z"/><path d="M12 9v5m0 3h.01"/>',
    layersSmall: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M8.5 10h7m-7 4h7m-7 4h4"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>',
    users: '<path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20"/><circle cx="10" cy="7.5" r="3.5"/><path d="M17 4.2a3.5 3.5 0 0 1 0 6.7M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35"/>',
  };

  function icon(name, size = 16) {
    const contents = ICONS[name] || ICONS.info;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${contents}</svg>`;
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }

  function localISO(date = new Date()) {
    const value = new Date(date);
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseISO(value) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day, 12, 0, 0);
  }

  function dateOffset(days, from = new Date()) {
    const date = new Date(from);
    date.setDate(date.getDate() + days);
    return localISO(date);
  }

  function shiftDate(value, days) {
    const date = parseISO(value);
    if (!date) return '';
    date.setDate(date.getDate() + days);
    return localISO(date);
  }

  function dayDelta(dateValue, anchorValue) {
    const date = parseISO(dateValue);
    const anchor = parseISO(anchorValue);
    if (!date || !anchor) return 0;
    const dateUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const anchorUtc = Date.UTC(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
    return Math.round((dateUtc - anchorUtc) / 86400000);
  }

  function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
    const date = typeof value === 'string' ? parseISO(value) : value;
    if (!date || Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat(undefined, options).format(date);
  }

  function shortDate(value) {
    return formatDate(value, { month: 'short', day: 'numeric' });
  }

  function startOfWeek(value = new Date()) {
    const date = typeof value === 'string' ? parseISO(value) : new Date(value);
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
    return localISO(date);
  }

  function endOfWeek(value = new Date()) {
    const date = parseISO(startOfWeek(value));
    date.setDate(date.getDate() + 6);
    return localISO(date);
  }

  function priorWeekRange() {
    const monday = parseISO(startOfWeek(new Date()));
    monday.setDate(monday.getDate() - 7);
    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);
    return { start: localISO(monday), end: localISO(sunday) };
  }

  function formatLongDay(value) {
    return formatDate(value, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }

  function formatTime(value) {
    if (!value) return '';
    const [h, m] = value.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return value;
    const date = new Date(2000, 0, 1, h, m);
    return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(date);
  }

  function currentTime() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  function formatHours(value) {
    const hours = Number(value) || 0;
    if (Number.isInteger(hours)) return String(hours);
    return hours.toFixed(2).replace(/0$/, '').replace(/\.0$/, '');
  }

  function dueText(value) {
    if (!value) return 'No due date';
    const today = localISO();
    if (value === today) return 'Due today';
    const tomorrow = dateOffset(1);
    if (value === tomorrow) return 'Due tomorrow';
    return `Due ${shortDate(value)}`;
  }

  function colorFor(project) {
    const colors = { teal: '#159989', blue: '#5e7bd4', amber: '#ce8b34', violet: '#866cc5', coral: '#d7775d' };
    return colors[project?.color] || colors.teal;
  }

  function emptyWorkspace() {
    return { version: 1, settings: { staleAfterDays: 7 }, projects: [], tasks: [], activities: [], assets: [] };
  }

  let db = emptyWorkspace();
  let currentUser = null;
  let authGeneration = 0;
  let authStatus = 'checking';
  let authMessage = '';
  let workspaceRevision = 0;
  let saveQueue = Promise.resolve();
  let saveVersion = 0;
  let adminUsers = [];
  let adminUsersLoaded = false;
  let adminUsersLoading = false;
  let currentPage = 'dashboard';
  let projectView = 'board';
  let ganttAnchor = startOfWeek();
  const GANTT_DAYS = 42;
  let projectStatusFilter = 'all';
  let checklistStatusFilter = 'all';
  let checklistProjectFilter = 'all';
  let checklistSearch = '';
  let inventorySearch = '';
  let inventoryProjectFilter = 'all';
  let timelineFrom = dateOffset(-13);
  let timelineTo = localISO();
  let timelineProject = 'all';
  let reportStart = startOfWeek();
  let reportEnd = localISO();
  let reportProjectFilter = 'all';
  let reportResult = null;
  let pendingDelete = null;
  let invitations = [];
  let invitationsLoaded = false;
  let invitationsLoading = false;
  let createdInvitationLink = null;
  let invitationInfo = null;
  let invitationError = '';
  let pendingInviteToken = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('invite') || '';

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
      credentials: 'same-origin',
      cache: 'no-store',
      ...options,
      headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) }
    });
    let payload = {};
    try { payload = await response.json(); } catch (error) { /* a non-JSON response is handled as an HTTP error */ }
    if (!response.ok) {
      const error = new Error(payload.error || `Request failed with status ${response.status}.`);
      error.status = response.status;
      error.code = payload.code;
      error.payload = payload;
      throw error;
    }
    return payload;
  }

  async function loadWorkspace() {
    const requestedUserId = currentUser?.id;
    const requestedGeneration = authGeneration;
    if (!requestedUserId) return;
    const response = await apiRequest('/api/workspace');
    if (currentUser?.id !== requestedUserId || authGeneration !== requestedGeneration) return;
    db = response.workspace || emptyWorkspace();
    workspaceRevision = Number(response.revision) || 1;
  }

  async function loadAdminUsers(showErrors = true) {
    if (!isAdmin()) return;
    const requestedUserId = currentUser.id;
    const requestedGeneration = authGeneration;
    adminUsersLoading = true;
    try {
      const response = await apiRequest('/api/admin/users');
      if (currentUser?.id !== requestedUserId || authGeneration !== requestedGeneration || !isAdmin()) return;
      adminUsers = Array.isArray(response.users) ? response.users : [];
      adminUsersLoaded = true;
    } catch (error) {
      if (currentUser?.id !== requestedUserId || authGeneration !== requestedGeneration) return;
      if (error.status === 401) return handleExpiredSession();
      if (showErrors) toast(error.message, 'error');
    } finally {
      if (currentUser?.id === requestedUserId && authGeneration === requestedGeneration) {
        adminUsersLoading = false;
        if (currentPage === 'users') render();
      }
    }
  }

  async function loadInvitations(showErrors = true) {
    if (!currentUser) return;
    const requestedUserId = currentUser.id;
    const requestedGeneration = authGeneration;
    invitationsLoading = true;
    try {
      const response = await apiRequest('/api/invitations');
      if (currentUser?.id !== requestedUserId || authGeneration !== requestedGeneration) return;
      invitations = Array.isArray(response.invitations) ? response.invitations : [];
      invitationsLoaded = true;
    } catch (error) {
      if (currentUser?.id !== requestedUserId || authGeneration !== requestedGeneration) return;
      if (error.status === 401) return handleExpiredSession();
      if (showErrors) toast(error.message, 'error');
    } finally {
      if (currentUser?.id === requestedUserId && authGeneration === requestedGeneration) {
        invitationsLoading = false;
        if (currentPage === 'invites') render();
      }
    }
  }

  async function initializeAuth() {
    authStatus = 'checking';
    authMessage = '';
    render();
    if (pendingInviteToken) {
      try {
        const response = await apiRequest('/api/invitations/lookup', {
          method: 'POST',
          body: JSON.stringify({ token: pendingInviteToken })
        });
        invitationInfo = response.invitation;
        invitationError = '';
      } catch (error) {
        invitationInfo = null;
        invitationError = error.message || 'This invitation is unavailable.';
      }
      currentUser = null;
      authStatus = 'ready';
      render();
      return;
    }
    try {
      const response = await apiRequest('/api/auth/session');
      currentUser = response.user;
      authStatus = 'ready';
      authMessage = '';
      if (!currentUser.mustChangePassword) {
        await loadWorkspace();
        if (isAdmin()) await loadAdminUsers(false);
      }
    } catch (error) {
      currentUser = null;
      authStatus = 'ready';
      authMessage = error.status === 401 ? '' : error.message;
    }
    render();
  }

  async function submitLogin(form) {
    const data = new FormData(form);
    const email = String(data.get('email') || '').trim();
    const password = String(data.get('password') || '');
    authStatus = 'checking';
    authMessage = '';
    render();
    try {
      const response = await apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      currentUser = response.user;
      currentPage = 'dashboard';
      authStatus = 'ready';
      if (!currentUser.mustChangePassword) {
        await loadWorkspace();
        if (isAdmin()) await loadAdminUsers(false);
      }
      render();
      if (!currentUser.mustChangePassword) toast(`Signed in as ${isAdmin() ? 'Admin' : 'Normal user'}.`);
    } catch (error) {
      currentUser = null;
      authStatus = 'ready';
      authMessage = error.message || 'Sign-in could not be completed.';
      render();
    }
  }

  async function submitPasswordChange(form) {
    const data = new FormData(form);
    const currentPassword = String(data.get('currentPassword') || '');
    const newPassword = String(data.get('newPassword') || '');
    const confirmPassword = String(data.get('confirmPassword') || '');
    if (newPassword !== confirmPassword) {
      const error = $('#login-error');
      error.textContent = 'The new passwords do not match.';
      error.classList.add('is-visible');
      return;
    }
    try {
      const response = await apiRequest('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      currentUser = response.user;
      authMessage = '';
      await loadWorkspace();
      if (isAdmin()) await loadAdminUsers(false);
      currentPage = 'dashboard';
      render();
      toast('Password updated. Workspace access is enabled.');
    } catch (error) {
      const message = $('#login-error');
      if (message) {
        message.textContent = error.message;
        message.classList.add('is-visible');
      }
    }
  }

  function clearPrivateWorkspaceView() {
    authGeneration += 1;
    saveVersion += 1;
    db = emptyWorkspace();
    workspaceRevision = 0;
    adminUsers = [];
    adminUsersLoaded = false;
    adminUsersLoading = false;
    invitations = [];
    invitationsLoaded = false;
    invitationsLoading = false;
    createdInvitationLink = null;
    reportResult = null;
    pendingDelete = null;
    const page = $('#page-content');
    if (page) page.replaceChildren();
    const modal = $('#modal-root');
    if (modal) modal.replaceChildren();
    const privateLabels = ['#sidebar-user-name', '#sidebar-user-role', '#topbar-role', '#topbar-avatar', '#sidebar-avatar', '#nav-project-count', '#nav-task-count', '#nav-asset-count'];
    privateLabels.forEach(selector => { const element = $(selector); if (element) element.textContent = ''; });
    $('#topbar-avatar')?.removeAttribute('title');
    const projectAlert = $('#nav-project-alert');
    if (projectAlert) {
      projectAlert.hidden = true;
      projectAlert.title = '';
      projectAlert.setAttribute('aria-label', 'No stale project statuses');
    }
    $('#toast-stack')?.replaceChildren();
  }

  function signOut() {
    void apiRequest('/api/auth/logout', { method: 'POST', body: '{}' }).catch(() => {});
    currentUser = null;
    currentPage = 'dashboard';
    authStatus = 'ready';
    authMessage = '';
    clearPrivateWorkspaceView();
    render();
  }

  async function submitUser(form) {
    if (!isAdmin()) return toast('Administrator permission is required to manage accounts.', 'error');
    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') || '').trim(),
      email: String(data.get('email') || '').trim(),
      role: String(data.get('role') || 'user'),
      password: String(data.get('password') || '')
    };
    try {
      await apiRequest('/api/admin/users', { method: 'POST', body: JSON.stringify(payload) });
      $('#modal-root').innerHTML = '';
      adminUsersLoaded = false;
      await loadAdminUsers(false);
      toast('Account created. Share the temporary password through an approved secure channel.');
    } catch (error) {
      setFormError(form, error.message);
    }
  }

  async function submitInvitation(form) {
    if (!currentUser) return;
    const data = new FormData(form);
    const email = String(data.get('email') || '').trim();
    const submit = form.querySelector('button[type="submit"]');
    const errorNode = $('#invite-error');
    if (errorNode) {
      errorNode.textContent = '';
      errorNode.classList.remove('is-visible');
    }
    if (submit) submit.disabled = true;
    try {
      const response = await apiRequest('/api/invitations', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      const token = response.token;
      createdInvitationLink = {
        email: response.invitation.email,
        url: `${window.location.origin}${window.location.pathname}#invite=${encodeURIComponent(token)}`
      };
      invitationsLoaded = false;
      await loadInvitations(false);
      render();
      toast('Invitation link created. Copy it and send it securely to the intended person.');
    } catch (error) {
      if (error.status === 401) return handleExpiredSession();
      if (errorNode) {
        errorNode.textContent = error.message || 'The invitation could not be created.';
        errorNode.classList.add('is-visible');
      } else toast(error.message, 'error');
      if (submit) submit.disabled = false;
    }
  }

  async function submitInvitationAccept(form) {
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const password = String(data.get('password') || '');
    const confirmPassword = String(data.get('confirmPassword') || '');
    const errorNode = $('#invite-accept-error');
    const submit = form.querySelector('button[type="submit"]');
    if (errorNode) {
      errorNode.textContent = '';
      errorNode.classList.remove('is-visible');
    }
    if (password !== confirmPassword) {
      if (errorNode) {
        errorNode.textContent = 'The passwords do not match.';
        errorNode.classList.add('is-visible');
      }
      return;
    }
    if (submit) submit.disabled = true;
    try {
      const response = await apiRequest('/api/invitations/accept', {
        method: 'POST',
        body: JSON.stringify({ token: pendingInviteToken, name, password })
      });
      currentUser = response.user;
      pendingInviteToken = '';
      invitationInfo = null;
      invitationError = '';
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      currentPage = 'dashboard';
      authStatus = 'ready';
      authMessage = '';
      await loadWorkspace();
      render();
      toast('Welcome to the shared workspace.');
    } catch (error) {
      if (errorNode) {
        errorNode.textContent = error.message || 'The invitation could not be accepted.';
        errorNode.classList.add('is-visible');
      }
      if (submit) submit.disabled = false;
      if (error.status === 410) {
        invitationError = error.message;
        invitationInfo = null;
      }
    }
  }

  async function revokeInvitation(id) {
    try {
      await apiRequest(`/api/invitations/${encodeURIComponent(id)}`, { method: 'DELETE', body: '{}' });
      invitationsLoaded = false;
      await loadInvitations(false);
      toast('Invitation link revoked.');
    } catch (error) {
      if (error.status === 401) return handleExpiredSession();
      toast(error.message || 'The invitation could not be revoked.', 'error');
    }
  }

  async function copyInvitationLink() {
    const input = $('#created-invite-link');
    if (!input || !createdInvitationLink) return;
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(createdInvitationLink.url);
      else {
        input.focus();
        input.select();
        document.execCommand('copy');
      }
      toast('Invitation link copied. Share it only with the intended person.');
    } catch (error) {
      input.focus();
      input.select();
      toast('Clipboard access was blocked. The link is selected so you can copy it manually.', 'error');
    }
  }

  function cancelInvitation() {
    pendingInviteToken = '';
    invitationInfo = null;
    invitationError = '';
    authMessage = '';
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    render();
  }

  async function toggleUser(id, active) {
    if (!isAdmin()) return toast('Administrator permission is required to manage accounts.', 'error');
    try {
      await apiRequest(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ active })
      });
      adminUsersLoaded = false;
      await loadAdminUsers(false);
      toast(active ? 'Account enabled.' : 'Account disabled; active sessions were revoked.');
    } catch (error) {
      toast(error.message, 'error');
    }
  }

  async function updateAlertThreshold(value) {
    if (!isAdmin()) return toast('Only an admin can change the status-alert threshold.', 'error');
    db.settings = { ...(db.settings || {}), staleAfterDays: Math.max(1, Number(value) || 7) };
    if (!await persist()) return;
    render();
    toast(`Status alerts now trigger after ${staleAfterDays()} days.`);
  }

  async function persist() {
    if (!currentUser) return false;
    const actorId = currentUser.id;
    const actorGeneration = authGeneration;
    const snapshot = clone(db);
    const operationVersion = ++saveVersion;
    let saved = false;
    const operation = saveQueue.then(async () => {
      if (currentUser?.id !== actorId || authGeneration !== actorGeneration) return;
      try {
        const response = await apiRequest('/api/workspace', {
          method: 'PUT',
          body: JSON.stringify({ workspace: snapshot, revision: workspaceRevision })
        });
        if (currentUser?.id !== actorId || authGeneration !== actorGeneration) return;
        workspaceRevision = Number(response.revision) || workspaceRevision + 1;
        if (operationVersion === saveVersion) db = response.workspace;
        saved = true;
      } catch (error) {
        if (currentUser?.id !== actorId || authGeneration !== actorGeneration) return;
        if (error.status === 401) {
          await handleExpiredSession();
          return;
        }
        if (error.status === 409 && error.payload?.workspace) {
          if (operationVersion === saveVersion) {
            db = error.payload.workspace;
            workspaceRevision = Number(error.payload.revision) || workspaceRevision;
            render();
          }
          toast('Another session updated this workspace. Your save was not applied; review the latest data and retry.', 'error');
          return;
        }
        if (operationVersion === saveVersion) {
          try { await loadWorkspace(); render(); } catch (reloadError) { /* retain the current view when service is unavailable */ }
        }
        toast(error.message || 'The change could not be saved.', 'error');
      }
    });
    saveQueue = operation.catch(() => {});
    await operation;
    return saved;
  }

  async function handleExpiredSession() {
    currentUser = null;
    authStatus = 'ready';
    authMessage = 'Your session expired. Please sign in again.';
    clearPrivateWorkspaceView();
    render();
  }

  function newId(prefix) {
    const uuid = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 9)}`;
    return `${prefix}-${uuid}`;
  }

  function isAdmin() { return currentUser?.role === 'admin'; }
  function staleAfterDays() { return Math.max(1, Number(db.settings?.staleAfterDays) || 7); }
  function projectStatusAge(project) { return Math.max(0, dayDelta(localISO(), project.statusSince || project.startDate || localISO())); }
  function staleProjects() {
    return db.projects.filter(project => project.status !== 'complete' && projectStatusAge(project) > staleAfterDays())
      .sort((a, b) => projectStatusAge(b) - projectStatusAge(a));
  }
  function projectById(id) { return db.projects.find(project => project.id === id); }
  function taskById(id) { return db.tasks.find(task => task.id === id); }
  function projectTasks(projectId) { return db.tasks.filter(task => task.projectId === projectId); }
  function taskProgress(projectId) {
    const tasks = projectTasks(projectId);
    if (!tasks.length) return 0;
    return Math.round(tasks.filter(task => task.status === 'done').length / tasks.length * 100);
  }
  function hoursForProject(projectId, from = null, to = null) {
    return db.activities.filter(item => item.projectId === projectId && (!from || item.date >= from) && (!to || item.date <= to)).reduce((sum, item) => sum + (Number(item.hours) || 0), 0);
  }
  function statusName(status) {
    return ({ 'todo': 'To do', 'in-progress': 'In progress', 'blocked': 'Blocked', 'done': 'Complete', 'active': 'Active', 'planning': 'Planning', 'on-hold': 'On hold', 'complete': 'Complete' })[status] || status || '—';
  }
  function statusPill(status) {
    const allowed = ['todo', 'in-progress', 'blocked', 'done', 'active', 'planning', 'on-hold', 'complete'];
    const cls = allowed.includes(status) ? status : 'todo';
    return `<span class="pill pill-${cls}"><span class="pill-dot"></span>${escapeHTML(statusName(status))}</span>`;
  }
  function priorityMarkup(priority) {
    const safe = ['critical', 'high', 'medium', 'low'].includes(priority) ? priority : 'low';
    const label = safe.charAt(0).toUpperCase() + safe.slice(1);
    return `<span class="priority priority-${safe}"><span class="priority-mark"></span>${label}</span>`;
  }
  function projectSwatch(project) {
    return `<span class="project-swatch" style="--project-color:${colorFor(project)}"></span>`;
  }
  function typeIcon(kind) {
    if (kind === 'OS hardening') return 'server';
    if (kind === 'Penetration test') return 'shield';
    if (kind === 'Vulnerability assessment') return 'activity';
    if (kind === 'Project coordination') return 'layers';
    return 'target';
  }
  function assetIcon(type) {
    if (/domain|network/i.test(type || '')) return 'globe';
    if (/cloud/i.test(type || '')) return 'cloud';
    if (/application|service/i.test(type || '')) return 'monitor';
    if (/server|machine|vm/i.test(type || '')) return 'server';
    return 'box';
  }
  function dueClass(date) {
    if (!date || date >= localISO()) return '';
    return 'is-overdue';
  }
  function visibleProjects() {
    return db.projects.filter(project => projectStatusFilter === 'all' || project.status === projectStatusFilter);
  }
  function fillStaticIcons(root = document) {
    $$('[data-icon]', root).forEach(element => {
      if (!element.dataset.iconReady) {
        element.innerHTML = icon(element.dataset.icon, element.classList.contains('nav-icon') ? 17 : 16);
        element.dataset.iconReady = 'true';
      }
    });
  }

  function render() {
    const appShell = $('#app-shell');
    const loginScreen = $('#login-screen');
    if (pendingInviteToken) {
      appShell?.classList.add('is-hidden');
      if (loginScreen) {
        loginScreen.classList.remove('is-hidden');
        loginScreen.innerHTML = authStatus === 'checking'
          ? renderInvitationLoading()
          : (invitationInfo ? renderInvitationAccept() : renderInvitationUnavailable());
        fillStaticIcons(loginScreen);
      }
      return;
    }
    if (authStatus === 'checking' || !currentUser || currentUser.mustChangePassword) {
      appShell?.classList.add('is-hidden');
      if (loginScreen) {
        loginScreen.classList.remove('is-hidden');
        loginScreen.innerHTML = authStatus === 'checking' ? renderAuthLoading() : (currentUser?.mustChangePassword ? renderPasswordChange() : renderLogin());
        fillStaticIcons(loginScreen);
      }
      return;
    }
    loginScreen?.classList.add('is-hidden');
    appShell?.classList.remove('is-hidden');
    if (currentPage === 'users' && !isAdmin()) currentPage = 'dashboard';
    const pageTitles = { dashboard: 'Overview', projects: 'Projects', timeline: 'Timeline', checklist: 'Checklist', inventory: 'Inventory', reports: 'Reports', invites: 'Invite people', users: 'User access' };
    const title = pageTitles[currentPage] || 'Overview';
    const crumb = $('#breadcrumb-current');
    if (crumb) crumb.textContent = title;
    $$('.nav-link').forEach(link => link.classList.toggle('is-active', link.dataset.page === currentPage));
    const adminNav = $('#admin-nav');
    if (adminNav) adminNav.classList.toggle('is-hidden', !isAdmin());
    const topDate = $('#topbar-date');
    if (topDate) topDate.textContent = formatDate(new Date(), { weekday: 'short', month: 'short', day: 'numeric' });
    const roleLabel = isAdmin() ? 'ADMIN' : 'USER';
    const roleChip = $('#topbar-role');
    if (roleChip) { roleChip.textContent = roleLabel; roleChip.classList.toggle('is-admin', isAdmin()); }
    const initials = String(currentUser.name || currentUser.email || 'AT').split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('') || 'AT';
    const topAvatar = $('#topbar-avatar');
    if (topAvatar) { topAvatar.textContent = initials; topAvatar.title = currentUser.email; }
    const sideAvatar = $('#sidebar-avatar');
    if (sideAvatar) sideAvatar.textContent = initials;
    const sideName = $('#sidebar-user-name');
    if (sideName) sideName.textContent = currentUser.name || currentUser.email;
    const sideRole = $('#sidebar-user-role');
    if (sideRole) sideRole.textContent = `${roleLabel} · ${currentUser.email}`;
    const activeTasks = db.tasks.filter(task => task.status !== 'done').length;
    $('#nav-project-count').textContent = String(db.projects.filter(project => project.status !== 'complete').length);
    const projectAlertBadge = $('#nav-project-alert');
    if (projectAlertBadge) {
      const staleCount = staleProjects().length;
      projectAlertBadge.hidden = staleCount === 0;
      projectAlertBadge.title = staleCount ? `${staleCount} project status alert${staleCount === 1 ? '' : 's'}` : '';
      projectAlertBadge.setAttribute('aria-label', staleCount ? `${staleCount} stale project statuses` : 'No stale project statuses');
    }
    $('#nav-task-count').textContent = String(activeTasks);
    $('#nav-asset-count').textContent = String(db.assets.length);

    const page = $('#page-content');
    if (!page) return;
    const views = {
      dashboard: renderDashboard,
      projects: renderProjects,
      timeline: renderTimeline,
      checklist: renderChecklist,
      inventory: renderInventory,
      reports: renderReports,
      invites: renderInvitations,
      users: renderUsers
    };
    page.innerHTML = (views[currentPage] || renderDashboard)();
    fillStaticIcons(page);
  }

  function renderAuthLoading() {
    return `<div class="login-visual"><div class="login-brand"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M16 3.5 27 8v7.2c0 7.1-4.4 11.6-11 14.1C10.4 26.8 5 22.3 5 15.2V8l11-4.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m11.5 16.2 3 3 6-6.3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="login-brand-copy"><strong>ActionTracker</strong><small>SECURITY PROJECT OFFICE</small></span></div><div class="login-visual-copy"><span class="login-overline">Secure workspace</span><h1>Work with clear scope and controlled access.</h1><p>Project records are loaded only after the server verifies your account and role.</p></div><div class="login-footer"><span>ActionTracker</span><span>Verifying session…</span></div></div><div class="login-panel"><section class="login-card"><p class="login-card-eyebrow">SECURE SESSION</p><h2>Checking access</h2><p class="muted">Confirming your sign-in with the workspace server…</p></section></div>`;
  }

  function renderLogin() {
    return `<div class="login-visual"><div class="login-brand"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M16 3.5 27 8v7.2c0 7.1-4.4 11.6-11 14.1C10.4 26.8 5 22.3 5 15.2V8l11-4.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m11.5 16.2 3 3 6-6.3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="login-brand-copy"><strong>ActionTracker</strong><small>SECURITY PROJECT OFFICE</small></span></div><div class="login-visual-copy"><span class="login-overline">Plan. Assess. Deliver.</span><h1>Bring every security engagement into focus.</h1><p>A controlled workspace for project plans, assessment activity, and the follow-through that turns findings into progress.</p><div class="login-feature-list"><div class="login-feature"><span class="login-feature-icon">${icon('timeline', 13)}</span>See schedules and task windows on the project Gantt</div><div class="login-feature"><span class="login-feature-icon">${icon('alert', 13)}</span>Catch engagements that have stopped moving</div><div class="login-feature"><span class="login-feature-icon">${icon('report', 13)}</span>Summarize activity by project and task</div></div></div><div class="login-footer"><span>ActionTracker workspace</span><span>Server-verified sign-in</span></div></div>
      <div class="login-panel"><section class="login-card"><header class="login-card-heading"><p class="login-card-eyebrow">SECURE ACCESS</p><h2>Sign in to your workspace</h2><p>Your role and access are assigned by the workspace administrator.</p></header>
        <form class="login-form" id="login-form" autocomplete="on"><div class="login-field"><label for="login-email">Work email</label><input id="login-email" name="email" type="email" autocomplete="username" placeholder="name@company.com" maxlength="254" required></div><div class="login-field"><label for="login-password">Password</label><input id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div><div class="login-error ${authMessage ? 'is-visible' : ''}" id="login-error" role="alert">${escapeHTML(authMessage)}</div><button class="button button-primary login-submit" type="submit">Sign in ${icon('arrow', 15)}</button></form>
        <p class="login-help">Need access? Contact your ActionTracker administrator. Account roles cannot be selected or changed from this sign-in page.</p>
        <div class="login-disclaimer">${icon('lock', 13)}<span>Session cookies are HTTP-only and server-verified. Workspace data is not loaded before authentication.</span></div>
      </section></div>`;
  }

  function renderPasswordChange() {
    return `<div class="login-visual"><div class="login-brand"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M16 3.5 27 8v7.2c0 7.1-4.4 11.6-11 14.1C10.4 26.8 5 22.3 5 15.2V8l11-4.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m11.5 16.2 3 3 6-6.3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="login-brand-copy"><strong>ActionTracker</strong><small>SECURITY PROJECT OFFICE</small></span></div><div class="login-visual-copy"><span class="login-overline">Account security</span><h1>Set a private password before continuing.</h1><p>Temporary passwords must be replaced before workspace records become available.</p></div><div class="login-footer"><span>${escapeHTML(currentUser.email)}</span><span>Required step</span></div></div><div class="login-panel"><section class="login-card"><header class="login-card-heading"><p class="login-card-eyebrow">PASSWORD UPDATE REQUIRED</p><h2>Choose a new password</h2><p>Your administrator issued a temporary password for this account.</p></header>
        <form class="login-form" id="password-change-form"><div class="login-field"><label for="current-password">Temporary / current password</label><input id="current-password" name="currentPassword" type="password" autocomplete="current-password" required></div><div class="login-field"><label for="new-password">New password</label><input id="new-password" name="newPassword" type="password" minlength="14" autocomplete="new-password" required><small class="password-rule">Use at least 14 characters and at least three of: lowercase, uppercase, number, symbol.</small></div><div class="login-field"><label for="confirm-password">Confirm new password</label><input id="confirm-password" name="confirmPassword" type="password" minlength="14" autocomplete="new-password" required></div><div class="login-error ${authMessage ? 'is-visible' : ''}" id="login-error" role="alert">${escapeHTML(authMessage)}</div><button class="button button-primary login-submit" type="submit">Update password ${icon('arrow', 15)}</button></form>
        <div class="login-disclaimer">${icon('lock', 13)}<span>Passwords are salted and hashed on the server. They are never stored in browser storage.</span></div>
      </section></div>`;
  }

  function renderInvitationLoading() {
    return `<div class="login-visual"><div class="login-brand"><span class="brand-mark">${icon('users', 18)}</span><span class="login-brand-copy"><strong>ActionTracker</strong><small>SECURITY PROJECT OFFICE</small></span></div><div class="login-visual-copy"><span class="login-overline">Workspace invitation</span><h1>A secure place to coordinate project work.</h1><p>Verifying the one-time invitation before showing account details.</p></div><div class="login-footer"><span>ActionTracker workspace</span><span>Secure invitation</span></div></div><div class="login-panel"><section class="login-card"><p class="login-card-eyebrow">VERIFY INVITATION</p><h2>Checking your link</h2><p class="muted">Confirming that this invitation is still valid…</p></section></div>`;
  }

  function renderInvitationAccept() {
    const expiry = invitationInfo.expiresAt ? formatDate(String(invitationInfo.expiresAt).slice(0, 10)) : 'soon';
    return `<div class="login-visual"><div class="login-brand"><span class="brand-mark">${icon('users', 18)}</span><span class="login-brand-copy"><strong>ActionTracker</strong><small>SECURITY PROJECT OFFICE</small></span></div><div class="login-visual-copy"><span class="login-overline">Shared workspace</span><h1>Join your team’s project tracking.</h1><p>Accept the invitation to work with projects, schedules, checklists, timelines, and reports.</p><div class="login-feature-list"><div class="login-feature"><span class="login-feature-icon">${icon('lock', 13)}</span>This link can be used once and expires ${escapeHTML(expiry)}</div><div class="login-feature"><span class="login-feature-icon">${icon('users', 13)}</span>You’ll join as a normal user, not an administrator</div></div></div><div class="login-footer"><span>ActionTracker workspace</span><span>Normal-user access</span></div></div>
      <div class="login-panel"><section class="login-card"><header class="login-card-heading"><p class="login-card-eyebrow">ACCEPT INVITATION</p><h2>Create your account</h2><p>Choose a password to access the shared workspace.</p></header>
        <div class="invite-email-card"><span class="muted">Invitation for</span><strong>${escapeHTML(invitationInfo.email)}</strong></div>
        <form class="login-form" id="invite-accept-form"><div class="login-field"><label for="invite-name">Your name</label><input id="invite-name" name="name" type="text" maxlength="100" autocomplete="name" required></div><div class="login-field"><label for="invite-password">Choose a password</label><input id="invite-password" name="password" type="password" minlength="14" maxlength="256" autocomplete="new-password" required><small class="password-rule">Use at least 14 characters and at least three of: lowercase, uppercase, number, symbol.</small></div><div class="login-field"><label for="invite-password-confirm">Confirm password</label><input id="invite-password-confirm" name="confirmPassword" type="password" minlength="14" maxlength="256" autocomplete="new-password" required></div><div class="login-error" id="invite-accept-error" role="alert"></div><button class="button button-primary login-submit" type="submit">Join workspace ${icon('arrow', 15)}</button></form>
        <div class="login-disclaimer">${icon('lock', 13)}<span>Your account is a normal-user account. Anyone with this one-time link can accept it, so share it only with the intended person.</span></div>
      </section></div>`;
  }

  function renderInvitationUnavailable() {
    return `<div class="login-visual"><div class="login-brand"><span class="brand-mark">${icon('users', 18)}</span><span class="login-brand-copy"><strong>ActionTracker</strong><small>SECURITY PROJECT OFFICE</small></span></div><div class="login-visual-copy"><span class="login-overline">Workspace invitation</span><h1>Invitation access is unavailable.</h1><p>The link may have expired, already been accepted, or been revoked by the inviter.</p></div><div class="login-footer"><span>ActionTracker workspace</span><span>Secure invitation</span></div></div><div class="login-panel"><section class="login-card"><p class="login-card-eyebrow">INVITATION NOT AVAILABLE</p><h2>Check with the person who invited you</h2><p class="muted">${escapeHTML(invitationError || 'Ask them to create a new link, or return to sign in if you already accepted this invite.')}</p><button class="button button-primary login-submit" type="button" data-action="cancel-invite">Return to sign in ${icon('arrow', 15)}</button></section></div>`;
  }

  function renderStatusAlerts() {
    const threshold = staleAfterDays();
    const stale = staleProjects();
    const rows = stale.map(project => `<div class="status-alert-row"><div class="status-alert-row-main"><i class="status-alert-dot"></i><strong>${escapeHTML(project.name)}</strong><small>${escapeHTML(statusName(project.status))} · unchanged for ${projectStatusAge(project)} days</small></div><span class="status-alert-age">${projectStatusAge(project) - threshold}d over</span><button class="status-alert-manage" data-action="${isAdmin() ? 'edit-project' : 'open-project'}" data-id="${escapeHTML(project.id)}">${isAdmin() ? 'Review' : 'View'} ${icon('chevron', 11)}</button></div>`).join('');
    return `<section class="status-alerts ${stale.length ? '' : 'is-clear'}"><div class="status-alerts-head"><div class="status-alert-title"><span class="status-alert-icon">${icon(stale.length ? 'alert' : 'checkCircle', 15)}</span><div><strong>${stale.length ? `${stale.length} project${stale.length === 1 ? '' : 's'} need a status check` : 'Project statuses are up to date'}</strong><small>${stale.length ? `No status change for more than ${threshold} days. Review the blocker or update the status.` : `No open project has exceeded the ${threshold}-day status-age threshold.`}</small></div></div><label class="status-alert-setting" for="status-alert-threshold">Alert after <select id="status-alert-threshold" ${isAdmin() ? '' : 'disabled'}>${[3, 7, 14, 30].map(days => `<option value="${days}" ${threshold === days ? 'selected' : ''}>${days} days</option>`).join('')}</select></label></div>${stale.length ? `<div class="status-alert-list">${rows}</div>` : ''}</section>`;
  }

  function renderDashboard() {
    const activeProjects = db.projects.filter(project => project.status === 'active');
    const openTasks = db.tasks.filter(task => task.status !== 'done');
    const thisWeekStart = startOfWeek();
    const thisWeekHours = db.activities.filter(item => item.date >= thisWeekStart && item.date <= localISO()).reduce((sum, item) => sum + (Number(item.hours) || 0), 0);
    const projectCards = db.projects.filter(project => project.status !== 'complete').slice(0, 3);
    const focus = openTasks.slice().sort((a, b) => {
      const order = { blocked: 0, 'in-progress': 1, todo: 2 };
      return (order[a.status] ?? 3) - (order[b.status] ?? 3) || (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
    }).slice(0, 4);
    const recent = db.activities.slice().sort((a, b) => `${b.date} ${b.time || ''}`.localeCompare(`${a.date} ${a.time || ''}`)).slice(0, 4);
    const hourSeries = [];
    for (let i = 6; i >= 0; i -= 1) {
      const day = dateOffset(-i);
      const total = db.activities.filter(item => item.date === day).reduce((sum, item) => sum + (Number(item.hours) || 0), 0);
      hourSeries.push({ date: day, total });
    }
    const maxHours = Math.max(2, ...hourSeries.map(day => day.total));
    const greeting = new Date().getHours() < 12 ? 'Good morning.' : (new Date().getHours() < 18 ? 'Good afternoon.' : 'Good evening.');
    const projectContent = projectCards.length ? projectCards.map(project => {
      const tasks = projectTasks(project.id);
      const done = tasks.filter(task => task.status === 'done').length;
      const progress = taskProgress(project.id);
      return `<article class="project-mini">
        <div class="project-mini-top"><div class="project-title-wrap">${projectSwatch(project)}<div><h3>${escapeHTML(project.name)}</h3><p class="project-client">${escapeHTML(project.client || 'No client or team')}</p></div></div>${statusPill(project.status)}</div>
        <div class="project-mini-meta"><span>${done} of ${tasks.length} checklist items complete</span><strong>${progress}%</strong></div>
        <div class="progress-track" aria-label="${progress}% complete"><div class="progress-fill" style="width:${progress}%"></div></div>
        <div class="project-mini-bottom"><span class="project-task-count">${tasks.filter(task => task.status !== 'done').length} open · ${formatHours(hoursForProject(project.id, thisWeekStart, localISO()))}h this week</span><button class="text-link" data-action="filter-project" data-id="${escapeHTML(project.id)}">Open checklist ${icon('chevron', 12)}</button></div>
      </article>`;
      }).join('') : `<div class="empty-state"><div><span class="empty-state-icon">${icon('layers')}</span><h3>Start with a project</h3><p>${isAdmin() ? 'Create your first security engagement to organize tasks and activity.' : 'Ask an administrator to create a project for your team.'}</p>${isAdmin() ? `<button class="button button-primary button-small" data-action="add-project">${icon('plus', 13)} New project</button>` : ''}</div></div>`;
    const focusContent = focus.length ? focus.map(task => {
      const project = projectById(task.projectId);
      const isChecked = task.status === 'done';
      return `<div class="focus-item">
        <button class="task-check ${isChecked ? 'is-checked' : ''}" data-action="toggle-task" data-id="${escapeHTML(task.id)}" aria-label="Mark ${escapeHTML(task.title)} ${isChecked ? 'incomplete' : 'complete'}">${isChecked ? icon('check', 12) : ''}</button>
        <div class="focus-item-copy"><strong>${escapeHTML(task.title)}</strong><small>${project ? escapeHTML(project.name) : 'Unassigned project'} · ${escapeHTML(statusName(task.status))}</small></div>
        <div class="focus-item-meta">${priorityMarkup(task.priority)}<span class="due-label ${dueClass(task.dueDate)}">${task.dueDate ? escapeHTML(dueText(task.dueDate)) : 'No due date'}</span></div>
      </div>`;
    }).join('') : `<div class="empty-state"><div><span class="empty-state-icon">${icon('checkCircle')}</span><h3>All caught up</h3><p>No open checklist items. Add a task when the next action is clear.</p></div></div>`;
    const recentContent = recent.length ? recent.map(activity => renderCompactActivity(activity)).join('') : `<div class="empty-state"><div><span class="empty-state-icon">${icon('clock')}</span><h3>No activity yet</h3><p>Log your first work session to start building a useful timeline.</p></div></div>`;
    const bars = hourSeries.map(day => {
      const height = day.total ? Math.max(10, Math.round(day.total / maxHours * 100)) : 3;
      const dayDate = parseISO(day.date);
      const dayName = new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(dayDate).slice(0, 2);
      return `<div class="chart-column ${day.date === localISO() ? 'is-today' : ''}" title="${escapeHTML(formatDate(day.date))}: ${formatHours(day.total)} hours"><div class="chart-bar-wrap"><div class="chart-bar" style="height:${height}%"></div></div><span class="chart-day">${escapeHTML(dayName)}</span></div>`;
    }).join('');

    return `<section class="welcome-band">
      <div class="welcome-copy"><div class="welcome-kicker">${icon('sparkle', 13)} SECURITY WORKSPACE · ${escapeHTML(formatDate(new Date(), { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase())}</div>
        <h1>${greeting} Your security work, in focus.</h1><p>Keep assessments, hardening actions, and team follow-through moving forward.</p>
        <div class="workspace-note">${icon('lock', 13)} Your project data is server-managed and saved only after access checks.</div>
      </div>
      <div class="welcome-actions"><button class="button button-secondary" data-action="generate-weekly-report">${icon('report')} Weekly report</button>${db.projects.length ? `<button class="button button-primary" data-action="add-task">${icon('plus')} Add task</button>` : (isAdmin() ? `<button class="button button-primary" data-action="add-project">${icon('plus')} New project</button>` : '')}</div>
    </section>${renderStatusAlerts()}

    <section class="stat-grid" aria-label="Workspace summary">
      <article class="card stat-card"><div><p class="stat-label">Active projects</p><div class="stat-value">${activeProjects.length}</div><div class="stat-foot"><span class="up">${db.projects.length} total</span> across your workspace</div></div><span class="stat-icon">${icon('layers')}</span></article>
      <article class="card stat-card"><div><p class="stat-label">Open checklist items</p><div class="stat-value">${openTasks.length}</div><div class="stat-foot">${db.tasks.filter(task => task.status === 'blocked').length ? `<span class="up">${db.tasks.filter(task => task.status === 'blocked').length} blocked</span> need a follow-up` : 'No blocked items'}</div></div><span class="stat-icon blue">${icon('check')}</span></article>
      <article class="card stat-card"><div><p class="stat-label">Hours tracked this week</p><div class="stat-value">${formatHours(thisWeekHours)}<span class="stat-unit">hrs</span></div><div class="stat-foot">${db.activities.filter(item => item.date >= thisWeekStart && item.date <= localISO()).length} work log${db.activities.filter(item => item.date >= thisWeekStart && item.date <= localISO()).length === 1 ? '' : 's'} to date</div></div><span class="stat-icon amber">${icon('clock')}</span></article>
      <article class="card stat-card"><div><p class="stat-label">Assets in inventory</p><div class="stat-value">${db.assets.length}</div><div class="stat-foot">Scope and ownership at a glance</div></div><span class="stat-icon purple">${icon('box')}</span></article>
    </section>

    <div class="dashboard-grid">
      <div class="dashboard-column">
        <section class="card panel"><div class="panel-heading"><div><h2>Project pulse</h2><p>Progress across your current engagements</p></div><button class="text-link" data-page="projects">All projects ${icon('chevron', 12)}</button></div><div class="project-stack">${projectContent}</div></section>
        <section class="card panel"><div class="panel-heading"><div><h2>Today’s focus</h2><p>Your next actions, prioritized</p></div><button class="text-link" data-page="checklist">Full checklist ${icon('chevron', 12)}</button></div><div class="focus-list">${focusContent}</div></section>
      </div>
      <div class="dashboard-column">
        <section class="card panel chart-panel"><div class="panel-heading"><div><h2>Time logged</h2><p>Daily activity · last 7 days</p></div></div><div class="chart-total">${formatHours(thisWeekHours)} <span>hours this week</span></div><div class="week-chart" aria-label="Hours logged over the last seven days">${bars}</div><div class="chart-caption"><span>7 days ago</span><span><i class="chart-legend"></i> Hours logged</span><span>Today</span></div></section>
        <section class="card panel"><div class="panel-heading"><div><h2>Recent activity</h2><p>Latest work notes across projects</p></div><button class="text-link" data-page="timeline">View timeline ${icon('chevron', 12)}</button></div><div class="activity-compact">${recentContent}</div><button class="button button-secondary button-small" style="width:100%;margin-top:3px" data-action="add-activity">${icon('plus', 13)} Log a work session</button></section>
      </div>
    </div>`;
  }

  function renderCompactActivity(activity) {
    const project = projectById(activity.projectId);
    const task = taskById(activity.taskId);
    return `<article class="activity-row"><span class="activity-mark">${icon(activity.category === 'Hardening' ? 'server' : 'activity', 14)}</span><div class="activity-copy"><strong>${escapeHTML(activity.summary)}</strong><p>${escapeHTML(project?.name || 'Unassigned project')}${task ? ` · ${escapeHTML(task.title)}` : ''}</p><div class="activity-meta"><span>${escapeHTML(shortDate(activity.date))}${activity.time ? ` · ${escapeHTML(formatTime(activity.time))}` : ''}</span><span>·</span><span>${formatHours(activity.hours)}h</span></div></div></article>`;
  }

  function renderProjects() {
    const projects = visibleProjects();
    const filters = [['all', 'All'], ['active', 'Active'], ['planning', 'Planning'], ['on-hold', 'On hold'], ['complete', 'Complete']];
    const cards = projects.map(project => {
      const tasks = projectTasks(project.id);
      const done = tasks.filter(task => task.status === 'done').length;
      const open = tasks.length - done;
      const progress = taskProgress(project.id);
      const hours = hoursForProject(project.id);
      const management = isAdmin() ? `<button class="button button-secondary button-small" data-action="edit-project" data-id="${escapeHTML(project.id)}">${icon('edit', 12)} Manage</button>` : '';
      return `<article class="card project-card">
        <div class="project-card-header"><div class="project-card-title">${projectSwatch(project)}<div><h2>${escapeHTML(project.name)}</h2><p class="project-client">${escapeHTML(project.client || 'No client or team')}</p></div></div>${statusPill(project.status)}</div>
        <p class="project-description">${escapeHTML(project.description || 'No project notes yet. Add a short scope or objective to keep the team aligned.')}</p>
        <div class="project-mini-meta"><span>Overall progress</span><strong>${progress}%</strong></div><div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
        <div class="project-card-stats"><div class="project-card-stat"><strong>${tasks.length}</strong><span>Checklist items</span></div><div class="project-card-stat"><strong>${open}</strong><span>Open</span></div><div class="project-card-stat"><strong>${formatHours(hours)}h</strong><span>Time logged</span></div><div class="project-card-stat"><strong>${project.dueDate ? escapeHTML(shortDate(project.dueDate)) : '—'}</strong><span>Target date</span></div></div>
        <div class="project-card-footer"><span class="project-type">${icon(typeIcon(project.kind), 13)}${escapeHTML(project.kind || 'Project')} · ${projectStatusAge(project)}d in status</span><div class="project-actions">${management}<button class="button button-primary button-small" data-action="filter-project" data-id="${escapeHTML(project.id)}">Checklist ${icon('arrow', 12)}</button></div></div>
      </article>`;
    }).join('');
    const headingAction = isAdmin()
      ? `<button class="button button-primary" data-action="add-project">${icon('plus')} New project</button>`
      : (db.projects.length ? `<button class="button button-primary" data-action="add-task">${icon('plus')} Add task</button>` : '<span class="role-chip">AWAITING PROJECT SETUP</span>');
    const toolbar = `<div class="toolbar"><div class="toolbar-left"><div class="filter-tabs" role="tablist" aria-label="Filter projects">${filters.map(([key, label]) => `<button class="filter-tab ${projectStatusFilter === key ? 'is-active' : ''}" data-action="project-status-filter" data-filter="${key}" role="tab" aria-selected="${projectStatusFilter === key}">${label}${key === 'all' ? ` <span>${db.projects.length}</span>` : ''}</button>`).join('')}</div></div><div class="toolbar-right"><div class="project-view-tools"><span class="muted" style="font-size:9px">${projects.length} project${projects.length === 1 ? '' : 's'}</span><div class="project-view-toggle" role="tablist" aria-label="Project view"><button class="filter-tab ${projectView === 'board' ? 'is-active' : ''}" data-action="project-view" data-view="board" role="tab" aria-selected="${projectView === 'board'}">${icon('layers', 12)} Board</button><button class="filter-tab ${projectView === 'gantt' ? 'is-active' : ''}" data-action="project-view" data-view="gantt" role="tab" aria-selected="${projectView === 'gantt'}">${icon('timeline', 12)} Gantt</button></div></div></div></div>`;
    let content;
    if (projectView === 'gantt') content = renderGantt(projects);
    else content = cards ? `<div class="project-grid">${cards}</div>` : `<section class="card empty-state"><div><span class="empty-state-icon">${icon('layers')}</span><h3>${db.projects.length ? 'No projects in this view' : 'No projects yet'}</h3><p>${db.projects.length ? 'Try another status filter, or create a new project.' : 'Create a project to organize work, checklists, and reporting.'}</p>${isAdmin() ? `<button class="button button-primary button-small" data-action="add-project">${icon('plus', 13)} New project</button>` : ''}</div></section>`;
    return `<div class="page-heading"><div class="page-heading-copy"><p class="eyebrow">PROJECT OFFICE</p><h1>Projects</h1><p>Plan schedules, coordinate owners, and keep delivery moving across engagements.</p></div><div class="heading-actions">${headingAction}</div></div>
      ${renderStatusAlerts()}
      ${toolbar}
      ${content}`;
  }

  function ganttPosition(start, end) {
    if (!start || !end) return null;
    const first = dayDelta(start, ganttAnchor);
    const last = dayDelta(end, ganttAnchor);
    const clippedFirst = Math.max(0, first);
    const clippedLast = Math.min(GANTT_DAYS - 1, last);
    if (clippedLast < clippedFirst) return null;
    const dayWidth = 34;
    return { left: clippedFirst * dayWidth + 2, width: Math.max(6, (clippedLast - clippedFirst + 1) * dayWidth - 5), clipped: first < 0 || last >= GANTT_DAYS };
  }

  function ganttNowLine() {
    const todayIndex = dayDelta(localISO(), ganttAnchor);
    return todayIndex >= 0 && todayIndex < GANTT_DAYS ? `<span class="gantt-today-line" style="left:${todayIndex * 34}px"></span>` : '';
  }

  function ganttBar(type, record, project, start, end) {
    const position = ganttPosition(start, end);
    if (!position) return start && end ? `<span class="gantt-unscheduled">Outside window</span>` : `<span class="gantt-unscheduled">Set dates to schedule</span>`;
    const status = record.status || 'todo';
    const action = type === 'project' ? (isAdmin() ? 'edit-project' : 'open-project') : 'edit-task';
    const label = type === 'project' ? record.name : record.title;
    const actionLabel = type === 'project' ? (isAdmin() ? 'Edit project' : 'View project') : 'Edit task dates';
    return `<button class="gantt-bar ${type} is-${escapeHTML(status)}" style="left:${position.left}px;width:${position.width}px;${type === 'project' ? `--project-color:${colorFor(project)};` : ''}" data-action="${action}" data-id="${escapeHTML(record.id)}" title="${escapeHTML(`${label} · ${formatDate(start)} – ${formatDate(end)} · ${actionLabel}`)}">${escapeHTML(label)}</button>`;
  }

  function renderGantt(projects) {
    const dates = Array.from({ length: GANTT_DAYS }, (_, index) => shiftDate(ganttAnchor, index));
    const months = [];
    dates.forEach(date => {
      const key = date.slice(0, 7);
      const last = months[months.length - 1];
      if (last && last.key === key) last.count += 1;
      else months.push({ key, date, count: 1 });
    });
    const monthHTML = months.map(month => `<div class="gantt-month" style="width:${month.count * 34}px">${escapeHTML(formatDate(month.date, { month: 'short', year: 'numeric' }))}</div>`).join('');
    const dayHTML = dates.map(date => {
      const parsed = parseISO(date);
      const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(parsed).slice(0, 1);
      const classes = [parsed.getDay() === 0 || parsed.getDay() === 6 ? 'is-weekend' : '', date === localISO() ? 'is-today' : ''].filter(Boolean).join(' ');
      return `<div class="gantt-day-head ${classes}" title="${escapeHTML(formatDate(date))}"><span>${escapeHTML(weekday)}</span><strong>${parsed.getDate()}</strong></div>`;
    }).join('');
    const rows = projects.map(project => {
      const projectStart = project.startDate || localISO();
      const projectEnd = project.dueDate || shiftDate(projectStart, 13);
      const projectAction = isAdmin() ? 'edit-project' : 'open-project';
      const projectRow = `<div class="gantt-row is-project"><div class="gantt-row-label"><i class="gantt-project-swatch" style="--project-color:${colorFor(project)}"></i><span class="gantt-label-text"><strong><button class="text-link" style="color:#42556a;font-size:9px;font-weight:650;text-align:left" data-action="${projectAction}" data-id="${escapeHTML(project.id)}">${escapeHTML(project.name)}</button></strong><small>${escapeHTML(project.kind || 'Project')} · ${project.dueDate ? `target ${escapeHTML(shortDate(project.dueDate))}` : 'no target date'}</small></span><span class="gantt-status-mini">${statusPill(project.status)}</span></div><div class="gantt-track">${ganttNowLine()}${ganttBar('project', project, project, projectStart, projectEnd)}</div></div>`;
      const taskRows = projectTasks(project.id).map(task => {
        const taskStart = task.startDate || (task.dueDate ? shiftDate(task.dueDate, -2) : '');
        const taskEnd = task.dueDate || (taskStart ? shiftDate(taskStart, 3) : '');
        return `<div class="gantt-row is-task"><div class="gantt-row-label"><span class="gantt-label-text"><strong><button class="text-link" style="color:#6d7b8b;font-size:8px;font-weight:550;text-align:left" data-action="edit-task" data-id="${escapeHTML(task.id)}">${escapeHTML(task.title)}</button></strong><small>${escapeHTML(statusName(task.status))}${task.dueDate ? ` · due ${escapeHTML(shortDate(task.dueDate))}` : ' · unscheduled'}</small></span></div><div class="gantt-track">${ganttNowLine()}${taskStart && taskEnd ? ganttBar('task', task, project, taskStart, taskEnd) : `<span class="gantt-unscheduled">Set dates to schedule</span>`}</div></div>`;
      }).join('');
      return projectRow + taskRows;
    }).join('');
    const rangeEnd = shiftDate(ganttAnchor, GANTT_DAYS - 1);
    return `<section class="card gantt-card"><div class="gantt-toolbar"><div><span class="eyebrow" style="margin-bottom:4px">PROJECT SCHEDULE</span><div class="gantt-range-label">${escapeHTML(formatDate(ganttAnchor))} — ${escapeHTML(formatDate(rangeEnd))}</div></div><div class="gantt-toolbar-actions"><button class="icon-button" data-action="gantt-shift" data-days="-28" aria-label="Previous four weeks" title="Previous four weeks">${icon('chevron', 14).replace('<svg', '<svg style="transform:rotate(180deg)"')}</button><button class="button button-secondary button-small" data-action="gantt-today">Today</button><button class="icon-button" data-action="gantt-shift" data-days="28" aria-label="Next four weeks" title="Next four weeks">${icon('chevron', 14)}</button></div></div><div class="gantt-scroll"><div class="gantt-canvas" style="--gantt-day-width:34px;--gantt-label-width:235px"><div class="gantt-header-row"><div class="gantt-label-head">Project / task</div><div class="gantt-date-stack"><div class="gantt-months">${monthHTML}</div><div class="gantt-days">${dayHTML}</div></div></div>${rows || `<div class="gantt-empty">No projects match this status filter.</div>`}</div></div><div class="gantt-legend"><span class="gantt-legend-item"><i class="gantt-legend-dot is-active"></i>Project</span><span class="gantt-legend-item"><i class="gantt-legend-dot is-progress"></i>In progress</span><span class="gantt-legend-item"><i class="gantt-legend-dot is-blocked"></i>On hold / blocked</span><span class="gantt-legend-item"><i class="gantt-legend-dot is-done"></i>Complete</span><span class="gantt-legend-item">${icon('calendar', 11)} Today marker</span></div></section>`;
  }

  function renderTimeline() {
    const projects = db.projects;
    const entries = [];
    db.activities.forEach(activity => {
      if (activity.date < timelineFrom || activity.date > timelineTo) return;
      if (timelineProject !== 'all' && activity.projectId !== timelineProject) return;
      entries.push({ kind: 'activity', id: activity.id, date: activity.date, time: activity.time || '09:00', activity });
    });
    db.tasks.filter(task => task.status === 'done' && task.completedAt).forEach(task => {
      if (task.completedAt < timelineFrom || task.completedAt > timelineTo) return;
      if (timelineProject !== 'all' && task.projectId !== timelineProject) return;
      entries.push({ kind: 'task', id: task.id, date: task.completedAt, time: '17:00', task });
    });
    entries.sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
    const groups = new Map();
    entries.forEach(entry => {
      if (!groups.has(entry.date)) groups.set(entry.date, []);
      groups.get(entry.date).push(entry);
    });
    const days = Array.from(groups.entries()).map(([date, items]) => `<section class="timeline-day"><h2 class="timeline-day-title">${escapeHTML(formatLongDay(date))}</h2>${items.map(entry => {
      if (entry.kind === 'task') {
        const project = projectById(entry.task.projectId);
        return `<article class="timeline-entry"><time class="timeline-time">${escapeHTML(formatTime(entry.time))}</time><span class="timeline-node is-done">${icon('check', 13)}</span><div class="timeline-entry-content"><h3>Completed: ${escapeHTML(entry.task.title)}</h3><p>${escapeHTML(project?.name || 'Unassigned project')}</p><div class="timeline-entry-meta"><span>Checklist</span><span>·</span><span>Marked complete</span></div></div><div class="timeline-entry-action"><button class="icon-button" title="Open task" aria-label="Open task" data-action="edit-task" data-id="${escapeHTML(entry.task.id)}">${icon('edit', 14)}</button></div></article>`;
      }
      const activity = entry.activity;
      const project = projectById(activity.projectId);
      const task = taskById(activity.taskId);
      return `<article class="timeline-entry"><time class="timeline-time">${escapeHTML(formatTime(activity.time))}</time><span class="timeline-node">${icon(activity.category === 'Hardening' ? 'server' : 'activity', 13)}</span><div class="timeline-entry-content"><h3>${escapeHTML(activity.summary)}</h3><p>${escapeHTML(project?.name || 'Unassigned project')}${task ? ` · ${escapeHTML(task.title)}` : (activity.taskTitle ? ` · ${escapeHTML(activity.taskTitle)}` : '')}</p><div class="timeline-entry-meta"><span>${escapeHTML(activity.category || 'Work log')}</span><span>·</span><span>${formatHours(activity.hours)} hours</span></div></div><div class="timeline-entry-action">${isAdmin() || activity.createdBy === currentUser.id ? `<button class="icon-button" title="Edit work log" aria-label="Edit work log" data-action="edit-activity" data-id="${escapeHTML(activity.id)}">${icon('edit', 14)}</button>` : ''}${isAdmin() ? `<button class="icon-button" title="Delete work log" aria-label="Delete work log" data-action="ask-delete" data-record-type="activity" data-id="${escapeHTML(activity.id)}">${icon('trash', 14)}</button>` : ''}</div></article>`;
    }).join('')}</section>`).join('');
    const noResults = `<div class="empty-state"><div><span class="empty-state-icon">${icon('clock')}</span><h3>No timeline entries for this period</h3><p>Adjust the dates or log an activity to build a project history.</p><button class="button button-primary button-small" data-action="add-activity">${icon('plus', 13)} Log activity</button></div></div>`;
    return `<div class="page-heading"><div class="page-heading-copy"><p class="eyebrow">WORK HISTORY</p><h1>Timeline</h1><p>A date-stamped record of work sessions and completed checklist items.</p></div><div class="heading-actions"><button class="button button-primary" data-action="add-activity">${icon('plus')} Log activity</button></div></div>
      <div class="toolbar"><div class="toolbar-left date-range-inline"><input class="input-control" id="timeline-from" type="date" aria-label="Timeline start date" value="${escapeHTML(timelineFrom)}"><span>to</span><input class="input-control" id="timeline-to" type="date" aria-label="Timeline end date" value="${escapeHTML(timelineTo)}"></div><div class="toolbar-right"><select class="select-control" id="timeline-project" aria-label="Filter timeline by project"><option value="all">All projects</option>${projects.map(project => `<option value="${escapeHTML(project.id)}" ${timelineProject === project.id ? 'selected' : ''}>${escapeHTML(project.name)}</option>`).join('')}</select></div></div>
      <div class="timeline-layout"><section class="card timeline-list">${days || noResults}</section></div>`;
  }

  function renderChecklist() {
    const filterList = [
      ['all', 'All', db.tasks.length],
      ['todo', 'To do', db.tasks.filter(task => task.status === 'todo').length],
      ['in-progress', 'In progress', db.tasks.filter(task => task.status === 'in-progress').length],
      ['blocked', 'Blocked', db.tasks.filter(task => task.status === 'blocked').length],
      ['done', 'Complete', db.tasks.filter(task => task.status === 'done').length]
    ];
    let tasks = db.tasks.filter(task => checklistProjectFilter === 'all' || task.projectId === checklistProjectFilter);
    if (checklistStatusFilter !== 'all') tasks = tasks.filter(task => task.status === checklistStatusFilter);
    if (checklistSearch.trim()) {
      const query = checklistSearch.toLowerCase().trim();
      tasks = tasks.filter(task => `${task.title} ${task.description || ''} ${projectById(task.projectId)?.name || ''}`.toLowerCase().includes(query));
    }
    const grouped = new Map();
    tasks.forEach(task => {
      const key = task.projectId || 'none';
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(task);
    });
    const groupsHTML = Array.from(grouped.entries()).map(([projectId, items]) => {
      const project = projectById(projectId);
      const taskRows = items.slice().sort((a, b) => {
        const order = { blocked: 0, 'in-progress': 1, todo: 2, done: 3 };
        return (order[a.status] ?? 4) - (order[b.status] ?? 4) || (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
      }).map(task => `<div class="task-row">
        <div class="task-name"><button class="task-check ${task.status === 'done' ? 'is-checked' : ''}" data-action="toggle-task" data-id="${escapeHTML(task.id)}" aria-label="Mark ${escapeHTML(task.title)} ${task.status === 'done' ? 'incomplete' : 'complete'}">${task.status === 'done' ? icon('check', 12) : ''}</button><div class="task-name-text"><strong><button class="text-link" style="color:#37495d;font-size:10px;font-weight:620;text-align:left" data-action="edit-task" data-id="${escapeHTML(task.id)}">${escapeHTML(task.title)}</button></strong>${task.description ? `<small>${escapeHTML(task.description)}</small>` : ''}</div></div>
        <div class="task-status-cell">${statusPill(task.status)}</div><div>${priorityMarkup(task.priority)}</div><div class="task-due ${dueClass(task.dueDate)}">${task.dueDate ? escapeHTML(shortDate(task.dueDate)) : 'No date'}</div>
        <div class="task-row-actions"><button class="icon-button" title="Edit task" aria-label="Edit task" data-action="edit-task" data-id="${escapeHTML(task.id)}">${icon('edit', 14)}</button></div>
      </div>`).join('');
      return `<section class="task-board-group"><header class="task-group-head">${project ? projectSwatch(project) : ''}<span>${escapeHTML(project?.name || 'Unassigned')}</span><span class="group-count">${items.length} item${items.length === 1 ? '' : 's'}</span></header>${taskRows}</section>`;
    }).join('');
    const projectOptions = db.projects.map(project => `<option value="${escapeHTML(project.id)}" ${checklistProjectFilter === project.id ? 'selected' : ''}>${escapeHTML(project.name)}</option>`).join('');
    return `<div class="page-heading"><div class="page-heading-copy"><p class="eyebrow">NEXT ACTIONS</p><h1>Checklist</h1><p>Track owners, priority, and due dates across every engagement.</p></div><div class="heading-actions"><button class="button button-primary" data-action="add-task">${icon('plus')} Add task</button></div></div>
      <div class="toolbar"><div class="toolbar-left"><div class="filter-tabs" role="tablist" aria-label="Filter checklist">${filterList.map(([key, label, count]) => `<button class="filter-tab ${checklistStatusFilter === key ? 'is-active' : ''}" data-action="checklist-status-filter" data-filter="${key}" role="tab" aria-selected="${checklistStatusFilter === key}">${label}<span>${count}</span></button>`).join('')}</div></div><div class="toolbar-right"><label class="search-field">${icon('search', 14)}<input class="input-control" id="task-search" type="search" placeholder="Search tasks..." value="${escapeHTML(checklistSearch)}" aria-label="Search tasks"></label><select class="select-control" id="checklist-project" aria-label="Filter by project"><option value="all">All projects</option>${projectOptions}</select></div></div>
      <section class="card task-board"><div class="task-board-heading"><span>Task</span><span>Status</span><span>Priority</span><span>Due date</span><span></span></div>${groupsHTML || `<div class="empty-state"><div><span class="empty-state-icon">${icon(checklistStatusFilter === 'done' ? 'checkCircle' : 'list')}</span><h3>${checklistSearch ? 'No matching tasks' : 'No checklist items here'}</h3><p>${checklistSearch ? 'Try a different keyword, or clear the search.' : 'Add a task to turn the next action into a trackable item.'}</p><button class="button button-primary button-small" data-action="add-task">${icon('plus', 13)} Add task</button></div></div>`}</section>`;
  }

  function renderInventory() {
    const canEdit = isAdmin();
    let assets = db.assets.slice().sort((a, b) => a.name.localeCompare(b.name));
    if (inventoryProjectFilter !== 'all') assets = assets.filter(asset => asset.projectId === inventoryProjectFilter);
    if (inventorySearch.trim()) {
      const query = inventorySearch.toLowerCase().trim();
      assets = assets.filter(asset => `${asset.name} ${asset.type} ${asset.environment} ${asset.criticality} ${asset.owner} ${asset.notes || ''}`.toLowerCase().includes(query));
    }
    const rows = assets.map(asset => {
      const project = projectById(asset.projectId);
      const criticality = ['critical', 'high', 'medium', 'low'].includes((asset.criticality || '').toLowerCase()) ? asset.criticality.toLowerCase() : 'low';
      const environment = (asset.environment || 'Internal').toLowerCase().replace(/[^a-z0-9-]/g, '');
      return `<tr><td><div class="asset-name"><span class="asset-icon">${icon(assetIcon(asset.type), 14)}</span><div><strong>${escapeHTML(asset.name)}</strong><small>${escapeHTML(asset.type || 'Asset')}${project ? ` · ${escapeHTML(project.name)}` : ''}</small></div></div></td><td><span class="env-label env-${environment}"><i class="env-dot"></i>${escapeHTML(asset.environment || '—')}</span></td><td><span class="criticality criticality-${criticality}"><i class="criticality-mark"></i>${escapeHTML(asset.criticality || 'Low')}</span></td><td>${escapeHTML(asset.owner || 'Unassigned')}</td><td>${asset.lastReviewed ? escapeHTML(shortDate(asset.lastReviewed)) : 'Not reviewed'}</td><td><div class="inventory-actions">${canEdit ? `<button class="icon-button" title="Edit asset" aria-label="Edit asset" data-action="edit-asset" data-id="${escapeHTML(asset.id)}">${icon('edit', 14)}</button>` : '<span class="muted">View only</span>'}</div></td></tr>`;
    }).join('');
    return `<div class="page-heading"><div class="page-heading-copy"><p class="eyebrow">SCOPE &amp; OWNERSHIP</p><h1>Inventory</h1><p>Keep assessment assets, environments, criticality, and ownership together.</p></div><div class="heading-actions">${canEdit ? `<button class="button button-primary" data-action="add-asset">${icon('plus')} Add asset</button>` : '<span class="role-chip">READ ONLY</span>'}</div></div>
      <div class="toolbar"><div class="toolbar-left"><div class="inventory-summary"><strong>${assets.length}</strong> asset${assets.length === 1 ? '' : 's'}${db.assets.length !== assets.length ? ` <span>of ${db.assets.length}</span>` : ''}</div></div><div class="toolbar-right"><label class="search-field">${icon('search', 14)}<input class="input-control" id="asset-search" type="search" placeholder="Search inventory..." value="${escapeHTML(inventorySearch)}" aria-label="Search inventory"></label><select class="select-control" id="inventory-project" aria-label="Filter inventory by project"><option value="all">All projects</option>${db.projects.map(project => `<option value="${escapeHTML(project.id)}" ${inventoryProjectFilter === project.id ? 'selected' : ''}>${escapeHTML(project.name)}</option>`).join('')}</select></div></div>
      <section class="card inventory-table-wrap"><table class="inventory-table"><thead><tr><th>Asset</th><th>Environment</th><th>Criticality</th><th>Owner</th><th>Last reviewed</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="6"><div class="empty-state"><div><span class="empty-state-icon">${icon('box')}</span><h3>${inventorySearch ? 'No matching assets' : 'No assets in this view'}</h3><p>${inventorySearch ? 'Try another search term.' : 'Add assets to keep scope and ownership visible.'}</p>${canEdit ? `<button class="button button-primary button-small" data-action="add-asset">${icon('plus', 13)} Add asset</button>` : ''}</div></td></tr>`}</tbody></table></section>
      <div class="report-note" style="margin-top:13px">${icon('info', 14)} Record only systems in your authorized scope. Do not store credentials, tokens, or sensitive exploit payloads in inventory notes.</div>`;
  }

  function renderUsers() {
    if (!isAdmin()) return '<section class="card empty-state"><div><h3>Administrator access required</h3></div></section>';
    const rows = adminUsers.map(user => `<tr><td><div class="asset-name"><span class="asset-icon">${icon(user.role === 'admin' ? 'shield' : 'users', 14)}</span><div><strong>${escapeHTML(user.name || user.email)}</strong><small>${escapeHTML(user.email)}${user.id === currentUser.id ? ' · You' : ''}</small></div></div></td><td>${user.role === 'admin' ? '<span class="role-chip is-admin">ADMIN</span>' : '<span class="role-chip">NORMAL USER</span>'}</td><td>${user.active ? '<span class="pill pill-active"><span class="pill-dot"></span>Active</span>' : '<span class="pill pill-complete"><span class="pill-dot"></span>Disabled</span>'}</td><td>${user.mustChangePassword ? '<span class="pill pill-planning">Password update required</span>' : '<span class="muted">—</span>'}</td><td>${user.createdAt ? escapeHTML(formatDate(String(user.createdAt).slice(0, 10))) : '—'}</td><td><div class="inventory-actions">${user.id !== currentUser.id ? `<button class="button ${user.active ? 'button-danger' : 'button-secondary'} button-small" data-action="toggle-user" data-id="${escapeHTML(user.id)}" data-active="${user.active ? 'false' : 'true'}">${user.active ? 'Disable' : 'Enable'}</button>` : '<span class="muted">Current account</span>'}</div></td></tr>`).join('');
    return `<div class="page-heading"><div class="page-heading-copy"><p class="eyebrow">ADMINISTRATION</p><h1>User access</h1><p>Provision accounts and assign normal-user or administrator roles.</p></div><div class="heading-actions"><button class="button button-primary" data-action="add-user">${icon('plus')} Create account</button></div></div>
      <div class="report-note" style="margin-bottom:14px">${icon('lock', 14)} Accounts are server-managed. New users receive a temporary password and must replace it at first sign-in. Share temporary credentials through an approved secure channel, not in project notes.</div>
      <section class="card inventory-table-wrap"><table class="inventory-table"><thead><tr><th>Account</th><th>Role</th><th>Status</th><th>Sign-in requirement</th><th>Created</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="6"><div class="empty-state"><div><span class="empty-state-icon">${icon('users')}</span><h3>${adminUsersLoading ? 'Loading accounts…' : 'No accounts found'}</h3><p>Bootstrap the first administrator through the deployment environment, then provision normal users here.</p></div></div></td></tr>`}</tbody></table></section>`;
  }

  function renderInvitations() {
    const rows = invitations.map(invitation => {
      const expired = Date.parse(invitation.expiresAt) <= Date.now();
      const state = invitation.acceptedAt ? 'Accepted' : (invitation.revokedAt ? 'Revoked' : (expired ? 'Expired' : 'Pending'));
      const status = { Accepted: 'complete', Revoked: 'on-hold', Expired: 'blocked', Pending: 'active' }[state];
      const canRevoke = state === 'Pending' && (isAdmin() || invitation.createdBy === currentUser.id);
      return `<tr><td><strong>${escapeHTML(invitation.email)}</strong><small class="invite-created-by">${escapeHTML(invitation.createdByName || 'Workspace user')}</small></td><td><span class="pill pill-${status}"><span class="pill-dot"></span>${state}</span></td><td>${escapeHTML(formatDate(String(invitation.createdAt).slice(0, 10)))}</td><td>${escapeHTML(formatDate(String(invitation.expiresAt).slice(0, 10)))}</td><td>${canRevoke ? `<button class="button button-secondary button-small" data-action="revoke-invitation" data-id="${escapeHTML(invitation.id)}">Revoke</button>` : '<span class="muted">—</span>'}</td></tr>`;
    }).join('');
    const linkPanel = createdInvitationLink ? `<section class="card invite-link-card"><div class="invite-link-copy"><span class="eyebrow">ONE-TIME INVITATION LINK</span><strong>${escapeHTML(createdInvitationLink.email)}</strong><p>Copy and send this link directly to the intended person using an approved secure channel. The link is shown only once and expires in seven days.</p></div><div class="invite-link-control"><input id="created-invite-link" type="text" readonly value="${escapeHTML(createdInvitationLink.url)}" aria-label="One-time invitation link"><button class="button button-primary button-small" data-action="copy-invite-link">${icon('copy', 13)} Copy link</button></div></section>` : '';
    return `<div class="page-heading"><div class="page-heading-copy"><p class="eyebrow">COLLABORATION</p><h1>Invite people</h1><p>Share the workspace with another person using a single-use account invitation.</p></div></div>
      <section class="card invite-intro"><span class="invite-intro-icon">${icon('users', 18)}</span><div><strong>Invites grant normal-user access to the shared workspace</strong><p>Recipients can see all projects, schedules, checklists, activity, inventory, and reports. They can update checklist work and their own activity, but cannot manage accounts or administrator settings. Project-by-project sharing is not enabled.</p></div></section>
      <section class="card invite-create-card"><div class="invite-create-copy"><h2>Invite a collaborator</h2><p>The recipient chooses their own password. Links can be accepted once and expire after seven days.</p></div><form id="invite-form" class="invite-create-form"><div class="form-field"><label for="invite-email">Work email</label><input id="invite-email" name="email" type="email" maxlength="254" autocomplete="email" required placeholder="colleague@company.com"></div><button class="button button-primary" type="submit">${icon('plus')} Create invite link</button><div class="form-error" id="invite-error" role="alert" aria-live="polite"></div></form></section>
      ${linkPanel}
      <section class="card inventory-table-wrap invite-table-wrap"><div class="invite-table-heading"><div><h2>Invitations</h2><p>${isAdmin() ? 'Administrator view · all invitations' : 'Your invitations'}</p></div>${invitationsLoading ? '<span class="muted">Refreshing…</span>' : ''}</div><table class="inventory-table"><thead><tr><th>Invited account</th><th>Status</th><th>Created</th><th>Expires</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="5"><div class="empty-state"><div><span class="empty-state-icon">${icon('users')}</span><h3>${invitationsLoading ? 'Loading invitations…' : 'No invitations yet'}</h3><p>Create a one-time link to invite a normal user to the shared workspace.</p></div></div></td></tr>`}</tbody></table></section>`;
  }

  function buildReport(start, end, projectId = 'all') {
    const activities = db.activities.filter(activity => activity.date >= start && activity.date <= end && (projectId === 'all' || activity.projectId === projectId));
    const completed = db.tasks.filter(task => task.status === 'done' && task.completedAt && task.completedAt >= start && task.completedAt <= end && (projectId === 'all' || task.projectId === projectId));
    const groups = new Map();
    const getGroup = project => {
      const key = project?.id || 'unassigned';
      if (!groups.has(key)) groups.set(key, { project, tasks: new Map(), hours: 0, sessions: 0, completed: 0 });
      return groups.get(key);
    };
    const getTaskGroup = (group, key, title) => {
      if (!group.tasks.has(key)) group.tasks.set(key, { title, logs: [], hours: 0, completed: false });
      return group.tasks.get(key);
    };
    activities.forEach(activity => {
      const project = projectById(activity.projectId);
      const projectGroup = getGroup(project);
      const task = taskById(activity.taskId);
      const taskKey = task?.id || activity.taskId || `general-${project?.id || 'none'}`;
      const taskGroup = getTaskGroup(projectGroup, taskKey, task?.title || activity.taskTitle || 'General project work');
      const hours = Number(activity.hours) || 0;
      taskGroup.hours += hours;
      taskGroup.logs.push({ date: activity.date, time: activity.time, category: activity.category || 'Work log', hours, summary: activity.summary });
      projectGroup.hours += hours;
      projectGroup.sessions += 1;
    });
    completed.forEach(task => {
      const project = projectById(task.projectId);
      const projectGroup = getGroup(project);
      const taskGroup = getTaskGroup(projectGroup, task.id, task.title);
      taskGroup.completed = true;
      taskGroup.completionDate = task.completedAt;
      projectGroup.completed += 1;
    });
    const projectGroups = Array.from(groups.values()).sort((a, b) => (a.project?.name || 'Unassigned').localeCompare(b.project?.name || 'Unassigned'));
    projectGroups.forEach(group => {
      group.taskList = Array.from(group.tasks.values()).sort((a, b) => a.title.localeCompare(b.title));
      group.taskList.forEach(task => task.logs.sort((a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`)));
    });
    return {
      start, end, projectId, activities, completed, groups: projectGroups,
      hours: activities.reduce((sum, activity) => sum + (Number(activity.hours) || 0), 0),
      sessions: activities.length,
      completedCount: completed.length,
      projectCount: projectGroups.length,
      generatedAt: new Date().toISOString()
    };
  }

  function renderReportResult(result) {
    if (!result) return `<div class="report-empty"><strong>Your report will appear here</strong><p>Select a reporting period and choose “Generate report” to summarize work by project and task.</p></div>`;
    const period = `${formatDate(result.start)} – ${formatDate(result.end)}`;
    const groups = result.groups.map(group => `<section class="card report-project"><header class="report-project-head">${group.project ? projectSwatch(group.project) : ''}<div><h3>${escapeHTML(group.project?.name || 'Unassigned work')}</h3><small>${escapeHTML(group.project?.kind || 'Project activity')}</small></div><span class="report-project-hours">${formatHours(group.hours)}h · ${group.sessions} log${group.sessions === 1 ? '' : 's'} · ${group.completed} complete</span></header>${group.taskList.map(task => {
      const logLines = task.logs.map(log => `<li><strong>${escapeHTML(formatDate(log.date, { month: 'short', day: 'numeric' }))}${log.time ? `, ${escapeHTML(formatTime(log.time))}` : ''}</strong> · ${escapeHTML(log.category)} · ${formatHours(log.hours)}h — ${escapeHTML(log.summary)}</li>`).join('');
      const completionLine = task.completed ? `<li><strong>${escapeHTML(formatDate(task.completionDate, { month: 'short', day: 'numeric' }))}</strong> · Checklist item marked complete.</li>` : '';
      return `<div class="report-task-group"><div class="report-task-head"><strong>${escapeHTML(task.title)}</strong><span>${formatHours(task.hours)}h${task.completed ? ' · Completed' : ''}</span></div>${logLines || completionLine ? `<ul class="report-lines">${logLines}${completionLine}</ul>` : ''}</div>`;
    }).join('')}</section>`).join('');
    const noActivity = `<div class="report-empty"><strong>No tracked work in this period</strong><p>No activity logs or completed checklist items matched the dates and project filter. You can still download this empty report.</p></div>`;
    return `<section class="card report-overview"><div class="report-overview-head"><div><h2>Work summary</h2><p>${escapeHTML(period)}${result.projectId !== 'all' ? ` · ${escapeHTML(projectById(result.projectId)?.name || 'Selected project')}` : ' · All projects'}</p></div><div class="report-overview-actions"><button class="button button-secondary button-small" data-action="copy-report">${icon('copy', 13)} Copy</button><button class="button button-primary button-small" data-action="download-report">${icon('download', 13)} Download .md</button></div></div><div class="report-stats"><div class="report-stat"><strong>${formatHours(result.hours)}h</strong><span>Time tracked</span></div><div class="report-stat"><strong>${result.sessions}</strong><span>Work log${result.sessions === 1 ? '' : 's'}</span></div><div class="report-stat"><strong>${result.completedCount}</strong><span>Tasks completed</span></div><div class="report-stat"><strong>${result.projectCount}</strong><span>Projects touched</span></div></div></section>${groups || noActivity}`;
  }

  function renderReports() {
    return `<div class="page-heading"><div class="page-heading-copy"><p class="eyebrow">WORK RECAP</p><h1>Reports</h1><p>Generate a shareable, task-by-task summary for any reporting period.</p></div><div class="heading-actions"><button class="button button-secondary" data-action="generate-weekly-report">${icon('calendar')} This week to date</button></div></div>
      <form class="card report-controls" id="report-form">
        <div class="report-preset-group" aria-label="Quick date ranges"><button type="button" class="report-preset ${reportStart === startOfWeek() && reportEnd === localISO() ? 'is-active' : ''}" data-action="report-preset" data-preset="this-week">This week</button><button type="button" class="report-preset" data-action="report-preset" data-preset="last-week">Last week</button><button type="button" class="report-preset" data-action="report-preset" data-preset="last-30">Last 30 days</button></div>
        <div class="field-inline"><label for="report-start">From</label><input class="input-control" type="date" id="report-start" name="start" value="${escapeHTML(reportStart)}" required></div>
        <div class="field-inline"><label for="report-end">To</label><input class="input-control" type="date" id="report-end" name="end" value="${escapeHTML(reportEnd)}" required></div>
        <div class="field-inline"><label for="report-project">Project</label><select class="select-control" id="report-project" name="projectId"><option value="all">All projects</option>${db.projects.map(project => `<option value="${escapeHTML(project.id)}" ${reportProjectFilter === project.id ? 'selected' : ''}>${escapeHTML(project.name)}</option>`).join('')}</select></div>
        <button class="button button-primary" type="submit">${icon('report')} Generate report</button>
      </form>
      <div class="report-result">${renderReportResult(reportResult)}</div>
      <div class="report-note">${icon('info', 14)} Reports are generated from activity logs and tasks completed within the selected dates. Data stays in this browser unless you copy or download it.</div>`;
  }

  function openModal(title, subtitle, body, footer, options = {}) {
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-backdrop" role="presentation"><section class="modal ${options.wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header class="modal-header"><div class="modal-heading"><h2 id="modal-title">${escapeHTML(title)}</h2>${subtitle ? `<p>${escapeHTML(subtitle)}</p>` : ''}</div><button type="button" class="modal-close" data-action="close-modal" aria-label="Close dialog">${icon('close', 16)}</button></header>${body}${footer || ''}</section></div>`;
    const focus = $('input:not([type="hidden"]), select, textarea, button', root);
    if (focus) window.setTimeout(() => focus.focus(), 20);
  }

  function projectOptions(selected = '') {
    if (!db.projects.length) return '<option value="">Create a project first</option>';
    return db.projects.map(project => `<option value="${escapeHTML(project.id)}" ${project.id === selected ? 'selected' : ''}>${escapeHTML(project.name)}</option>`).join('');
  }

  function taskOptions(projectId, selected = '') {
    const tasks = db.tasks.filter(task => task.projectId === projectId && (task.status !== 'done' || task.id === selected));
    return `<option value="">General project work</option>${tasks.map(task => `<option value="${escapeHTML(task.id)}" ${task.id === selected ? 'selected' : ''}>${escapeHTML(task.title)}</option>`).join('')}`;
  }

  function openTaskModal(taskId = null, presetProjectId = null) {
    const task = taskId ? taskById(taskId) : null;
    if (!task && !db.projects.length) { toast(isAdmin() ? 'Create a project before adding checklist items.' : 'Ask an administrator to create a project first.', 'error'); return; }
    const projectId = task?.projectId || presetProjectId || db.projects[0]?.id || '';
    const body = `<form id="task-form" data-record-id="${task ? escapeHTML(task.id) : ''}"><div class="modal-body"><div class="form-grid">
      <div class="form-field span-2"><label for="task-title">Task name</label><input id="task-title" name="title" maxlength="120" required placeholder="e.g. Validate privileged access controls" value="${escapeHTML(task?.title || '')}"></div>
      <div class="form-field"><label for="task-project">Project</label><select id="task-project" name="projectId" required>${projectOptions(projectId)}</select></div>
      <div class="form-field"><label for="task-status">Status</label><select id="task-status" name="status"><option value="todo" ${task?.status === 'todo' || !task ? 'selected' : ''}>To do</option><option value="in-progress" ${task?.status === 'in-progress' ? 'selected' : ''}>In progress</option><option value="blocked" ${task?.status === 'blocked' ? 'selected' : ''}>Blocked</option><option value="done" ${task?.status === 'done' ? 'selected' : ''}>Complete</option></select></div>
      <div class="form-field"><label for="task-priority">Priority</label><select id="task-priority" name="priority"><option value="low" ${task?.priority === 'low' ? 'selected' : ''}>Low</option><option value="medium" ${task?.priority === 'medium' || !task ? 'selected' : ''}>Medium</option><option value="high" ${task?.priority === 'high' ? 'selected' : ''}>High</option><option value="critical" ${task?.priority === 'critical' ? 'selected' : ''}>Critical</option></select></div>
      <div class="form-field"><label for="task-start">Start date <span class="optional">· optional</span></label><input id="task-start" type="date" name="startDate" value="${escapeHTML(task?.startDate || '')}"></div>
      <div class="form-field"><label for="task-due">Due date <span class="optional">· optional</span></label><input id="task-due" type="date" name="dueDate" value="${escapeHTML(task?.dueDate || '')}"></div>
      <div class="form-field span-2"><label for="task-description">Description <span class="optional">· optional</span></label><textarea id="task-description" name="description" maxlength="500" placeholder="Add context, acceptance notes, or a blocker to follow up.">${escapeHTML(task?.description || '')}</textarea></div>
      <div class="form-error" id="task-error"></div>
    </div></div><footer class="modal-footer">${task && isAdmin() ? `<button type="button" class="button button-danger button-small" data-action="ask-delete" data-record-type="task" data-id="${escapeHTML(task.id)}">${icon('trash', 12)} Delete</button>` : '<span></span>'}<div class="modal-footer-right"><button type="button" class="button button-secondary button-small" data-action="close-modal">Cancel</button><button type="submit" class="button button-primary button-small">${task ? 'Save changes' : 'Add task'}</button></div></footer></form>`;
    openModal(task ? 'Edit checklist item' : 'Add a checklist item', task ? 'Update the details, owner project, and next step.' : 'Create a clear next action for one of your projects.', body, '', { wide: true });
  }

  function openProjectModal(projectId = null) {
    if (!isAdmin()) { toast('Admin access is required to manage projects.', 'error'); return; }
    const project = projectId ? projectById(projectId) : null;
    const kinds = ['Vulnerability assessment', 'Penetration test', 'OS hardening', 'Project coordination', 'Other'];
    const colors = [['teal', 'Teal'], ['blue', 'Blue'], ['amber', 'Amber'], ['violet', 'Violet'], ['coral', 'Coral']];
    const body = `<form id="project-form" data-record-id="${project ? escapeHTML(project.id) : ''}"><div class="modal-body"><div class="form-grid">
      <div class="form-field span-2"><label for="project-name">Project name</label><input id="project-name" name="name" maxlength="120" required placeholder="e.g. External perimeter review" value="${escapeHTML(project?.name || '')}"></div>
      <div class="form-field span-2"><label for="project-client">Client / team <span class="optional">· optional</span></label><input id="project-client" name="client" maxlength="100" placeholder="e.g. Infrastructure security" value="${escapeHTML(project?.client || '')}"></div>
      <div class="form-field"><label for="project-kind">Work type</label><select id="project-kind" name="kind">${kinds.map(kind => `<option ${project?.kind === kind || (!project && kind === 'Vulnerability assessment') ? 'selected' : ''}>${escapeHTML(kind)}</option>`).join('')}</select></div>
      <div class="form-field"><label for="project-status">Status</label><select id="project-status" name="status"><option value="active" ${project?.status === 'active' || !project ? 'selected' : ''}>Active</option><option value="planning" ${project?.status === 'planning' ? 'selected' : ''}>Planning</option><option value="on-hold" ${project?.status === 'on-hold' ? 'selected' : ''}>On hold</option><option value="complete" ${project?.status === 'complete' ? 'selected' : ''}>Complete</option></select></div>
      <div class="form-field"><label for="project-start">Start date</label><input id="project-start" type="date" name="startDate" required value="${escapeHTML(project?.startDate || localISO())}"></div>
      <div class="form-field"><label for="project-due">Target date <span class="optional">· optional</span></label><input id="project-due" type="date" name="dueDate" value="${escapeHTML(project?.dueDate || '')}"></div>
      <div class="form-field"><label for="project-color">Project color</label><select id="project-color" name="color">${colors.map(([value, label]) => `<option value="${value}" ${project?.color === value || (!project && value === 'teal') ? 'selected' : ''}>${label}</option>`).join('')}</select></div>
      <div class="form-field span-2"><label for="project-description">Scope / objective <span class="optional">· optional</span></label><textarea id="project-description" name="description" maxlength="500" placeholder="A short note to keep the engagement focused.">${escapeHTML(project?.description || '')}</textarea></div><div class="form-error" id="project-error"></div>
    </div></div><footer class="modal-footer">${project ? `<button type="button" class="button button-danger button-small" data-action="ask-delete" data-record-type="project" data-id="${escapeHTML(project.id)}">${icon('trash', 12)} Delete project</button>` : '<span></span>'}<div class="modal-footer-right"><button type="button" class="button button-secondary button-small" data-action="close-modal">Cancel</button><button type="submit" class="button button-primary button-small">${project ? 'Save changes' : 'Create project'}</button></div></footer></form>`;
    openModal(project ? 'Manage project' : 'Create a project', project ? 'Update the engagement details and target date.' : 'Set the scope and create a home for related tasks and work logs.', body, '', { wide: true });
  }

  function openActivityModal(activityId = null) {
    const activity = activityId ? db.activities.find(item => item.id === activityId) : null;
    if (!activity && !db.projects.length) { toast(isAdmin() ? 'Create a project before logging activity.' : 'Ask an administrator to create a project first.', 'error'); return; }
    if (activity && !isAdmin() && activity.createdBy !== currentUser.id) { toast('You can edit only your own work logs.', 'error'); return; }
    const projectId = activity?.projectId || db.projects[0]?.id || '';
    const selectedTaskId = activity?.taskId || '';
    const categories = ['Assessment', 'Validation', 'Hardening', 'Coordination', 'Reporting', 'Other'];
    const body = `<form id="activity-form" data-record-id="${activity ? escapeHTML(activity.id) : ''}"><div class="modal-body"><div class="form-grid">
      <div class="form-field span-2"><label for="activity-summary">What did you work on?</label><textarea id="activity-summary" name="summary" required maxlength="400" placeholder="Write a concise, outcome-focused work note.">${escapeHTML(activity?.summary || '')}</textarea><p class="form-hint">Keep entries useful for a weekly report. Avoid credentials, secrets, or sensitive exploit payloads.</p></div>
      <div class="form-field"><label for="activity-project">Project</label><select id="activity-project" name="projectId" required>${projectOptions(projectId)}</select></div>
      <div class="form-field"><label for="activity-task">Task <span class="optional">· optional</span></label><select id="activity-task" name="taskId">${taskOptions(projectId, selectedTaskId)}</select></div>
      <div class="form-field"><label for="activity-date">Date</label><input id="activity-date" type="date" name="date" required value="${escapeHTML(activity?.date || localISO())}"></div>
      <div class="form-field"><label for="activity-time">Start time <span class="optional">· optional</span></label><input id="activity-time" type="time" name="time" value="${escapeHTML(activity?.time || currentTime())}"></div>
      <div class="form-field"><label for="activity-hours">Duration (hours)</label><input id="activity-hours" type="number" name="hours" required min="0.25" max="24" step="0.25" value="${escapeHTML(activity ? String(activity.hours) : '1')}"></div>
      <div class="form-field"><label for="activity-category">Work type</label><select id="activity-category" name="category">${categories.map(category => `<option ${activity?.category === category || (!activity && category === 'Assessment') ? 'selected' : ''}>${category}</option>`).join('')}</select></div>
      <div class="form-error" id="activity-error"></div>
    </div></div><footer class="modal-footer">${activity && isAdmin() ? `<button type="button" class="button button-danger button-small" data-action="ask-delete" data-record-type="activity" data-id="${escapeHTML(activity.id)}">${icon('trash', 12)} Delete log</button>` : '<span></span>'}<div class="modal-footer-right"><button type="button" class="button button-secondary button-small" data-action="close-modal">Cancel</button><button type="submit" class="button button-primary button-small">${activity ? 'Save activity' : 'Log activity'}</button></div></footer></form>`;
    openModal(activity ? 'Edit work log' : 'Log a work session', activity ? 'Update the activity details in your project timeline.' : 'Capture the work, date, and duration for your weekly report.', body, '', { wide: true });
  }

  function openAssetModal(assetId = null) {
    if (!isAdmin()) { toast('Admin access is required to update inventory.', 'error'); return; }
    const asset = assetId ? db.assets.find(item => item.id === assetId) : null;
    const types = ['Domain / host', 'Web application', 'Server', 'Virtual machine', 'Network range', 'Cloud resource', 'Business service', 'Other'];
    const body = `<form id="asset-form" data-record-id="${asset ? escapeHTML(asset.id) : ''}"><div class="modal-body"><div class="form-grid">
      <div class="form-field span-2"><label for="asset-name">Asset identifier</label><input id="asset-name" name="name" maxlength="150" required placeholder="Hostname, application, range, or service" value="${escapeHTML(asset?.name || '')}"></div>
      <div class="form-field"><label for="asset-type">Asset type</label><select id="asset-type" name="type">${types.map(type => `<option ${asset?.type === type || (!asset && type === 'Domain / host') ? 'selected' : ''}>${escapeHTML(type)}</option>`).join('')}</select></div>
      <div class="form-field"><label for="asset-environment">Environment</label><select id="asset-environment" name="environment"><option ${asset?.environment === 'Production' ? 'selected' : ''}>Production</option><option ${asset?.environment === 'Staging' ? 'selected' : ''}>Staging</option><option ${asset?.environment === 'Development' ? 'selected' : ''}>Development</option><option ${asset?.environment === 'Internal' || !asset ? 'selected' : ''}>Internal</option><option ${asset?.environment === 'Cloud' ? 'selected' : ''}>Cloud</option></select></div>
      <div class="form-field"><label for="asset-criticality">Criticality</label><select id="asset-criticality" name="criticality"><option ${asset?.criticality === 'Critical' ? 'selected' : ''}>Critical</option><option ${asset?.criticality === 'High' ? 'selected' : ''}>High</option><option ${asset?.criticality === 'Medium' || !asset ? 'selected' : ''}>Medium</option><option ${asset?.criticality === 'Low' ? 'selected' : ''}>Low</option></select></div>
      <div class="form-field"><label for="asset-owner">Owner / team <span class="optional">· optional</span></label><input id="asset-owner" name="owner" maxlength="100" placeholder="Accountable team" value="${escapeHTML(asset?.owner || '')}"></div>
      <div class="form-field"><label for="asset-project">Related project <span class="optional">· optional</span></label><select id="asset-project" name="projectId"><option value="">No project</option>${projectOptions(asset?.projectId || '')}</select></div>
      <div class="form-field"><label for="asset-reviewed">Last reviewed</label><input id="asset-reviewed" type="date" name="lastReviewed" value="${escapeHTML(asset?.lastReviewed || localISO())}"></div>
      <div class="form-field span-2"><label for="asset-notes">Notes <span class="optional">· optional</span></label><textarea id="asset-notes" name="notes" maxlength="400" placeholder="Scope context, owner notes, or review status.">${escapeHTML(asset?.notes || '')}</textarea><p class="form-hint">Do not store passwords, tokens, or other secrets in inventory notes.</p></div><div class="form-error" id="asset-error"></div>
    </div></div><footer class="modal-footer">${asset ? `<button type="button" class="button button-danger button-small" data-action="ask-delete" data-record-type="asset" data-id="${escapeHTML(asset.id)}">${icon('trash', 12)} Delete asset</button>` : '<span></span>'}<div class="modal-footer-right"><button type="button" class="button button-secondary button-small" data-action="close-modal">Cancel</button><button type="submit" class="button button-primary button-small">${asset ? 'Save asset' : 'Add asset'}</button></div></footer></form>`;
    openModal(asset ? 'Edit inventory item' : 'Add an asset', asset ? 'Keep the scope record accurate and actionable.' : 'Record an in-scope system, service, or other asset.', body, '', { wide: true });
  }

  function openUserModal() {
    if (!isAdmin()) { toast('Administrator permission is required to manage accounts.', 'error'); return; }
    const body = `<form id="user-form"><div class="modal-body"><div class="form-grid"><div class="form-field span-2"><label for="account-name">Display name</label><input id="account-name" name="name" maxlength="100" required autocomplete="name" placeholder="Security analyst"></div><div class="form-field span-2"><label for="account-email">Work email</label><input id="account-email" name="email" type="email" maxlength="254" required autocomplete="off" placeholder="name@company.com"></div><div class="form-field"><label for="account-role">Role</label><select id="account-role" name="role"><option value="user">Normal user</option><option value="admin">Admin</option></select></div><div class="form-field"><label for="account-password">Temporary password</label><input id="account-password" name="password" type="password" minlength="14" maxlength="256" required autocomplete="new-password"></div><div class="form-field span-2"><p class="form-hint">Use at least 14 characters and at least three character types. The user will be required to change it before accessing workspace data.</p></div><div class="form-error" id="user-error"></div></div></div><footer class="modal-footer"><span></span><div class="modal-footer-right"><button type="button" class="button button-secondary button-small" data-action="close-modal">Cancel</button><button type="submit" class="button button-primary button-small">Create account</button></div></footer></form>`;
    openModal('Create a user account', 'Assign a server-enforced role and issue a one-time password.', body, '', { wide: true });
  }

  function openDeleteConfirm(type, id) {
    pendingDelete = { type, id };
    const names = { task: 'checklist item', project: 'project', activity: 'work log', asset: 'asset' };
    let title = 'this record';
    if (type === 'task') title = taskById(id)?.title || title;
    if (type === 'project') title = projectById(id)?.name || title;
    if (type === 'activity') title = db.activities.find(item => item.id === id)?.summary || title;
    if (type === 'asset') title = db.assets.find(item => item.id === id)?.name || title;
    let message = `Delete <strong>${escapeHTML(title)}</strong>? This cannot be undone.`;
    if (type === 'project') message += '<br><br>Linked checklist items, activity logs, and inventory links will also be removed.';
    const body = `<div class="modal-body"><p class="confirm-copy">${message}</p></div><footer class="modal-footer"><span></span><div class="modal-footer-right"><button type="button" class="button button-secondary button-small" data-action="close-modal">Cancel</button><button type="button" class="button button-danger button-small" data-action="confirm-delete">Delete ${names[type] || 'record'}</button></div></footer>`;
    openModal(`Delete ${names[type] || 'record'}?`, 'Review the impact before removing this record.', body, '');
  }

  async function deleteRecord(type, id) {
    if (!isAdmin()) { toast('Admin access is required to delete records.', 'error'); return; }
    if (type === 'task') {
      const task = taskById(id);
      if (task) db.activities.filter(activity => activity.taskId === id).forEach(activity => { activity.taskTitle = task.title; activity.taskId = ''; });
      db.tasks = db.tasks.filter(taskItem => taskItem.id !== id);
    } else if (type === 'activity') {
      db.activities = db.activities.filter(activity => activity.id !== id);
    } else if (type === 'asset') {
      db.assets = db.assets.filter(asset => asset.id !== id);
    } else if (type === 'project') {
      db.projects = db.projects.filter(project => project.id !== id);
      const taskIds = new Set(db.tasks.filter(task => task.projectId === id).map(task => task.id));
      db.tasks = db.tasks.filter(task => task.projectId !== id);
      db.activities = db.activities.filter(activity => activity.projectId !== id && !taskIds.has(activity.taskId));
      db.assets = db.assets.map(asset => asset.projectId === id ? { ...asset, projectId: '' } : asset);
      if (checklistProjectFilter === id) checklistProjectFilter = 'all';
      if (inventoryProjectFilter === id) inventoryProjectFilter = 'all';
      if (timelineProject === id) timelineProject = 'all';
      if (reportProjectFilter === id) reportProjectFilter = 'all';
    }
    if (!await persist()) return;
    $('#modal-root').innerHTML = '';
    reportResult = null;
    render();
    toast(`${(type || 'record').charAt(0).toUpperCase()}${(type || 'record').slice(1)} deleted.`);
    pendingDelete = null;
  }

  function setFormError(form, message) {
    const error = $('.form-error', form);
    if (!error) return;
    error.textContent = message;
    error.classList.add('is-visible');
  }

  async function handleTaskSubmit(form) {
    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    const projectId = String(data.get('projectId') || '');
    const startDate = String(data.get('startDate') || '');
    const dueDate = String(data.get('dueDate') || '');
    if (!title) return setFormError(form, 'Add a task name to continue.');
    if (!projectById(projectId)) return setFormError(form, 'Choose a project before saving this task.');
    if (startDate && dueDate && startDate > dueDate) return setFormError(form, 'The task start date must be on or before its due date.');
    const id = form.dataset.recordId;
    const existing = id ? taskById(id) : null;
    const status = String(data.get('status') || 'todo');
    const task = {
      id: existing?.id || newId('task'),
      projectId,
      title,
      status,
      priority: String(data.get('priority') || 'medium'),
      startDate,
      dueDate,
      description: String(data.get('description') || '').trim(),
      completedAt: status === 'done' ? (existing?.completedAt || localISO()) : null
    };
    if (existing) db.tasks[db.tasks.findIndex(item => item.id === id)] = task;
    else db.tasks.push(task);
    if (!await persist()) return;
    $('#modal-root').innerHTML = '';
    reportResult = null;
    render();
    toast(existing ? 'Checklist item updated.' : 'Task added to your checklist.');
  }

  async function handleProjectSubmit(form) {
    if (!isAdmin()) { toast('Admin access is required to manage projects.', 'error'); return; }
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const startDate = String(data.get('startDate') || localISO());
    const dueDate = String(data.get('dueDate') || '');
    const status = String(data.get('status') || 'active');
    if (!name) return setFormError(form, 'Add a project name to continue.');
    if (dueDate && startDate > dueDate) return setFormError(form, 'The project start date must be on or before its target date.');
    const id = form.dataset.recordId;
    const existing = id ? projectById(id) : null;
    const project = {
      id: existing?.id || newId('project'),
      name,
      client: String(data.get('client') || '').trim(),
      kind: String(data.get('kind') || 'Other'),
      status,
      statusSince: existing && existing.status === status ? (existing.statusSince || localISO()) : localISO(),
      color: String(data.get('color') || 'teal'),
      startDate,
      dueDate,
      description: String(data.get('description') || '').trim()
    };
    if (existing) db.projects[db.projects.findIndex(item => item.id === id)] = project;
    else db.projects.push(project);
    if (!await persist()) return;
    $('#modal-root').innerHTML = '';
    reportResult = null;
    render();
    toast(existing ? 'Project details updated.' : 'Project created.');
  }

  async function handleActivitySubmit(form) {
    const data = new FormData(form);
    const summary = String(data.get('summary') || '').trim();
    const projectId = String(data.get('projectId') || '');
    const date = String(data.get('date') || '');
    const hours = Number(data.get('hours'));
    const taskId = String(data.get('taskId') || '');
    if (!summary) return setFormError(form, 'Add a short summary of the work completed.');
    if (!projectById(projectId)) return setFormError(form, 'Choose a project before saving this activity.');
    if (!parseISO(date)) return setFormError(form, 'Choose a valid activity date.');
    if (!Number.isFinite(hours) || hours < 0.25 || hours > 24) return setFormError(form, 'Duration must be between 0.25 and 24 hours.');
    const linkedTask = taskId ? taskById(taskId) : null;
    if (linkedTask && linkedTask.projectId !== projectId) return setFormError(form, 'The selected task belongs to a different project.');
    const id = form.dataset.recordId;
    const existing = id ? db.activities.find(item => item.id === id) : null;
    if (existing && !isAdmin() && existing.createdBy !== currentUser.id) return setFormError(form, 'You can edit only your own work logs.');
    const activity = {
      id: existing?.id || newId('activity'),
      projectId,
      taskId: linkedTask?.id || '',
      taskTitle: linkedTask?.title || '',
      date,
      time: String(data.get('time') || ''),
      hours,
      category: String(data.get('category') || 'Assessment'),
      summary,
      createdBy: existing?.createdBy || currentUser.id
    };
    if (existing) db.activities[db.activities.findIndex(item => item.id === id)] = activity;
    else db.activities.push(activity);
    if (!await persist()) return;
    $('#modal-root').innerHTML = '';
    reportResult = null;
    render();
    toast(existing ? 'Work log updated.' : 'Activity added to your timeline.');
  }

  async function handleAssetSubmit(form) {
    if (!isAdmin()) { toast('Admin access is required to update inventory.', 'error'); return; }
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    if (!name) return setFormError(form, 'Add an asset identifier to continue.');
    const id = form.dataset.recordId;
    const existing = id ? db.assets.find(item => item.id === id) : null;
    const asset = {
      id: existing?.id || newId('asset'),
      name,
      type: String(data.get('type') || 'Other'),
      environment: String(data.get('environment') || 'Internal'),
      criticality: String(data.get('criticality') || 'Medium'),
      owner: String(data.get('owner') || '').trim(),
      projectId: String(data.get('projectId') || ''),
      lastReviewed: String(data.get('lastReviewed') || ''),
      notes: String(data.get('notes') || '').trim()
    };
    if (existing) db.assets[db.assets.findIndex(item => item.id === id)] = asset;
    else db.assets.push(asset);
    if (!await persist()) return;
    $('#modal-root').innerHTML = '';
    render();
    toast(existing ? 'Inventory item updated.' : 'Asset added to inventory.');
  }

  async function setTaskStatus(id, status) {
    const task = taskById(id);
    if (!task) return;
    task.status = status;
    task.completedAt = status === 'done' ? (task.completedAt || localISO()) : null;
    if (!await persist()) return;
    reportResult = null;
    render();
    toast(status === 'done' ? 'Checklist item marked complete.' : 'Checklist item reopened.');
  }

  function setReportRange(preset) {
    if (preset === 'this-week') {
      reportStart = startOfWeek();
      reportEnd = localISO();
    } else if (preset === 'last-week') {
      const range = priorWeekRange();
      reportStart = range.start;
      reportEnd = range.end;
    } else if (preset === 'last-30') {
      reportStart = dateOffset(-29);
      reportEnd = localISO();
    }
    reportResult = null;
    render();
  }

  function generateWeeklyReport() {
    reportStart = startOfWeek();
    reportEnd = localISO();
    reportProjectFilter = 'all';
    reportResult = buildReport(reportStart, reportEnd, reportProjectFilter);
    currentPage = 'reports';
    closeSidebar();
    render();
    $('#page-content').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function markdownReport(result) {
    const lines = [
      '# Security work report',
      '',
      `**Period:** ${formatDate(result.start)} – ${formatDate(result.end)}`,
      `**Generated:** ${new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(result.generatedAt))}`,
      '',
      '## Summary',
      `- Time tracked: ${formatHours(result.hours)} hours`,
      `- Work logs: ${result.sessions}`,
      `- Checklist items completed: ${result.completedCount}`,
      `- Projects touched: ${result.projectCount}`,
      ''
    ];
    if (!result.groups.length) lines.push('No activity logs or completed checklist items were recorded in this period.');
    result.groups.forEach(group => {
      lines.push(`## ${group.project?.name || 'Unassigned work'}`);
      if (group.project?.kind) lines.push(`_${group.project.kind}_`);
      lines.push('');
      group.taskList.forEach(task => {
        lines.push(`### ${task.title}`);
        if (task.logs.length) {
          task.logs.forEach(log => lines.push(`- ${formatDate(log.date)}${log.time ? ` ${formatTime(log.time)}` : ''} · ${log.category} · ${formatHours(log.hours)}h — ${log.summary}`));
        }
        if (task.completed) lines.push(`- ${formatDate(task.completionDate)} · Checklist item marked complete.`);
        lines.push('');
      });
    });
    lines.push('---', '_Generated by ActionTracker. Access requires an authenticated workspace account._');
    return lines.join('\n');
  }

  async function copyReport() {
    if (!reportResult) return toast('Generate a report before copying it.', 'error');
    const text = markdownReport(reportResult);
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        temp.remove();
      }
      toast('Report copied to clipboard.');
    } catch (error) {
      toast('Clipboard access was blocked. Use Download .md instead.', 'error');
    }
  }

  function downloadReport() {
    if (!reportResult) return toast('Generate a report before downloading it.', 'error');
    const blob = new Blob([markdownReport(reportResult)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `actiontracker-report-${reportResult.start}-to-${reportResult.end}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast('Report downloaded.');
  }

  function closeSidebar() {
    $('#sidebar').classList.remove('is-open');
    $('#mobile-scrim').classList.remove('is-open');
  }

  function toast(message, type = 'success') {
    const stack = $('#toast-stack');
    if (!stack) return;
    const node = document.createElement('div');
    node.className = `toast ${type === 'error' ? 'toast-error' : ''}`;
    node.innerHTML = `${icon(type === 'error' ? 'alert' : 'checkCircle', 15)}<span>${escapeHTML(message)}</span>`;
    stack.appendChild(node);
    window.setTimeout(() => node.remove(), 3400);
  }

  function navigate(page) {
    if (!['dashboard', 'projects', 'timeline', 'checklist', 'inventory', 'reports', 'invites', 'users'].includes(page)) return;
    if (page === 'users' && !isAdmin()) return toast('Administrator permission is required to manage accounts.', 'error');
    currentPage = page;
    closeSidebar();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (page === 'users' && !adminUsersLoaded) loadAdminUsers();
    if (page === 'invites' && !invitationsLoaded) loadInvitations();
  }

  document.addEventListener('click', event => {
    const pageButton = event.target.closest('[data-page]');
    if (pageButton) {
      event.preventDefault();
      navigate(pageButton.dataset.page);
      return;
    }
    const actionElement = event.target.closest('[data-action]');
    if (!actionElement) {
      if (event.target.id === 'modal-root' || event.target.classList?.contains('modal-backdrop')) $('#modal-root').innerHTML = '';
      return;
    }
    const { action, id } = actionElement.dataset;
    if (action === 'logout') {
      $('#modal-root').innerHTML = '';
      signOut();
      return;
    }
    if (action === 'add-user') { openUserModal(); return; }
    if (action === 'toggle-user') { toggleUser(id, actionElement.dataset.active === 'true'); return; }
    if (action === 'revoke-invitation') { revokeInvitation(id); return; }
    if (action === 'copy-invite-link') { copyInvitationLink(); return; }
    if (action === 'cancel-invite') { cancelInvitation(); return; }
    if (action === 'open-project') {
      projectStatusFilter = 'all';
      projectView = 'board';
      navigate('projects');
      return;
    }
    if (action === 'project-view') {
      projectView = actionElement.dataset.view === 'gantt' ? 'gantt' : 'board';
      render();
      return;
    }
    if (action === 'gantt-shift') {
      ganttAnchor = shiftDate(ganttAnchor, Number(actionElement.dataset.days) || 0);
      render();
      return;
    }
    if (action === 'gantt-today') {
      ganttAnchor = startOfWeek();
      render();
      return;
    }
    if (action === 'add-activity') openActivityModal();
    else if (action === 'edit-activity') openActivityModal(id);
    else if (action === 'add-task') openTaskModal();
    else if (action === 'edit-task') openTaskModal(id);
    else if (action === 'add-project') { if (isAdmin()) openProjectModal(); else toast('Admin access is required to create projects.', 'error'); }
    else if (action === 'edit-project') { if (isAdmin()) openProjectModal(id); else toast('Admin access is required to manage projects.', 'error'); }
    else if (action === 'add-asset') { if (isAdmin()) openAssetModal(); else toast('Admin access is required to update inventory.', 'error'); }
    else if (action === 'edit-asset') { if (isAdmin()) openAssetModal(id); else toast('Admin access is required to update inventory.', 'error'); }
    else if (action === 'toggle-task') setTaskStatus(id, taskById(id)?.status === 'done' ? 'todo' : 'done');
    else if (action === 'filter-project') {
      checklistProjectFilter = id;
      checklistStatusFilter = 'all';
      checklistSearch = '';
      navigate('checklist');
    } else if (action === 'project-status-filter') {
      projectStatusFilter = actionElement.dataset.filter;
      render();
    } else if (action === 'checklist-status-filter') {
      checklistStatusFilter = actionElement.dataset.filter;
      render();
    } else if (action === 'report-preset') setReportRange(actionElement.dataset.preset);
    else if (action === 'generate-weekly-report') generateWeeklyReport();
    else if (action === 'copy-report') copyReport();
    else if (action === 'download-report') downloadReport();
    else if (action === 'close-modal') $('#modal-root').innerHTML = '';
    else if (action === 'ask-delete') {
      if (isAdmin()) openDeleteConfirm(actionElement.dataset.recordType, id);
      else toast('Admin access is required to delete records.', 'error');
    } else if (action === 'confirm-delete' && pendingDelete) {
      if (isAdmin()) deleteRecord(pendingDelete.type, pendingDelete.id);
      else toast('Admin access is required to delete records.', 'error');
    }
    else if (action === 'toggle-menu') {
      $('#sidebar').classList.toggle('is-open');
      $('#mobile-scrim').classList.toggle('is-open');
    } else if (action === 'dismiss-menu') closeSidebar();
  });

  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.id === 'login-form') {
      event.preventDefault();
      submitLogin(form);
    } else if (form.id === 'password-change-form') {
      event.preventDefault();
      submitPasswordChange(form);
    } else if (form.id === 'user-form') {
      event.preventDefault();
      submitUser(form);
    } else if (form.id === 'invite-form') {
      event.preventDefault();
      submitInvitation(form);
    } else if (form.id === 'invite-accept-form') {
      event.preventDefault();
      submitInvitationAccept(form);
    } else if (form.id === 'task-form') {
      event.preventDefault();
      handleTaskSubmit(form);
    } else if (form.id === 'project-form') {
      event.preventDefault();
      handleProjectSubmit(form);
    } else if (form.id === 'activity-form') {
      event.preventDefault();
      handleActivitySubmit(form);
    } else if (form.id === 'asset-form') {
      event.preventDefault();
      handleAssetSubmit(form);
    } else if (form.id === 'report-form') {
      event.preventDefault();
      const data = new FormData(form);
      const start = String(data.get('start') || '');
      const end = String(data.get('end') || '');
      if (!parseISO(start) || !parseISO(end)) return toast('Choose a valid start and end date.', 'error');
      if (start > end) return toast('The start date must be on or before the end date.', 'error');
      reportStart = start;
      reportEnd = end;
      reportProjectFilter = String(data.get('projectId') || 'all');
      reportResult = buildReport(reportStart, reportEnd, reportProjectFilter);
      render();
    }
  });

  document.addEventListener('change', event => {
    const target = event.target;
    if (target.id === 'status-alert-threshold') {
      updateAlertThreshold(target.value);
    } else if (target.id === 'activity-project') {
      const taskSelect = $('#activity-task');
      if (taskSelect) taskSelect.innerHTML = taskOptions(target.value, '');
    } else if (target.id === 'checklist-project') {
      checklistProjectFilter = target.value;
      render();
    } else if (target.id === 'inventory-project') {
      inventoryProjectFilter = target.value;
      render();
    } else if (target.id === 'timeline-project') {
      timelineProject = target.value;
      render();
    } else if (target.id === 'timeline-from' || target.id === 'timeline-to') {
      const from = $('#timeline-from')?.value || timelineFrom;
      const to = $('#timeline-to')?.value || timelineTo;
      if (from && to && from > to) {
        toast('The start date must be on or before the end date.', 'error');
        return;
      }
      timelineFrom = from;
      timelineTo = to;
      render();
    }
  });

  document.addEventListener('input', event => {
    const target = event.target;
    if (target.id === 'task-search') {
      checklistSearch = target.value;
      render();
      const next = $('#task-search');
      if (next) {
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      }
    } else if (target.id === 'asset-search') {
      inventorySearch = target.value;
      render();
      const next = $('#asset-search');
      if (next) {
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      }
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if ($('#modal-root').innerHTML) $('#modal-root').innerHTML = '';
      else closeSidebar();
    }
  });

  $('#menu-toggle').addEventListener('click', () => {
    $('#sidebar').classList.toggle('is-open');
    $('#mobile-scrim').classList.toggle('is-open');
  });
  $('#mobile-scrim').addEventListener('click', closeSidebar);
  fillStaticIcons();
  initializeAuth();
})();
