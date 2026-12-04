/**
 * 작업 특이사항 단독 카드 (모든 표준 일보 공통)
 *
 * - 일부 양식은 비가동 시간 카드(`#downtimeCard`) 전체를 숨기는데, 작업 특이사항 입력란(`#notesInput`)이
 *   그 카드 안에 들어 있어 함께 사라지는 문제가 있었다.
 * - 비가동 카드가 숨겨진 양식에서는 동일한 `#notesInput` 요소를 화면 제일 아래 별도 카드(`#notesOnlyCard`)로
 *   옮겨 노출하고, 비가동 카드가 보이는 양식에서는 기존처럼 비가동 카드 하단에 둔다.
 * - textarea 요소 자체(id/저장 키 `notes`)는 그대로이므로 저장·상세조회 로직은 변경되지 않는다.
 */

/**
 * @param {HTMLElement} container 표준 일보 폼 루트
 * @param {string} [notesBefore] 비가동 섹션 갱신 직전 작업 특이사항 값 (양식별 초기화 로직이 지운 경우 복원용)
 */
export function syncNotesOnlyCard(container, notesBefore = '') {
  if (!container) return;
  const downtimeCard = container.querySelector('#downtimeCard');
  const notesCard = container.querySelector('#notesOnlyCard');
  const host = container.querySelector('#notesOnlyHost');
  const notes = container.querySelector('#notesInput');
  if (!downtimeCard || !notesCard || !host || !notes) return;

  const hasProcess = Boolean(container.querySelector('#processValue')?.value);
  const downtimeHidden = downtimeCard.style.display === 'none';

  if (downtimeHidden && hasProcess) {
    // 숨김 양식의 비가동 초기화 로직이 작업자가 입력 중인 특이사항까지 지우지 않도록 복원
    if (!notes.value && notesBefore) notes.value = notesBefore;
    if (notes.parentNode !== host) host.appendChild(notes);
    notes.style.display = '';
    notesCard.style.display = 'block';
  } else {
    if (notes.parentNode !== downtimeCard) downtimeCard.appendChild(notes);
    notesCard.style.display = 'none';
  }
}
