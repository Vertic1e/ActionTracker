/* ActionTracker — private, browser-local security work tracker. */
(() => {
  'use strict';

  const STORAGE_KEY = 'actiontracker.workspace.v1';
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

  function makeSeedData() {
    const today = localISO();
    return {
      version: 1,
      settings: { staleAfterDays: 7 },
      projects: [
        {
          id: 'project-perimeter', name: 'External perimeter review', client: 'Orion Retail Group · External scope',
          kind: 'Penetration test', status: 'active', color: 'teal', startDate: dateOffset(-12), dueDate: dateOffset(5), statusSince: dateOffset(-4),
          description: 'Validate exposed services and web gateway controls across the approved external scope.'
        },
        {
          id: 'project-hardening', name: 'Linux server hardening', client: 'Core infrastructure',
          kind: 'OS hardening', status: 'active', color: 'blue', startDate: dateOffset(-8), dueDate: dateOffset(8), statusSince: dateOffset(-2),
          description: 'Review baseline alignment, privileged access, and documented configuration exceptions.'
        },
        {
          id: 'project-vuln', name: 'Vulnerability management uplift', client: 'Security governance',
          kind: 'Vulnerability assessment', status: 'planning', color: 'violet', startDate: dateOffset(-5), dueDate: dateOffset(14), statusSince: dateOffset(-9),
          description: 'Triage findings, confirm ownership, and coordinate risk-based remediation tracking.'
        }
      ],
      tasks: [
        { id: 'task-services', projectId: 'project-perimeter', title: 'Validate externally exposed services', status: 'in-progress', priority: 'high', dueDate: dateOffset(1), description: 'Recheck the approved perimeter and record any exposure changes with reproducible evidence.', completedAt: null },
        { id: 'task-gateway', projectId: 'project-perimeter', title: 'Verify web gateway findings', status: 'todo', priority: 'high', dueDate: dateOffset(2), description: 'Confirm the reported control gaps and capture concise retest evidence.', completedAt: null },
        { id: 'task-evidence', projectId: 'project-perimeter', title: 'Consolidate evidence and remediation notes', status: 'todo', priority: 'medium', dueDate: dateOffset(5), description: 'Prepare finding references, impact statements, and remediation owners for review.', completedAt: null },
        { id: 'task-readout', projectId: 'project-perimeter', title: 'Finalize assessment checkpoint notes', status: 'done', priority: 'low', dueDate: dateOffset(-2), description: 'Share checkpoint decisions and confirm the next assessment milestone.', completedAt: dateOffset(-2) },
        { id: 'task-cis', projectId: 'project-hardening', title: 'Review CIS benchmark alignment', status: 'in-progress', priority: 'medium', dueDate: dateOffset(4), description: 'Compare current Linux configuration against the agreed baseline and document exceptions.', completedAt: null },
        { id: 'task-ssh', projectId: 'project-hardening', title: 'Validate SSH and privileged access controls', status: 'todo', priority: 'high', dueDate: dateOffset(6), description: 'Review approved access paths, privileged groups, and key configuration settings.', completedAt: null },
        { id: 'task-tls-exception', projectId: 'project-hardening', title: 'Confirm legacy TLS exception owner', status: 'blocked', priority: 'medium', dueDate: dateOffset(3), description: 'Waiting on the service owner to confirm the exception rationale and expiry date.', completedAt: null },
        { id: 'task-ownership', projectId: 'project-vuln', title: 'Review asset ownership gaps', status: 'todo', priority: 'low', dueDate: dateOffset(9), description: 'Assign accountable owners to the remaining in-scope assets.', completedAt: null },
        { id: 'task-risk', projectId: 'project-vuln', title: 'Map priority findings to remediation owners', status: 'in-progress', priority: 'medium', dueDate: dateOffset(6), description: 'Coordinate findings, risk acceptance, and target dates with delivery teams.', completedAt: null }
      ],
      activities: [
        { id: 'activity-a1', projectId: 'project-perimeter', taskId: 'task-services', taskTitle: 'Validate externally exposed services', date: today, time: '10:20', hours: 1.25, category: 'Validation', summary: 'Rechecked exposed management endpoints after the latest control changes.' },
        { id: 'activity-a2', projectId: 'project-vuln', taskId: 'task-risk', taskTitle: 'Map priority findings to remediation owners', date: today, time: '09:05', hours: 0.75, category: 'Coordination', summary: 'Aligned remediation owners and target dates during the vulnerability review.' },
        { id: 'activity-a3', projectId: 'project-perimeter', taskId: 'task-services', taskTitle: 'Validate externally exposed services', date: dateOffset(-1), time: '15:10', hours: 1.5, category: 'Assessment', summary: 'Validated TLS configuration against the current perimeter baseline.' },
        { id: 'activity-a4', projectId: 'project-perimeter', taskId: 'task-gateway', taskTitle: 'Verify web gateway findings', date: dateOffset(-1), time: '11:20', hours: 2, category: 'Assessment', summary: 'Reviewed authenticated routes and captured reproducible evidence for the gateway findings.' },
        { id: 'activity-a5', projectId: 'project-hardening', taskId: 'task-cis', taskTitle: 'Review CIS benchmark alignment', date: dateOffset(-2), time: '15:30', hours: 1.25, category: 'Hardening', summary: 'Compared SSH daemon settings against the agreed baseline and documented exceptions.' },
        { id: 'activity-a6', projectId: 'project-vuln', taskId: 'task-risk', taskTitle: 'Map priority findings to remediation owners', date: dateOffset(-3), time: '13:15', hours: 0.75, category: 'Reporting', summary: 'Updated risk notes and mapped priority findings to remediation owners.' },
        { id: 'activity-a7', projectId: 'project-perimeter', taskId: 'task-services', taskTitle: 'Validate externally exposed services', date: dateOffset(-4), time: '10:30', hours: 1.5, category: 'Assessment', summary: 'Confirmed service exposure across the approved external ranges.' },
        { id: 'activity-a8', projectId: 'project-perimeter', taskId: 'task-evidence', taskTitle: 'Consolidate evidence and remediation notes', date: dateOffset(-6), time: '14:00', hours: 1, category: 'Coordination', summary: 'Held the assessment checkpoint and refreshed milestone dates.' },
        { id: 'activity-a9', projectId: 'project-hardening', taskId: 'task-cis', taskTitle: 'Review CIS benchmark alignment', date: dateOffset(-8), time: '09:40', hours: 1.5, category: 'Hardening', summary: 'Reviewed baseline scope and captured the first round of configuration evidence.' }
      ],
      assets: [
        { id: 'asset-1', name: 'edge-gw.orion.example', type: 'Domain / host', environment: 'Production', criticality: 'Critical', owner: 'Network security', lastReviewed: dateOffset(-1), projectId: 'project-perimeter', notes: 'Synthetic sample asset · approved external scope.' },
        { id: 'asset-2', name: 'portal.orion.example', type: 'Web application', environment: 'Production', criticality: 'High', owner: 'Digital platforms', lastReviewed: dateOffset(-3), projectId: 'project-perimeter', notes: 'Synthetic sample asset · authenticated assessment.' },
        { id: 'asset-3', name: '192.0.2.44', type: 'Server', environment: 'Staging', criticality: 'High', owner: 'Platform engineering', lastReviewed: dateOffset(-5), projectId: 'project-hardening', notes: 'Documentation-range IP reserved for examples.' },
        { id: 'asset-4', name: 'build-agent-03', type: 'Virtual machine', environment: 'Internal', criticality: 'Medium', owner: 'Developer experience', lastReviewed: dateOffset(-7), projectId: 'project-hardening', notes: 'Sample asset for baseline and privileged access review.' },
        { id: 'asset-5', name: '198.51.100.0/24', type: 'Network range', environment: 'Production', criticality: 'High', owner: 'Network security', lastReviewed: dateOffset(-2), projectId: 'project-perimeter', notes: 'Documentation-range CIDR reserved for examples.' },
        { id: 'asset-6', name: 'vuln-mgmt-workflow', type: 'Business service', environment: 'Internal', criticality: 'Medium', owner: 'Security governance', lastReviewed: dateOffset(-4), projectId: 'project-vuln', notes: 'Sample inventory entry for ownership coordination.' }
      ]
    };
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return makeSeedData();
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1 && ['projects', 'tasks', 'activities', 'assets'].every(key => Array.isArray(parsed[key]))) {
        parsed.settings = { staleAfterDays: 7, ...(parsed.settings || {}) };
        parsed.projects.forEach(project => { if (!project.statusSince) project.statusSince = project.startDate || localISO(); });
        parsed.tasks.forEach(task => { if (typeof task.startDate !== 'string') task.startDate = ''; });
        return parsed;
      }
    } catch (error) {
      console.warn('ActionTracker could not read its local workspace; loading sample data.', error);
    }
    return makeSeedData();
  }

  function loadSession() {
    try {
      const saved = JSON.parse(sessionStorage.getItem('actiontracker.session') || 'null');
      if (saved && ['normal', 'admin'].includes(saved.role) && typeof saved.email === 'string') return saved;
    } catch (error) {
      console.warn('ActionTracker could not read the local demo session.', error);
    }
    return null;
  }

  let db = loadData();
  const DEMO_ACCOUNTS = {
    normal: { email: 'user@actiontracker.local', password: 'User123!', name: 'Security user' },
    admin: { email: 'admin@actiontracker.local', password: 'Admin123!', name: 'Workspace admin' }
  };
  let currentUser = loadSession();
  let selectedLoginRole = 'normal';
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

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (error) {
      console.error('ActionTracker could not save this workspace.', error);
      toast('Unable to save in this browser. Check available storage.', 'error');
    }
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
    if (!currentUser) {
      appShell?.classList.add('is-hidden');
      if (loginScreen) {
        loginScreen.classList.remove('is-hidden');
        loginScreen.innerHTML = renderLogin();
        fillStaticIcons(loginScreen);
      }
      return;
    }
    loginScreen?.classList.add('is-hidden');
    appShell?.classList.remove('is-hidden');
    const pageTitles = { dashboard: 'Overview', projects: 'Projects', timeline: 'Timeline', checklist: 'Checklist', inventory: 'Inventory', reports: 'Reports' };
    const title = pageTitles[currentPage] || 'Overview';
    const crumb = $('#breadcrumb-current');
    if (crumb) crumb.textContent = title;
    $$('.nav-link').forEach(link => link.classList.toggle('is-active', link.dataset.page === currentPage));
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
      reports: renderReports
    };
    page.innerHTML = (views[currentPage] || renderDashboard)();
    fillStaticIcons(page);
  }

  function renderLogin() {
    const normalSelected = selectedLoginRole === 'normal';
    return `<div class="login-visual"><div class="login-brand"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M16 3.5 27 8v7.2c0 7.1-4.4 11.6-11 14.1C10.4 26.8 5 22.3 5 15.2V8l11-4.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m11.5 16.2 3 3 6-6.3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="login-brand-copy"><strong>ActionTracker</strong><small>SECURITY PROJECT OFFICE</small></span></div><div class="login-visual-copy"><span class="login-overline">Plan. Assess. Deliver.</span><h1>Bring every security engagement into focus.</h1><p>A calm, practical workspace for project plans, assessment activity, and the follow-through that turns findings into progress.</p><div class="login-feature-list"><div class="login-feature"><span class="login-feature-icon">${icon('timeline', 13)}</span>See schedules and task windows on the project Gantt</div><div class="login-feature"><span class="login-feature-icon">${icon('alert', 13)}</span>Catch engagements that have stopped moving</div><div class="login-feature"><span class="login-feature-icon">${icon('report', 13)}</span>Summarize activity by project and task</div></div></div><div class="login-footer"><span>ActionTracker workspace</span><span>Local prototype · preview access</span></div></div>
      <div class="login-panel"><section class="login-card"><header class="login-card-heading"><p class="login-card-eyebrow">WELCOME BACK</p><h2>Sign in to your workspace</h2><p>Choose a demo role to preview the project-management experience.</p></header>
        <span class="login-role-label">Sign in as</span><div class="login-role-options" role="radiogroup" aria-label="Choose a role">
          <button type="button" class="login-role-option ${normalSelected ? 'is-selected' : ''}" data-action="select-login-role" data-role="normal" role="radio" aria-checked="${normalSelected}"><span class="login-role-radio">${normalSelected ? icon('check', 10) : ''}</span><span class="login-role-text"><strong>Normal user</strong><small>Update checklists &amp; log work</small></span></button>
          <button type="button" class="login-role-option ${!normalSelected ? 'is-selected' : ''}" data-action="select-login-role" data-role="admin" role="radio" aria-checked="${!normalSelected}"><span class="login-role-radio">${!normalSelected ? icon('check', 10) : ''}</span><span class="login-role-text"><strong>Admin</strong><small>Manage workspace setup</small></span></button>
        </div>
        <form class="login-form" id="login-form"><div class="login-field"><label for="login-email">Email address</label><input id="login-email" name="email" type="email" autocomplete="username" placeholder="name@company.com" required></div><div class="login-field"><label for="login-password">Password</label><input id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div><div class="login-error" id="login-error" role="alert"></div><button class="button button-primary login-submit" type="submit">Sign in ${icon('arrow', 15)}</button></form>
        <div class="login-divider">PREVIEW ACCOUNTS</div><div class="demo-accounts"><button class="demo-account" type="button" data-action="fill-demo" data-role="normal"><span class="demo-account-copy"><strong>Normal user · user@actiontracker.local</strong><small>Password: User123!</small></span><span>Fill</span></button><button class="demo-account" type="button" data-action="fill-demo" data-role="admin"><span class="demo-account-copy"><strong>Admin · admin@actiontracker.local</strong><small>Password: Admin123!</small></span><span>Fill</span></button></div>
        <div class="login-disclaimer">${icon('info', 13)}<span>Preview authentication only. Roles are enforced in this browser UI, not on a server. Do not use these demo credentials or enter real client data; production deployment needs server-side authentication and authorization.</span></div>
      </section></div>`;
  }

  function setLoginRole(role) {
    if (!['normal', 'admin'].includes(role)) return;
    selectedLoginRole = role;
    $$('.login-role-option').forEach(option => {
      const selected = option.dataset.role === role;
      option.classList.toggle('is-selected', selected);
      option.setAttribute('aria-checked', String(selected));
      const radio = $('.login-role-radio', option);
      if (radio) radio.innerHTML = selected ? icon('check', 10) : '';
    });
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
    }).join('') : `<div class="empty-state"><div><span class="empty-state-icon">${icon('layers')}</span><h3>Start with a project</h3><p>Create your first security engagement to organize tasks and activity.</p><button class="button button-primary button-small" data-action="add-project">${icon('plus', 13)} New project</button></div></div>`;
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
        <div class="demo-note">${icon('info', 13)} Sample entries are included — edit or delete any record to make this yours.</div>
      </div>
      <div class="welcome-actions"><button class="button button-secondary" data-action="generate-weekly-report">${icon('report')} Weekly report</button><button class="button button-primary" data-action="add-task">${icon('plus')} Add task</button></div>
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
      : `<button class="button button-primary" data-action="add-task">${icon('plus')} Add task</button>`;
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
      return `<article class="timeline-entry"><time class="timeline-time">${escapeHTML(formatTime(activity.time))}</time><span class="timeline-node">${icon(activity.category === 'Hardening' ? 'server' : 'activity', 13)}</span><div class="timeline-entry-content"><h3>${escapeHTML(activity.summary)}</h3><p>${escapeHTML(project?.name || 'Unassigned project')}${task ? ` · ${escapeHTML(task.title)}` : (activity.taskTitle ? ` · ${escapeHTML(activity.taskTitle)}` : '')}</p><div class="timeline-entry-meta"><span>${escapeHTML(activity.category || 'Work log')}</span><span>·</span><span>${formatHours(activity.hours)} hours</span></div></div><div class="timeline-entry-action"><button class="icon-button" title="Edit work log" aria-label="Edit work log" data-action="edit-activity" data-id="${escapeHTML(activity.id)}">${icon('edit', 14)}</button>${isAdmin() ? `<button class="icon-button" title="Delete work log" aria-label="Delete work log" data-action="ask-delete" data-record-type="activity" data-id="${escapeHTML(activity.id)}">${icon('trash', 14)}</button>` : ''}</div></article>`;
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
      <div class="report-note" style="margin-top:13px">${icon('info', 14)} Sample inventory uses reserved example domains and documentation IP ranges. Replace them with your authorized scope; avoid storing credentials or secrets here.</div>`;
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

  function deleteRecord(type, id) {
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
    persist();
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

  function handleTaskSubmit(form) {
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
    persist();
    $('#modal-root').innerHTML = '';
    reportResult = null;
    render();
    toast(existing ? 'Checklist item updated.' : 'Task added to your checklist.');
  }

  function handleProjectSubmit(form) {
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
    persist();
    $('#modal-root').innerHTML = '';
    reportResult = null;
    render();
    toast(existing ? 'Project details updated.' : 'Project created.');
  }

  function handleActivitySubmit(form) {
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
    const activity = {
      id: existing?.id || newId('activity'),
      projectId,
      taskId: linkedTask?.id || '',
      taskTitle: linkedTask?.title || '',
      date,
      time: String(data.get('time') || ''),
      hours,
      category: String(data.get('category') || 'Assessment'),
      summary
    };
    if (existing) db.activities[db.activities.findIndex(item => item.id === id)] = activity;
    else db.activities.push(activity);
    persist();
    $('#modal-root').innerHTML = '';
    reportResult = null;
    render();
    toast(existing ? 'Work log updated.' : 'Activity added to your timeline.');
  }

  function handleAssetSubmit(form) {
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
    persist();
    $('#modal-root').innerHTML = '';
    render();
    toast(existing ? 'Inventory item updated.' : 'Asset added to inventory.');
  }

  function setTaskStatus(id, status) {
    const task = taskById(id);
    if (!task) return;
    task.status = status;
    task.completedAt = status === 'done' ? (task.completedAt || localISO()) : null;
    persist();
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
    lines.push('---', '_Generated by ActionTracker. Workspace data is stored locally in the browser._');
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
    if (!['dashboard', 'projects', 'timeline', 'checklist', 'inventory', 'reports'].includes(page)) return;
    currentPage = page;
    closeSidebar();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    if (action === 'select-login-role') { setLoginRole(actionElement.dataset.role); return; }
    if (action === 'fill-demo') {
      const role = actionElement.dataset.role;
      const account = DEMO_ACCOUNTS[role];
      if (account) {
        setLoginRole(role);
        $('#login-email').value = account.email;
        $('#login-password').value = account.password;
        $('#login-error')?.classList.remove('is-visible');
      }
      return;
    }
    if (action === 'logout') {
      try { sessionStorage.removeItem('actiontracker.session'); } catch (error) { /* session storage may be unavailable */ }
      currentUser = null;
      $('#modal-root').innerHTML = '';
      render();
      return;
    }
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
      const data = new FormData(form);
      const email = String(data.get('email') || '').trim().toLowerCase();
      const password = String(data.get('password') || '');
      const account = DEMO_ACCOUNTS[selectedLoginRole];
      if (!account || email !== account.email || password !== account.password) {
        const error = $('#login-error');
        error.textContent = `Those preview credentials do not match the ${selectedLoginRole === 'admin' ? 'Admin' : 'Normal user'} role.`;
        error.classList.add('is-visible');
        return;
      }
      currentUser = { email: account.email, role: selectedLoginRole, name: account.name };
      try { sessionStorage.setItem('actiontracker.session', JSON.stringify(currentUser)); } catch (storageError) { /* session remains available in memory */ }
      currentPage = 'dashboard';
      render();
      toast(`Signed in as ${selectedLoginRole === 'admin' ? 'Admin' : 'Normal user'}.`);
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
      if (!isAdmin()) return toast('Only an admin can change the status-alert threshold.', 'error');
      db.settings = { ...(db.settings || {}), staleAfterDays: Math.max(1, Number(target.value) || 7) };
      persist();
      render();
      toast(`Status alerts now trigger after ${staleAfterDays()} days.`);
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
  render();
})();
