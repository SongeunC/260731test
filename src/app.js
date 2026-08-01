/**
 * Main Application Module
 * Initializes tabs, event listeners, modals, and binds Auth & Board handlers.
 */

import { 
  onAuthStateChanged, 
  renderUserArea, 
  loginUser, 
  signUpStudent, 
  signUpTeacher, 
  logoutUser,
  getCurrentUser 
} from './auth.js';

import { 
  renderSupplyBoard, 
  addSupplyItem, 
  deleteSupplyItem, 
  toggleReadyStatus, 
  addComment,
  updateStats 
} from './supply-board.js';

import { 
  renderNoticeBoard, 
  addNotice, 
  deleteNotice 
} from './notice-board.js';

import { 
  isFirebaseConfigured, 
  getFirebaseConfig, 
  saveFirebaseConfig, 
  resetFirebaseConfig 
} from './firebase-config.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Check & Render Firebase System Status
  updateSystemStatusBadge();

  // 2. Tab Navigation
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTabId = btn.getAttribute('data-tab');

      navBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(t => t.classList.remove('active'));

      btn.classList.add('active');
      const targetEl = document.getElementById(targetTabId);
      if (targetEl) targetEl.classList.add('active');
    });
  });

  // 3. Render Initial Boards
  refreshAllUI();

  // 4. Auth State Listener
  onAuthStateChanged((user) => {
    const userActionArea = document.getElementById('user-action-area');
    if (userActionArea) {
      renderUserArea(userActionArea);
      bindUserAreaEvents();
    }

    // Toggle teacher-only buttons
    const teacherOnlyBtns = document.querySelectorAll('.teacher-only');
    teacherOnlyBtns.forEach(btn => {
      btn.style.display = (user && user.role === 'teacher') ? 'inline-flex' : 'none';
    });

    // Re-render boards with new user permissions
    refreshAllUI();
  });

  // 5. Modal Dialog Management (<dialog>)
  setupDialogModals();

  // 6. Bind Filters
  const subjectFilter = document.getElementById('supply-subject-filter');
  const statusFilter = document.getElementById('supply-status-filter');

  if (subjectFilter) {
    subjectFilter.addEventListener('change', () => refreshSupplyBoardUI());
  }
  if (statusFilter) {
    statusFilter.addEventListener('change', () => refreshSupplyBoardUI());
  }

  // 7. Form Handlers Setup
  setupFormHandlers();

  // 8. Event Delegation for Supply Card Interactions (Ready toggle, Comments, Delete)
  setupBoardInteractions();
});

/**
 * Update Status Badge
 */
function updateSystemStatusBadge() {
  const badgeEl = document.getElementById('system-status-badge');
  if (badgeEl) {
    if (isFirebaseConfigured()) {
      badgeEl.textContent = '🔥 파이어베이스(Firebase Firestore) 실시간 연동 중';
      badgeEl.style.background = 'rgba(16, 185, 129, 0.3)';
    } else {
      badgeEl.textContent = '🟢 스마트 데모 체험 모드 (파이어베이스 설정 가능)';
      badgeEl.style.background = 'rgba(255, 255, 255, 0.22)';
    }
  }
}

/**
 * Refresh All Boards & Stats
 */
function refreshAllUI() {
  refreshSupplyBoardUI();
  const noticeContainer = document.getElementById('notice-list-container');
  if (noticeContainer) renderNoticeBoard(noticeContainer);
  updateStats();
}

function refreshSupplyBoardUI() {
  const gridEl = document.getElementById('supply-list-grid');
  const subj = document.getElementById('supply-subject-filter')?.value || 'all';
  const stat = document.getElementById('supply-status-filter')?.value || 'all';
  if (gridEl) renderSupplyBoard(gridEl, subj, stat);
}

/**
 * Setup Dialog Modals
 */
function setupDialogModals() {
  // Close dialog buttons
  document.querySelectorAll('[data-close-dialog]').forEach(btn => {
    btn.addEventListener('click', () => {
      const dialogId = btn.getAttribute('data-close-dialog');
      const dialog = document.getElementById(dialogId);
      if (dialog && dialog.close) dialog.close();
    });
  });

  // Light dismiss (click backdrop to close dialog)
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('click', (e) => {
      const rect = dialog.getBoundingClientRect();
      const isInDialog = (
        rect.top <= e.clientY && e.clientY <= rect.bottom &&
        rect.left <= e.clientX && e.clientX <= rect.right
      );
      if (!isInDialog) {
        dialog.close();
      }
    });
  });

  // Open Supply Modal
  const openSupplyBtn = document.getElementById('open-new-supply-btn');
  if (openSupplyBtn) {
    openSupplyBtn.addEventListener('click', () => {
      const modal = document.getElementById('new-supply-modal');
      const dateInput = document.getElementById('supply-date');
      if (dateInput && !dateInput.value) {
        // Set default to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.value = tomorrow.toISOString().split('T')[0];
      }
      if (modal && modal.showModal) modal.showModal();
    });
  }

  // Open Notice Modal
  const openNoticeBtn = document.getElementById('open-new-notice-btn');
  if (openNoticeBtn) {
    openNoticeBtn.addEventListener('click', () => {
      const modal = document.getElementById('new-notice-modal');
      if (modal && modal.showModal) modal.showModal();
    });
  }

  // Open Config Modal
  const openConfigBtn = document.getElementById('open-config-btn');
  if (openConfigBtn) {
    openConfigBtn.addEventListener('click', () => {
      const modal = document.getElementById('firebase-config-modal');
      const config = getFirebaseConfig();
      document.getElementById('fb-apiKey').value = config.apiKey || '';
      document.getElementById('fb-authDomain').value = config.authDomain || '';
      document.getElementById('fb-projectId').value = config.projectId || '';
      document.getElementById('fb-storageBucket').value = config.storageBucket || '';
      if (modal && modal.showModal) modal.showModal();
    });
  }
}

/**
 * Bind User Area Buttons (Login / Logout)
 */
function bindUserAreaEvents() {
  const openAuthBtn = document.getElementById('open-auth-btn');
  if (openAuthBtn) {
    openAuthBtn.addEventListener('click', () => {
      const authModal = document.getElementById('auth-modal');
      if (authModal && authModal.showModal) authModal.showModal();
    });
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      logoutUser();
      alert('로그아웃 되었습니다.');
    });
  }
}

/**
 * Setup Form Event Handlers
 */
function setupFormHandlers() {
  // Auth Tab Buttons inside Auth Modal
  const authTabBtns = document.querySelectorAll('.auth-tab-btn');
  const authForms = document.querySelectorAll('.auth-form');

  authTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-auth-mode');
      authTabBtns.forEach(b => b.classList.remove('active'));
      authForms.forEach(f => f.classList.remove('active'));

      btn.classList.add('active');
      const targetForm = document.getElementById(`${mode}-form`);
      if (targetForm) targetForm.classList.add('active');
    });
  });

  // Login Form Submit
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const pass = document.getElementById('login-password').value;
      try {
        await loginUser(email, pass);
        document.getElementById('auth-modal').close();
        alert('반갑습니다! 로그인되었습니다.');
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // Student Sign Up Submit
  const studentForm = document.getElementById('signup-student-form');
  if (studentForm) {
    studentForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('student-name').value;
      const grade = document.getElementById('student-grade').value;
      const number = document.getElementById('student-number').value;
      const email = document.getElementById('student-email').value;
      const password = document.getElementById('student-password').value;

      try {
        await signUpStudent({ name, grade, number, email, password });
        document.getElementById('auth-modal').close();
        alert(`🎉 환영합니다 ${name} 학생! 가입이 완료되었습니다.`);
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // Teacher Sign Up Submit
  const teacherForm = document.getElementById('signup-teacher-form');
  if (teacherForm) {
    teacherForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('teacher-name').value;
      const code = document.getElementById('teacher-code').value;
      const email = document.getElementById('teacher-email').value;
      const password = document.getElementById('teacher-password').value;

      try {
        await signUpTeacher({ name, code, email, password });
        document.getElementById('auth-modal').close();
        alert(`👩‍🏫 ${name} 선생님, 학급 관리자 회원가입이 완료되었습니다.`);
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // New Supply Submit Form
  const newSupplyForm = document.getElementById('new-supply-form');
  if (newSupplyForm) {
    newSupplyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const subject = document.getElementById('supply-subject').value;
      const date = document.getElementById('supply-date').value;
      const title = document.getElementById('supply-title').value;
      const itemsStr = document.getElementById('supply-items').value;
      const desc = document.getElementById('supply-desc').value;
      const priority = document.getElementById('supply-priority').value;

      addSupplyItem({ subject, title, date, itemsStr, desc, priority });
      document.getElementById('new-supply-modal').close();
      newSupplyForm.reset();
      refreshAllUI();
      alert('🎒 새로운 학습준비물이 안내되었습니다.');
    });
  }

  // New Notice Submit Form
  const newNoticeForm = document.getElementById('new-notice-form');
  if (newNoticeForm) {
    newNoticeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('notice-title').value;
      const category = document.getElementById('notice-category').value;
      const content = document.getElementById('notice-content').value;

      addNotice({ title, category, content });
      document.getElementById('new-notice-modal').close();
      newNoticeForm.reset();
      refreshAllUI();
      alert('📢 학급 공지사항이 작성되었습니다.');
    });
  }

  // Firebase Config Form
  const fbConfigForm = document.getElementById('firebase-config-form');
  if (fbConfigForm) {
    fbConfigForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const apiKey = document.getElementById('fb-apiKey').value.trim();
      const authDomain = document.getElementById('fb-authDomain').value.trim();
      const projectId = document.getElementById('fb-projectId').value.trim();
      const storageBucket = document.getElementById('fb-storageBucket').value.trim();

      saveFirebaseConfig({ apiKey, authDomain, projectId, storageBucket });
    });
  }

  const resetFbBtn = document.getElementById('reset-fb-config-btn');
  if (resetFbBtn) {
    resetFbBtn.addEventListener('click', () => {
      resetFirebaseConfig();
    });
  }
}

/**
 * Delegated interactions for Supply Cards and Notices
 */
function setupBoardInteractions() {
  document.addEventListener('click', (e) => {
    const target = e.target;

    // 1. Toggle Ready Status
    if (target.matches('[data-action="toggle-ready"]')) {
      const supplyId = target.getAttribute('data-id');
      try {
        toggleReadyStatus(supplyId);
        refreshSupplyBoardUI();
        updateStats();
      } catch (err) {
        alert(err.message);
        const authModal = document.getElementById('auth-modal');
        if (authModal && authModal.showModal) authModal.showModal();
      }
    }

    // 2. Toggle Comments Drawer
    if (target.matches('[data-action="toggle-comments"]')) {
      const supplyId = target.getAttribute('data-id');
      const commentsSec = document.getElementById(`comments-${supplyId}`);
      if (commentsSec) {
        commentsSec.classList.toggle('open');
      }
    }

    // 3. Delete Supply Item
    if (target.matches('[data-action="delete-supply"]')) {
      const supplyId = target.getAttribute('data-id');
      if (confirm('이 학습준비물 안내글을 삭제하시겠습니까?')) {
        deleteSupplyItem(supplyId);
        refreshAllUI();
      }
    }

    // 4. Delete Notice Item
    if (target.matches('[data-action="delete-notice"]')) {
      const noticeId = target.getAttribute('data-id');
      if (confirm('이 학급 공지사항을 삭제하시겠습니까?')) {
        deleteNotice(noticeId);
        refreshAllUI();
      }
    }
  });

  // Handle Comment Submissions
  document.addEventListener('submit', (e) => {
    if (e.target.matches('[data-action="add-comment-form"]')) {
      e.preventDefault();
      const form = e.target;
      const supplyId = form.getAttribute('data-id');
      const input = form.querySelector('.comment-input');
      const text = input.value.trim();

      if (text) {
        try {
          addComment(supplyId, text);
          refreshSupplyBoardUI();
          // Keep drawer open after refresh
          const updatedDrawer = document.getElementById(`comments-${supplyId}`);
          if (updatedDrawer) updatedDrawer.classList.add('open');
        } catch (err) {
          alert(err.message);
        }
      }
    }
  });
}
