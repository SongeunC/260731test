/**
 * Supply Notice Board Module (학습준비물 게시판)
 * Manages supply notices, preparation status tracking, and student comments.
 */

import { getCurrentUser } from './auth.js';

const LOCAL_STORAGE_SUPPLIES_KEY = 'classroom_supplies_db';

// Initial seed supply notices
const SEED_SUPPLIES = [
  {
    id: 'supp_101',
    subject: '미술',
    title: '풍경화 그리기를 위한 수채화 물감 세트',
    date: '2026-08-04',
    items: ['12색 수채화 물감', '붓 10호/14호', '접이식 물통', '팔레트', '4절 도화지'],
    desc: '다음 주 화요일 3-4교시 미술 시간에 풍경화를 그립니다. 물감에 이름을 적어서 챙겨오세요.',
    priority: 'urgent',
    createdAt: '2026-07-30T10:00:00Z',
    author: '김은정 교사',
    readyUsers: ['demo-student-01'], // UIDs of users who marked ready
    comments: [
      { id: 'c1', author: '이민준 학생', text: '선생님, 붓은 12호도 괜찮나요?', createdAt: '2026-07-30T14:20:00Z' },
      { id: 'c2', author: '김은정 교사', text: '네 민준이! 12호 붓도 좋습니다 😊', createdAt: '2026-07-30T15:10:00Z' }
    ]
  },
  {
    id: 'supp_102',
    subject: '수학',
    title: '3단원 도형 그리기를 위한 준비물',
    date: '2026-08-05',
    items: ['30cm 직각자', '각도기', '컴퍼스', 'B심 연필'],
    desc: '수학 익힘책 45쪽 평면도형 그리기를 진행합니다. 각도기 눈금이 잘 보이는 것을 준비하세요.',
    priority: 'normal',
    createdAt: '2026-07-31T09:00:00Z',
    author: '김은정 교사',
    readyUsers: [],
    comments: []
  },
  {
    id: 'supp_103',
    subject: '과학',
    title: '식물의 자람 관찰일지 및 강낭콩 화분',
    date: '2026-08-06',
    items: ['강낭콩 화분', '관찰 돋보기', '과학 관찰 노트'],
    desc: '지난 달 배부한 강낭콩이 얼마나 자랐는지 모둠별로 관찰하고 발표합니다.',
    priority: 'normal',
    createdAt: '2026-07-31T11:30:00Z',
    author: '김은정 교사',
    readyUsers: [],
    comments: []
  }
];

export function getSupplies() {
  const data = localStorage.getItem(LOCAL_STORAGE_SUPPLIES_KEY);
  if (!data) {
    localStorage.setItem(LOCAL_STORAGE_SUPPLIES_KEY, JSON.stringify(SEED_SUPPLIES));
    return SEED_SUPPLIES;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return SEED_SUPPLIES;
  }
}

export function saveSupplies(supplies) {
  localStorage.setItem(LOCAL_STORAGE_SUPPLIES_KEY, JSON.stringify(supplies));
}

/**
 * Add new supply notice
 */
export function addSupplyItem({ subject, title, date, itemsStr, desc, priority }) {
  const supplies = getSupplies();
  const user = getCurrentUser();

  const items = itemsStr.split(',').map(i => i.trim()).filter(Boolean);

  const newItem = {
    id: 'supp_' + Date.now(),
    subject,
    title,
    date,
    items,
    desc,
    priority,
    createdAt: new Date().toISOString(),
    author: user ? user.name : '담임 교사',
    readyUsers: [],
    comments: []
  };

  supplies.unshift(newItem);
  saveSupplies(supplies);
  return newItem;
}

/**
 * Delete supply notice
 */
export function deleteSupplyItem(id) {
  let supplies = getSupplies();
  supplies = supplies.filter(s => s.id !== id);
  saveSupplies(supplies);
}

/**
 * Toggle Ready Status for student
 */
export function toggleReadyStatus(supplyId) {
  const user = getCurrentUser();
  if (!user) {
    throw new Error('준비 완료를 표시하려면 먼저 로그인해 주세요.');
  }

  const supplies = getSupplies();
  const target = supplies.find(s => s.id === supplyId);
  if (target) {
    if (!target.readyUsers) target.readyUsers = [];
    const idx = target.readyUsers.indexOf(user.uid);
    if (idx >= 0) {
      target.readyUsers.splice(idx, 1);
    } else {
      target.readyUsers.push(user.uid);
    }
    saveSupplies(supplies);
  }
}

/**
 * Add Comment to Supply item
 */
export function addComment(supplyId, text) {
  const user = getCurrentUser();
  if (!user) {
    throw new Error('댓글을 작성하려면 먼저 로그인해 주세요.');
  }

  const supplies = getSupplies();
  const target = supplies.find(s => s.id === supplyId);
  if (target) {
    if (!target.comments) target.comments = [];
    target.comments.push({
      id: 'c_' + Date.now(),
      author: `${user.name} (${user.role === 'teacher' ? '교사' : '학생'})`,
      text,
      createdAt: new Date().toISOString()
    });
    saveSupplies(supplies);
  }
}

/**
 * Helper to get CSS class for subject
 */
function getSubjectBadgeClass(subject) {
  switch (subject) {
    case '국어': return 'kor';
    case '수학': return 'math';
    case '사회': return 'soc';
    case '과학': return 'sci';
    case '미술': return 'art';
    case '체육': return 'pe';
    case '음악': return 'mus';
    default: return 'etc';
  }
}

/**
 * Render Supply Cards Grid
 */
export function renderSupplyBoard(containerEl, subjectFilter = 'all', statusFilter = 'all') {
  const supplies = getSupplies();
  const user = getCurrentUser();

  let filtered = supplies.filter(item => {
    if (subjectFilter !== 'all' && item.subject !== subjectFilter) return false;
    
    if (statusFilter !== 'all') {
      const isChecked = user && item.readyUsers && item.readyUsers.includes(user.uid);
      if (statusFilter === 'completed' && !isChecked) return false;
      if (statusFilter === 'pending' && isChecked) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    containerEl.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; background: rgba(255,255,255,0.7); border-radius: 16px; border: 1px dashed #cbd5e1;">
        <div style="font-size: 3rem; margin-bottom: 0.5rem;">🎒</div>
        <h3 style="color: #475569; font-weight: 700;">등록된 학습준비물이 없습니다.</h3>
        <p style="color: #64748b; font-size: 0.9rem; margin-top: 0.25rem;">선생님께서 새로운 준비물을 안내하시면 이곳에 표시됩니다.</p>
      </div>
    `;
    return;
  }

  containerEl.innerHTML = filtered.map(item => {
    const isChecked = user && item.readyUsers && item.readyUsers.includes(user.uid);
    const badgeClass = getSubjectBadgeClass(item.subject);

    let priorityText = '🟡 일반';
    let priorityClass = 'priority-normal';
    if (item.priority === 'urgent') { priorityText = '🔴 필수!'; priorityClass = 'priority-urgent'; }
    if (item.priority === 'optional') { priorityText = '🟢 권장'; priorityClass = 'priority-optional'; }

    const commentsCount = item.comments ? item.comments.length : 0;
    const readyCount = item.readyUsers ? item.readyUsers.length : 0;

    return `
      <div class="supply-card" data-id="${item.id}">
        <div class="supply-card-header">
          <span class="subject-badge ${badgeClass}">${item.subject}</span>
          <span class="priority-badge ${priorityClass}">${priorityText}</span>
        </div>

        <h3 class="supply-title">${item.title}</h3>
        <div class="supply-date-info">
          📅 준비 날짜: <strong>${item.date}까지</strong>
        </div>

        <div class="supply-items-list">
          <strong style="display:block; font-size: 0.8rem; color: #64748b; margin-bottom: 0.3rem;">📋 챙겨야 할 물품:</strong>
          ${item.items.map(i => `<div class="supply-item-row"><span>✔️</span> <span>${i}</span></div>`).join('')}
        </div>

        ${item.desc ? `<p class="supply-desc">💡 ${item.desc}</p>` : ''}

        <div class="supply-card-footer">
          <button class="check-ready-btn ${isChecked ? 'checked' : ''}" data-action="toggle-ready" data-id="${item.id}">
            ${isChecked ? '✅ 준비 완료!' : '⬜ 준비하기'} (${readyCount}명 완료)
          </button>
          
          <button class="comments-toggle-btn" data-action="toggle-comments" data-id="${item.id}">
            💬 질문/댓글 (${commentsCount})
          </button>
          
          ${user && user.role === 'teacher' ? `
            <button class="btn-text" data-action="delete-supply" data-id="${item.id}" style="color: #ef4444;" title="삭제">
              🗑️ 삭제
            </button>
          ` : ''}
        </div>

        <!-- Comments Drawer -->
        <div class="comments-section" id="comments-${item.id}">
          <div class="comments-list">
            ${item.comments && item.comments.length > 0 ? item.comments.map(c => `
              <div class="comment-item">
                <span class="comment-author">${c.author}:</span>
                <span>${c.text}</span>
              </div>
            `).join('') : '<p style="font-size: 0.78rem; color: #94a3b8;">작성된 질문이나 댓글이 없습니다.</p>'}
          </div>

          <form class="comment-form" data-action="add-comment-form" data-id="${item.id}">
            <input type="text" class="form-control comment-input" placeholder="선생님/친구들에게 질문 쓰기..." required>
            <button type="submit" class="btn btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">등록</button>
          </form>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Update Header / Hero Stats
 */
export function updateStats() {
  const supplies = getSupplies();
  const user = getCurrentUser();

  const countEl = document.getElementById('stat-supply-count');
  const rateEl = document.getElementById('stat-prepared-rate');

  if (countEl) countEl.textContent = supplies.length;

  if (rateEl) {
    if (supplies.length === 0) {
      rateEl.textContent = '0%';
    } else {
      const readyTotal = supplies.reduce((acc, curr) => acc + (curr.readyUsers ? curr.readyUsers.length : 0), 0);
      const totalPossible = supplies.length * 15; // Assume class size of 15
      const pct = Math.min(100, Math.round((readyTotal / totalPossible) * 100));
      rateEl.textContent = `${pct}%`;
    }
  }
}
