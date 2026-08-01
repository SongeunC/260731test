/**
 * Class Notice Board Module (학급 공지사항)
 */

import { getCurrentUser } from './auth.js';

const LOCAL_STORAGE_NOTICES_KEY = 'classroom_notices_db';

const SEED_NOTICES = [
  {
    id: 'not_1',
    title: '📢 3학년 1반 현장체험학습(국립과학관) 신청 안내',
    category: '행사',
    content: '안녕하세요, 3학년 1반 학부모님 및 학생 여러분!\n다음 달 15일 국립과학관으로 현장체험학습을 떠납니다. 가정통신문 확인 후 신청서를 제출해 주세요.\n\n- 일시: 2026년 8월 15일 (목) 09:00 ~ 15:30\n- 장소: 국립과학관 체험동\n- 복장: 단정한 체육복 및 운동화',
    createdAt: '2026-07-29T08:00:00Z',
    author: '김은정 교사'
  },
  {
    id: 'not_2',
    title: '🧼 건강한 여름철 생활 수칙 및 교실 개인 위생 안내',
    category: '중요',
    content: '여름철 식중독 및 감기 예방을 위해 아래 수칙을 지켜주세요.\n\n1. 등교 후 및 식사 전 30초 이상 손 씻기\n2. 개인 텀블러/물병 사용하기\n3. 에어컨 냉방병 예방을 위한 얇은 겉옷 지참하기',
    createdAt: '2026-07-28T14:30:00Z',
    author: '김은정 교사'
  }
];

export function getNotices() {
  const data = localStorage.getItem(LOCAL_STORAGE_NOTICES_KEY);
  if (!data) {
    localStorage.setItem(LOCAL_STORAGE_NOTICES_KEY, JSON.stringify(SEED_NOTICES));
    return SEED_NOTICES;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return SEED_NOTICES;
  }
}

export function saveNotices(notices) {
  localStorage.setItem(LOCAL_STORAGE_NOTICES_KEY, JSON.stringify(notices));
}

export function addNotice({ title, category, content }) {
  const notices = getNotices();
  const user = getCurrentUser();

  const newNotice = {
    id: 'not_' + Date.now(),
    title,
    category,
    content,
    createdAt: new Date().toISOString(),
    author: user ? user.name : '담임 교사'
  };

  notices.unshift(newNotice);
  saveNotices(notices);
  return newNotice;
}

export function deleteNotice(id) {
  let notices = getNotices();
  notices = notices.filter(n => n.id !== id);
  saveNotices(notices);
}

export function renderNoticeBoard(containerEl) {
  const notices = getNotices();
  const user = getCurrentUser();

  const statNoticeCountEl = document.getElementById('stat-notice-count');
  if (statNoticeCountEl) statNoticeCountEl.textContent = notices.length;

  if (notices.length === 0) {
    containerEl.innerHTML = `
      <div style="text-align: center; padding: 3rem; background: rgba(255,255,255,0.7); border-radius: 16px; border: 1px dashed #cbd5e1;">
        <div style="font-size: 3rem; margin-bottom: 0.5rem;">📢</div>
        <h3 style="color: #475569;">등록된 학급 공지사항이 없습니다.</h3>
      </div>
    `;
    return;
  }

  containerEl.innerHTML = notices.map(n => {
    const formattedDate = new Date(n.createdAt).toLocaleDateString('ko-KR', {
      year: 'numeric', month: 'long', day: 'numeric'
    });

    return `
      <div class="notice-card" data-id="${n.id}">
        <div class="notice-card-header">
          <span class="notice-tag">${n.category}</span>
          <h3 class="notice-title">${n.title}</h3>
        </div>
        <div class="notice-meta">
          👤 작성자: ${n.author} &nbsp;|&nbsp; 🗓️ 작성일: ${formattedDate}
        </div>
        <div class="notice-content">${n.content}</div>
        ${user && user.role === 'teacher' ? `
          <div style="margin-top: 0.75rem; text-align: right;">
            <button class="btn-text" data-action="delete-notice" data-id="${n.id}" style="color: #ef4444;">
              🗑️ 공지 삭제
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}
