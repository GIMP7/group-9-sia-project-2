// Signed-in account, student profile, LMS connection, appearance (light/dark),
// app/notification toggles and the LMS activity feed. Saved to AsyncStorage;
// screens read it with useSettings().

import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStore, useStore } from './createStore';
import { DEFAULT_COURSES } from '../data/courses';

const SETTINGS_KEY = 'acadvault:settings';
const MAX_ACTIVITY = 20;

function defaults(now = Date.now()) {
  return {
    // null until the student signs in on the Welcome screen.
    // { provider: 'google' | 'guest', signedInAt }
    account: null,
    // name / email / photo come from Google; program and year are set in Account.
    profile: { name: '', email: '', photo: null, program: '', year: null },
    appearance: 'light', // 'light' | 'dark'
    // the student's own course tags (Account > My Courses): [{ id, tag, name }]
    courses: DEFAULT_COURSES,
    lms: { provider: 'Canvas LMS', connected: true },
    toggles: {
      autoSync: true,
      wifiOnlyVideo: false,
      offlineCache: true,
      lmsAlerts: true,
      uploadNotices: true,
    },
    // type: 'file' (indigo dot) | 'lms' (green dot)
    activity: [],
    lastSeenActivityAt: null,
  };
}

const settings = createStore({ ready: false, ...defaults() });
let loading = null;

function save() {
  const { ready, ...data } = settings.get();
  return AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(data)).catch(() => {});
}

function change(fn) {
  settings.set(fn);
  return save();
}

export function loadSettings() {
  if (!loading) {
    loading = (async () => {
      const base = defaults();
      let saved = null;
      try {
        saved = JSON.parse((await AsyncStorage.getItem(SETTINGS_KEY)) ?? 'null');
      } catch {
        saved = null;
      }
      settings.set({
        ...base,
        ...saved,
        profile: { ...base.profile, ...saved?.profile },
        lms: { ...base.lms, ...saved?.lms },
        toggles: { ...base.toggles, ...saved?.toggles },
        ready: true,
      });
      if (!saved) await save();
    })();
  }
  return loading;
}

export function useSettings() {
  useEffect(() => {
    loadSettings();
  }, []);
  return useStore(settings);
}

export function getSettings() {
  return settings.get();
}

export function updateProfile(patch) {
  return change((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
}

export function setAppearance(appearance) {
  return change((s) => ({ ...s, appearance }));
}

// After Google sign-in: use the Google name, email and photo for the profile.
export function signInWithGoogle({ name, email, photo }) {
  return change((s) => ({
    ...s,
    account: { provider: 'google', signedInAt: new Date().toISOString() },
    profile: { ...s.profile, name: name || email || 'Student', email: email || '', photo: photo || null },
  }));
}

// No account: the student can type their details in Account > Edit details.
export function continueAsGuest() {
  return change((s) => ({
    ...s,
    account: { provider: 'guest', signedInAt: new Date().toISOString() },
    profile: { ...s.profile, name: 'Guest', email: '', photo: null },
  }));
}

// Back to the Welcome screen. Uploaded files stay on this device.
export function signOut() {
  return change((s) => ({ ...s, account: null, profile: { ...s.profile, name: '', email: '', photo: null } }));
}

// ---- courses (renaming also re-tags files: use storage/courseActions.js) ----

export function addCourse({ tag, name }) {
  const course = { id: `c-${Date.now()}`, tag, name };
  return change((s) => ({ ...s, courses: [...s.courses, course] })).then(() => course);
}

export function updateCourse(id, { tag, name }) {
  return change((s) => ({ ...s, courses: s.courses.map((c) => (c.id === id ? { ...c, tag, name } : c)) }));
}

export function deleteCourse(id) {
  return change((s) => ({ ...s, courses: s.courses.filter((c) => c.id !== id) }));
}

export function setToggle(key, value) {
  return change((s) => ({ ...s, toggles: { ...s.toggles, [key]: value } }));
}

export function logActivity({ type = 'file', text }) {
  const item = { id: `${Date.now()}`, type, text, at: new Date().toISOString() };
  return change((s) => ({ ...s, activity: [item, ...s.activity].slice(0, MAX_ACTIVITY) }));
}

export function markActivitySeen() {
  return change((s) => ({ ...s, lastSeenActivityAt: new Date().toISOString() }));
}

// Red dot on the bell: new activity since the feed was last viewed (and alerts are on).
export function hasUnread(state) {
  if (!state.toggles.lmsAlerts) return false;
  const seen = state.lastSeenActivityAt ?? '';
  return state.activity.some((a) => a.at > seen);
}

// "Hello, Alex" from "Alex Rivera"
export function firstName(name = '') {
  return name.trim().split(/\s+/)[0] || 'there';
}

// "Alex Rivera" -> "AR"
export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
}

// "B.S. Computer Science" -> "B.S. CS"
export function shortProgram(program = '') {
  const match = program.trim().match(/^(\S+\.)\s+(.+)$/); // degree prefix like "B.S."
  const degree = match ? `${match[1]} ` : '';
  const field = match ? match[2] : program.trim();
  const words = field.split(/\s+/).filter((w) => /^[A-Z]/.test(w));
  return words.length > 1 ? `${degree}${words.map((w) => w[0]).join('')}` : `${degree}${field}`;
}
