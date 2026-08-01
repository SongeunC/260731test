/**
 * Authentication Module
 * Manages Teacher & Student Auth, User Roles, and Sessions.
 */

const LOCAL_STORAGE_USERS_KEY = 'classroom_users_db';
const LOCAL_STORAGE_SESSION_KEY = 'classroom_current_session';

// Pre-seeded demo accounts for instant testing
const DEFAULT_USERS = [
  {
    uid: 'demo-teacher-01',
    name: '김은정 교사',
    email: 'teacher@school.kr',
    password: '123456',
    role: 'teacher',
    grade: '3학년 1반 담임'
  },
  {
    uid: 'demo-student-01',
    name: '이민준 학생',
    email: 'student@school.kr',
    password: '123456',
    role: 'student',
    grade: '3학년 1반',
    number: 7
  }
];

// Initialize mock user DB
function getUsersDB() {
  const data = localStorage.getItem(LOCAL_STORAGE_USERS_KEY);
  if (!data) {
    localStorage.setItem(LOCAL_STORAGE_USERS_KEY, JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return DEFAULT_USERS;
  }
}

function saveUsersDB(users) {
  localStorage.setItem(LOCAL_STORAGE_USERS_KEY, JSON.stringify(users));
}

// Current Auth State
let currentUser = null;

export function getCurrentUser() {
  if (!currentUser) {
    const sessionData = localStorage.getItem(LOCAL_STORAGE_SESSION_KEY);
    if (sessionData) {
      try {
        currentUser = JSON.parse(sessionData);
      } catch (e) {
        currentUser = null;
      }
    }
  }
  return currentUser;
}

/**
 * Login function
 */
export async function loginUser(email, password) {
  const users = getUsersDB();
  const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  
  if (!found) {
    throw new Error('이메일 또는 비밀번호가 올바르지 않습니다.');
  }

  currentUser = {
    uid: found.uid,
    name: found.name,
    email: found.email,
    role: found.role,
    grade: found.grade || '3학년 1반',
    number: found.number || null
  };

  localStorage.setItem(LOCAL_STORAGE_SESSION_KEY, JSON.stringify(currentUser));
  notifyAuthStateChanged();
  return currentUser;
}

/**
 * Student Sign Up
 */
export async function signUpStudent({ name, grade, number, email, password }) {
  const users = getUsersDB();
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('이미 등록된 이메일 주소입니다.');
  }

  const newUser = {
    uid: 'std_' + Date.now(),
    name,
    email,
    password,
    role: 'student',
    grade,
    number: parseInt(number, 10)
  };

  users.push(newUser);
  saveUsersDB(users);

  // Auto login
  return loginUser(email, password);
}

/**
 * Teacher Sign Up
 */
export async function signUpTeacher({ name, code, email, password }) {
  if (code.trim() !== 'TEACHER2026') {
    throw new Error('교사 인증 코드가 올바르지 않습니다. (기본 코드: TEACHER2026)');
  }

  const users = getUsersDB();
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('이미 등록된 이메일 주소입니다.');
  }

  const newUser = {
    uid: 'tch_' + Date.now(),
    name,
    email,
    password,
    role: 'teacher',
    grade: '3학년 1반 담임'
  };

  users.push(newUser);
  saveUsersDB(users);

  // Auto login
  return loginUser(email, password);
}

/**
 * Logout function
 */
export function logoutUser() {
  currentUser = null;
  localStorage.removeItem(LOCAL_STORAGE_SESSION_KEY);
  notifyAuthStateChanged();
}

/**
 * Listeners for auth state changes
 */
const authListeners = [];

export function onAuthStateChanged(callback) {
  authListeners.push(callback);
  callback(getCurrentUser());
}

function notifyAuthStateChanged() {
  const user = getCurrentUser();
  authListeners.forEach(cb => cb(user));
}

/**
 * Render Header User Area
 */
export function renderUserArea(containerEl) {
  const user = getCurrentUser();

  if (!user) {
    containerEl.innerHTML = `
      <button class="btn btn-outline" id="open-auth-btn">🔑 로그인 / 회원가입</button>
    `;
    return;
  }

  const avatarChar = user.name ? user.name.charAt(0) : '👤';
  const roleLabel = user.role === 'teacher' ? '👩‍🏫 교사' : `🎒 학생 (${user.number ? user.number + '번' : ''})`;

  containerEl.innerHTML = `
    <div class="user-profile-badge">
      <div class="user-avatar">${avatarChar}</div>
      <div class="user-details">
        <span class="user-name-text">${user.name}</span>
        <span class="user-role-tag">${roleLabel}</span>
      </div>
    </div>
    <button class="btn btn-outline" id="logout-btn">로그아웃</button>
  `;
}
