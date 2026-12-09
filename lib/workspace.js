'use strict';

const { HttpError } = require('./errors');

const PROJECT_STATUSES = new Set(['active', 'planning', 'on-hold', 'complete']);
const TASK_STATUSES = new Set(['todo', 'in-progress', 'blocked', 'done']);
const PRIORITIES = new Set(['low', 'medium', 'high', 'critical']);
const CRITICALITIES = new Set(['Low', 'Medium', 'High', 'Critical']);
const PROJECT_KINDS = new Set(['Vulnerability assessment', 'Penetration test', 'OS hardening', 'Project coordination', 'Other']);
const COLORS = new Set(['teal', 'blue', 'amber', 'violet', 'coral']);
const ENVIRONMENTS = new Set(['Production', 'Staging', 'Development', 'Internal', 'Cloud']);
const ASSET_TYPES = new Set(['Domain / host', 'Web application', 'Server', 'Virtual machine', 'Network range', 'Cloud resource', 'Business service', 'Other']);
const ACTIVITY_CATEGORIES = new Set(['Assessment', 'Validation', 'Hardening', 'Coordination', 'Reporting', 'Other']);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/;

function emptyWorkspace() {
  return { version: 1, settings: { staleAfterDays: 7 }, projects: [], tasks: [], activities: [], assets: [] };
}

function fail(message, status = 400, code = 'invalid_workspace') {
  throw new HttpError(status, message, code);
}

function cleanText(value, field, max, required = false) {
  if (value == null && !required) return '';
  if (typeof value !== 'string') fail(`${field} must be text.`);
  const normalized = value.trim();
  if (required && !normalized) fail(`${field} is required.`);
  if (normalized.length > max) fail(`${field} is too long.`);
  return normalized;
}

function cleanId(value, field, required = true) {
  if (!required && (value == null || value === '')) return '';
  if (typeof value !== 'string' || !ID_RE.test(value)) fail(`${field} is invalid.`);
  return value;
}

function cleanDate(value, field, required = false) {
  if (!required && (value == null || value === '')) return '';
  if (typeof value !== 'string' || !DATE_RE.test(value)) fail(`${field} must be a valid date.`);
  const date = new Date(`${value}T12:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) fail(`${field} must be a valid date.`);
  return value;
}

function cleanEnum(value, allowed, fallback, field) {
  const normalized = typeof value === 'string' ? value : fallback;
  if (!allowed.has(normalized)) fail(`${field} is invalid.`);
  return normalized;
}

function cleanList(value, field, maxItems) {
  if (!Array.isArray(value)) fail(`${field} must be a list.`);
  if (value.length > maxItems) fail(`${field} contains too many entries.`, 413, 'payload_too_large');
  return value;
}

function duplicateCheck(items, field) {
  const ids = new Set();
  for (const item of items) {
    if (ids.has(item.id)) fail(`${field} contains duplicate identifiers.`);
    ids.add(item.id);
  }
}

function sanitizeProject(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) fail('Project entry is invalid.');
  const startDate = cleanDate(item.startDate, 'Project start date', true);
  const dueDate = cleanDate(item.dueDate, 'Project target date');
  if (dueDate && dueDate < startDate) fail('Project target date cannot precede its start date.');
  return {
    id: cleanId(item.id, 'Project id'),
    name: cleanText(item.name, 'Project name', 120, true),
    client: cleanText(item.client, 'Client/team', 120),
    kind: cleanEnum(item.kind, PROJECT_KINDS, 'Other', 'Project type'),
    status: cleanEnum(item.status, PROJECT_STATUSES, 'active', 'Project status'),
    color: cleanEnum(item.color, COLORS, 'teal', 'Project color'),
    startDate,
    dueDate,
    statusSince: cleanDate(item.statusSince, 'Project status date', true),
    description: cleanText(item.description, 'Project description', 500)
  };
}

function sanitizeTask(item, projectIds) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) fail('Task entry is invalid.');
  const projectId = cleanId(item.projectId, 'Task project id');
  if (!projectIds.has(projectId)) fail('Task refers to a project that does not exist.');
  const startDate = cleanDate(item.startDate, 'Task start date');
  const dueDate = cleanDate(item.dueDate, 'Task due date');
  if (startDate && dueDate && dueDate < startDate) fail('Task due date cannot precede its start date.');
  const status = cleanEnum(item.status, TASK_STATUSES, 'todo', 'Task status');
  const completedAt = cleanDate(item.completedAt, 'Task completion date');
  return {
    id: cleanId(item.id, 'Task id'),
    projectId,
    title: cleanText(item.title, 'Task title', 120, true),
    status,
    priority: cleanEnum(item.priority, PRIORITIES, 'medium', 'Task priority'),
    startDate,
    dueDate,
    description: cleanText(item.description, 'Task description', 500),
    completedAt: status === 'done' ? (completedAt || new Date().toISOString().slice(0, 10)) : null
  };
}

function sanitizeAsset(item, projectIds) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) fail('Asset entry is invalid.');
  const projectId = cleanId(item.projectId, 'Asset project id', false);
  if (projectId && !projectIds.has(projectId)) fail('Asset refers to a project that does not exist.');
  return {
    id: cleanId(item.id, 'Asset id'),
    name: cleanText(item.name, 'Asset name', 150, true),
    type: cleanEnum(item.type, ASSET_TYPES, 'Other', 'Asset type'),
    environment: cleanEnum(item.environment, ENVIRONMENTS, 'Internal', 'Asset environment'),
    criticality: cleanEnum(item.criticality, CRITICALITIES, 'Medium', 'Asset criticality'),
    owner: cleanText(item.owner, 'Asset owner', 100),
    projectId,
    lastReviewed: cleanDate(item.lastReviewed, 'Asset review date'),
    notes: cleanText(item.notes, 'Asset notes', 400)
  };
}

function sanitizeActivity(item, projectIds, tasksById, createdBy) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) fail('Activity entry is invalid.');
  const projectId = cleanId(item.projectId, 'Activity project id');
  if (!projectIds.has(projectId)) fail('Activity refers to a project that does not exist.');
  const taskId = cleanId(item.taskId, 'Activity task id', false);
  const task = taskId ? tasksById.get(taskId) : null;
  if (taskId && (!task || task.projectId !== projectId)) fail('Activity refers to a task outside its project.');
  const date = cleanDate(item.date, 'Activity date', true);
  const time = item.time == null || item.time === '' ? '' : String(item.time);
  if (time && !TIME_RE.test(time)) fail('Activity time is invalid.');
  const hours = Number(item.hours);
  if (!Number.isFinite(hours) || hours < 0.25 || hours > 24) fail('Activity duration must be between 0.25 and 24 hours.');
  return {
    id: cleanId(item.id, 'Activity id'),
    projectId,
    taskId,
    taskTitle: task ? task.title : cleanText(item.taskTitle, 'Task title', 120),
    date,
    time,
    hours,
    category: cleanEnum(item.category, ACTIVITY_CATEGORIES, 'Other', 'Activity category'),
    summary: cleanText(item.summary, 'Activity summary', 400, true),
    createdBy
  };
}

function normalizeWorkspace(input, actor, existingData) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) fail('Workspace payload is invalid.');
  if (Buffer.byteLength(JSON.stringify(input), 'utf8') > 1024 * 1024) fail('Workspace payload is too large.', 413, 'payload_too_large');
  const admin = actor.role === 'admin';
  const previous = existingData || emptyWorkspace();
  const projectSource = admin ? cleanList(input.projects, 'Projects', 500) : previous.projects;
  const projects = projectSource.map(sanitizeProject);
  duplicateCheck(projects, 'Projects');
  const projectIds = new Set(projects.map(project => project.id));

  const taskSource = cleanList(input.tasks, 'Tasks', 5000);
  const tasks = taskSource.map(task => sanitizeTask(task, projectIds));
  duplicateCheck(tasks, 'Tasks');
  const tasksById = new Map(tasks.map(task => [task.id, task]));
  if (!admin) {
    const incoming = new Set(tasks.map(task => task.id));
    for (const oldTask of previous.tasks || []) {
      if (!incoming.has(oldTask.id)) fail('Normal users cannot delete checklist items.', 403, 'forbidden');
    }
  }

  const assetSource = admin ? cleanList(input.assets, 'Assets', 5000) : previous.assets;
  const assets = assetSource.map(asset => sanitizeAsset(asset, projectIds));
  duplicateCheck(assets, 'Assets');

  const incomingActivities = cleanList(input.activities, 'Activities', 10000);
  duplicateCheck(incomingActivities.map(item => ({ id: cleanId(item.id, 'Activity id') })), 'Activities');
  const previousActivities = Array.isArray(previous.activities) ? previous.activities : [];
  const previousById = new Map(previousActivities.map(item => [item.id, item]));
  let activities;
  if (admin) {
    activities = incomingActivities.map(item => {
      const old = previousById.get(item.id);
      return sanitizeActivity(item, projectIds, tasksById, old?.createdBy || actor.id);
    });
  } else {
    const incomingById = new Map(incomingActivities.map(item => [item.id, item]));
    const merged = new Map();
    for (const old of previousActivities) {
      const incoming = incomingById.get(old.id);
      if (!incoming || old.createdBy !== actor.id) {
        merged.set(old.id, old);
        continue;
      }
      merged.set(old.id, sanitizeActivity(incoming, projectIds, tasksById, actor.id));
    }
    for (const item of incomingActivities) {
      if (previousById.has(item.id)) continue;
      merged.set(item.id, sanitizeActivity(item, projectIds, tasksById, actor.id));
    }
    activities = Array.from(merged.values());
  }
  duplicateCheck(activities, 'Activities');

  let settings = previous.settings || { staleAfterDays: 7 };
  if (admin) {
    const threshold = Number(input.settings?.staleAfterDays);
    if (![3, 7, 14, 30].includes(threshold)) fail('Status alert threshold is invalid.');
    settings = { staleAfterDays: threshold };
  }

  return { version: 1, settings, projects, tasks, activities, assets };
}

module.exports = { emptyWorkspace, normalizeWorkspace };
