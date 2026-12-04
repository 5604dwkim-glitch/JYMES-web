import { DEFAULT_LEADER_ITEMS } from "../../constants/masterData.js";
import { store, bindTimeWheelPicker, windowMock } from "./LegacyFormWrapper.jsx";
import { i18n } from "../../constants/translations.js";

export function renderLeaderPaperForm(container, existingData, loggedInWorkerName) {
  const todayStr = new Date().toLocaleDateString('sv-SE');
  const dateParts = (existingData ? existingData.date : todayStr).split('-');

  let defaultStartTime = '08:00';
  let defaultEndTime = '17:00';
  if (existingData && existingData.workHours) {
    const times = existingData.workHours.split('~').map(t => t.trim());
    if (times[0]) defaultStartTime = times[0];
    if (times[1]) defaultEndTime = times[1];
  }

  const workersList = store.getWorkers();
  let attTotal = (workersList && workersList.length > 0) ? workersList.length : 50;
  let attAnnualLeave = 0;
  let attSickLeave = 0;
  let attHalfLeave = 0;

  if (existingData && existingData.attendanceData) {
    const a = existingData.attendanceData;
    if (a.total !== undefined) {
      attTotal = a.total;
      attAnnualLeave = a.annualLeave !== undefined ? a.annualLeave : 0;
      attSickLeave = a.sickLeave || 0;
      attHalfLeave = a.halfLeave || 0;
    } else if (a.buildingB) {
      attTotal = (a.buildingB.total || 0) + (a.buildingC?.total || 0) + (a.buildingD?.total || 0);
      attAnnualLeave = (a.buildingB.absent || 0) + (a.buildingC?.absent || 0) + (a.buildingD?.absent || 0);
      attSickLeave = 0;
      attHalfLeave = 0;
    }
  }

  let attAbsent = attAnnualLeave + attSickLeave + attHalfLeave;
  let attPresent = Math.max(0, attTotal - attAbsent);

  const items = existingData && existingData.leaderFormItems ? existingData.leaderFormItems : DEFAULT_LEADER_ITEMS;

  container.innerHTML = `
    <div id="leaderPaperForm" class="card" style="padding: 24px; font-family: 'Noto Sans KR', sans-serif;">
      <!-- 헤더 -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 16px;">
        <div style="flex: 1;">
          <h2 style="font-size: 26px; font-weight: 800; color: #000; letter-spacing: 2px;" data-i18n="leader_form_title">작 업 일 보 (반장)</h2>
        </div>

        <table style="border-collapse: collapse; border: 1px solid #000; font-size: 11px; text-align: center;">
          <tr>
            <td style="border: 1px solid #000; width: 50px; background: #f1f5f9; font-weight: 700;" data-i18n="leader_writer">작성</td>
            <td style="border: 1px solid #000; width: 50px; background: #f1f5f9; font-weight: 700;" data-i18n="leader_approver">승인</td>
          </tr>
          <tr>
            <td style="border: 1px solid #000; height: 40px; vertical-align: middle; font-weight: 700; color: var(--accent-blue);">장수미</td>
            <td style="border: 1px solid #000; height: 40px; vertical-align: middle; color: var(--text-dim);" data-i18n="leader_manager">생산부장</td>
          </tr>
        </table>
      </div>

      <div style="background: linear-gradient(135deg, rgba(99,102,241,0.12), rgba(168,85,247,0.12)); border: 1px solid #8b5cf6; border-radius: 6px; padding: 12px 16px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 24px;">🏷️</span>
          <div>
            <div style="font-size: 15px; font-weight: 800; color: #7c3aed; margin-bottom: 2px;">
              양식 고유번호: #9001
            </div>
            <div style="font-size: 14px; color: #1e293b; font-weight: 600;">
              [공통] 공통 - 반장 작업일보 공정 전용 양식
            </div>
          </div>
        </div>
      </div>

      <!-- 작성일 & 시작시간/종료시간 -->
      <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; margin-bottom: 14px; flex-wrap: wrap; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 6px;">
          <span><span data-i18n="form_work_date">작성일</span> : 20</span>
          <input type="text" id="leaderYear" style="width: 55px; text-align: center;" class="form-control" value="${dateParts[0]?.substring(2) || '26'}" /> <span data-i18n="leader_year">년</span>
          <input type="text" id="leaderMonth" style="width: 55px; text-align: center;" class="form-control" value="${dateParts[1] || '07'}" /> <span data-i18n="leader_month">월</span>
          <input type="text" id="leaderDay" style="width: 55px; text-align: center;" class="form-control" value="${dateParts[2] || '25'}" /> <span data-i18n="leader_day">일</span>
        </div>

        <div style="display: flex; align-items: center; gap: 8px;">
          <span data-i18n="leader_start_time">시작시간 :</span>
          <input type="text" id="leaderStartTime" class="form-control time-input-field time-picker-trigger" style="width: 90px; text-align: center; font-weight: 700; cursor: pointer; background: #ffffff;" value="${defaultStartTime}" placeholder="08:00" readonly required />
          <span data-i18n="leader_end_time">~ 종료시간 :</span>
          <input type="text" id="leaderEndTime" class="form-control time-input-field time-picker-trigger" style="width: 90px; text-align: center; font-weight: 700; cursor: pointer; background: #ffffff;" value="${defaultEndTime}" placeholder="17:00" readonly required />
        </div>
      </div>

      <!-- 1. 생산현황 테이블 -->
      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 14px; font-weight: 800; color: #000; margin-bottom: 8px;" data-i18n="leader_section1">생산현황</h3>
        <div class="table-container">
          <table class="data-table" style="border: 1px solid #000; font-size: 12px;">
            <thead>
              <tr style="background: #f1f5f9; color: #000;">
                <th style="border: 1px solid #000; text-align: center; width: 40px;" data-i18n="leader_seq">순번</th>
                <th style="border: 1px solid #000; text-align: center; width: 140px;" data-i18n="leader_item">아이템</th>
                <th style="border: 1px solid #000; text-align: center; width: 90px;" data-i18n="leader_packed_qty">포장완료 수량</th>
                <th style="border: 1px solid #000; text-align: center;" colspan="4" data-i18n="leader_scrap">스크랩 (불량 구분)</th>
              </tr>
            </thead>
            <tbody>
              ${items.map(it => {
                const isHood = it.name === 'KM/KX Hood';
                const hasD = (it.name === 'DS CREW LH' || it.name === 'DS CREW RH');
                return `
                  <tr>
                    <td style="border: 1px solid #000; text-align: center; font-weight: 700;">${it.seq}</td>
                    <td style="border: 1px solid #000; font-weight: 700; padding: 4px;">${it.name}</td>
                    <td style="border: 1px solid #000; padding: 2px;">
                      <input type="number" class="form-control leader-packed-qty" data-seq="${it.seq}" style="padding: 4px; text-align: right; font-weight: 700;" value="${it.packedQty || ''}" placeholder="0" />
                    </td>
                    ${isHood ? `
                      <td style="border: 1px solid #000; padding: 4px;" colspan="4">
                        <div style="display: flex; gap: 8px;">
                          <div style="flex: 1; display: flex; align-items: center; gap: 4px;">
                            <span style="font-size: 10px; color: var(--text-muted); white-space: nowrap;" data-i18n="leader_center">센터:</span>
                            <input type="number" class="form-control leader-scrap-center" data-seq="${it.seq}" style="flex: 1; min-width: 0; padding: 4px; text-align: right;" value="${it.scrapCenter || ''}" placeholder="0" />
                          </div>
                          <div style="flex: 1; display: flex; align-items: center; gap: 4px;">
                            <span style="font-size: 10px; color: var(--text-muted); white-space: nowrap;" data-i18n="leader_side">사이드:</span>
                            <input type="number" class="form-control leader-scrap-side" data-seq="${it.seq}" style="flex: 1; min-width: 0; padding: 4px; text-align: right;" value="${it.scrapSide || ''}" placeholder="0" />
                          </div>
                        </div>
                      </td>
                    ` : hasD ? `
                      <td style="border: 1px solid #000; padding: 4px;" colspan="4">
                        <div style="display: flex; gap: 4px;">
                          <input type="number" class="form-control leader-scrap-a" data-seq="${it.seq}" style="flex: 1; min-width: 0; padding: 4px; text-align: right;" value="${it.scrapA || ''}" placeholder="A" />
                          <input type="number" class="form-control leader-scrap-b" data-seq="${it.seq}" style="flex: 1; min-width: 0; padding: 4px; text-align: right;" value="${it.scrapB || ''}" placeholder="B" />
                          <input type="number" class="form-control leader-scrap-c" data-seq="${it.seq}" style="flex: 1; min-width: 0; padding: 4px; text-align: right;" value="${it.scrapC || ''}" placeholder="C" />
                          <input type="number" class="form-control leader-scrap-d" data-seq="${it.seq}" style="flex: 1; min-width: 0; padding: 4px; text-align: right;" value="${it.scrapD || ''}" placeholder="D" />
                        </div>
                      </td>
                    ` : `
                      <td style="border: 1px solid #000; padding: 4px;" colspan="4">
                        <div style="display: flex; gap: 4px;">
                          <input type="number" class="form-control leader-scrap-a" data-seq="${it.seq}" style="flex: 1; min-width: 0; padding: 4px; text-align: right;" value="${it.scrapA || ''}" placeholder="A" />
                          <input type="number" class="form-control leader-scrap-b" data-seq="${it.seq}" style="flex: 1; min-width: 0; padding: 4px; text-align: right;" value="${it.scrapB || ''}" placeholder="B" />
                          <input type="number" class="form-control leader-scrap-c" data-seq="${it.seq}" style="flex: 1; min-width: 0; padding: 4px; text-align: right;" value="${it.scrapC || ''}" placeholder="C" />
                        </div>
                      </td>
                    `}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- 2. 근태현황 테이블 & 아래 근태 사유 (연차, 병가, 반차 수량 입력) -->
      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 14px; font-weight: 800; color: #000; margin-bottom: 8px;" data-i18n="leader_section2">근태현황</h3>
        
        <div class="table-container" style="margin-bottom: 10px;">
          <table class="data-table" style="border: 1px solid #000; font-size: 12px; border-collapse: collapse; width: 100%;">
            <thead>
              <tr style="background: #f1f5f9; color: #000;">
                <th style="border: 1px solid #000; text-align: center; padding: 6px; width: 120px;" data-i18n="leader_total">총원</th>
                <th style="border: 1px solid #000; text-align: center; padding: 6px; width: 120px;" data-i18n="leader_present">출근</th>
                <th style="border: 1px solid #000; text-align: center; padding: 6px; width: 120px;" data-i18n="leader_absent">결근</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="border: 1px solid #000; padding: 4px;">
                  <input type="number" id="att_total" class="form-control" style="padding: 6px; text-align: center; font-weight: 700;" value="${attTotal}" />
                </td>
                <td style="border: 1px solid #000; padding: 4px;">
                  <input type="number" id="att_present" class="form-control" style="padding: 6px; text-align: center; color: var(--accent-blue); font-weight: 700;" value="${attPresent}" />
                </td>
                <td style="border: 1px solid #000; padding: 4px;">
                  <input type="number" id="att_absent" class="form-control" style="padding: 6px; text-align: center; color: var(--accent-rose); font-weight: 700;" value="${attAbsent}" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 표 아래 근태 사유 (연차, 병가, 반차 수량 입력) -->
        <div style="border: 1px solid #000; padding: 10px 14px; background: #fafafa; border-radius: 4px; display: flex; align-items: center; gap: 20px; flex-wrap: wrap;">
          <span style="font-size: 12px; font-weight: 800; color: #000;" data-i18n="leader_att_reason">📋 근태 사유:</span>
          
          <div style="display: flex; align-items: center; gap: 6px; font-size: 12px;">
            <span style="font-weight: 700; color: var(--text-main);" data-i18n="leader_annual_leave">연차 :</span>
            <input type="number" id="att_annualLeave" class="form-control" style="width: 70px; padding: 5px; text-align: center; font-weight: 700; border-color: var(--accent-blue);" value="${attAnnualLeave}" placeholder="0" min="0" /> <span data-i18n="leader_persons">명</span>
          </div>

          <div style="display: flex; align-items: center; gap: 6px; font-size: 12px;">
            <span style="font-weight: 700; color: var(--text-main);" data-i18n="leader_sick_leave">병가 :</span>
            <input type="number" id="att_sickLeave" class="form-control" style="width: 70px; padding: 5px; text-align: center; font-weight: 700; border-color: var(--accent-blue);" value="${attSickLeave}" placeholder="0" min="0" /> <span data-i18n="leader_persons">명</span>
          </div>

          <div style="display: flex; align-items: center; gap: 6px; font-size: 12px;">
            <span style="font-weight: 700; color: var(--text-main);" data-i18n="leader_half_leave">반차 :</span>
            <input type="number" id="att_halfLeave" class="form-control" style="width: 70px; padding: 5px; text-align: center; font-weight: 700; border-color: var(--accent-purple);" value="${attHalfLeave}" placeholder="0" min="0" /> <span data-i18n="leader_persons">명</span>
          </div>
        </div>
      </div>

      <!-- 3. 작업 특이사항 (모든 일보 공통 입력란) -->
      <div style="margin-bottom: 20px;">
        <h3 style="font-size: 14px; font-weight: 800; color: #000; margin-bottom: 8px;">작업 특이사항</h3>
        <textarea id="f9001_specialNotes" class="form-control" style="width: 100%; height: 90px; padding: 12px; resize: vertical; font-size: 13px;" placeholder="작업 특이사항 입력">${String(existingData?.specialNotes ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</textarea>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #000; padding-top: 12px; margin-bottom: 12px;">

      </div>

      <!-- 화면 하단 고정 여백 (고정 버튼 바에 가려지지 않도록) -->
      <div style="height: 80px;"></div>
    </div>
  `;

  // 화면 하단 고정 버튼 바 (leader form) - fixed 방식 (가상 상세조회/미연결 DOM 제외)
  const shouldMountFixedBar = !(store.isReadOnlyPreview && store.isReadOnlyPreview()) && Boolean(container.isConnected);
  let leaderFixedBar = document.getElementById('leaderFixedActionBar');
  if (shouldMountFixedBar) {
    if (!leaderFixedBar) {
      leaderFixedBar = document.createElement('div');
      leaderFixedBar.id = 'leaderFixedActionBar';
      document.body.appendChild(leaderFixedBar);
    }
    leaderFixedBar.style.cssText = 'position:fixed; bottom:0; left:0; right:0; z-index:500; background:rgba(255,255,255,0.97); backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px); padding:12px 16px; border-top:2px solid var(--border-color); box-shadow:0 -4px 20px rgba(0,0,0,0.12); display:flex; gap:10px; justify-content:center;';
    leaderFixedBar.innerHTML = `
      <button type="button" id="btnLeaderDraftSave" class="btn btn-secondary" style="flex:1; max-width:240px; padding:13px 18px; font-size:14px; font-weight:700;" data-i18n="btn_draft_save">
        📁 작업일보 중간 저장
      </button>
      <button type="button" id="btnLeaderFinalSubmit" class="btn btn-primary" style="flex:1; max-width:240px; padding:13px 18px; font-size:14px; font-weight:700;" data-i18n="btn_final_submit">
        ✅ 작업일보 등록 완료
      </button>
    `;
    leaderFixedBar.style.display = 'flex';
  } else if (leaderFixedBar) {
    leaderFixedBar.style.display = 'none';
  }

  const hideStandardFixedBar = document.getElementById('standardFixedActionBar');
  if (hideStandardFixedBar) {
    hideStandardFixedBar.style.display = 'none';
  }
  const hideForkliftFixedBar = document.getElementById('forkliftFixedActionBar');
  if (hideForkliftFixedBar) {
    hideForkliftFixedBar.style.display = 'none';
  }

  i18n.applyTranslations(container);
  if (shouldMountFixedBar && leaderFixedBar) {
    i18n.applyTranslations(leaderFixedBar);
  }

  

  bindTimeWheelPicker(container.querySelector('#leaderStartTime'), '시작시간 선택');
  bindTimeWheelPicker(container.querySelector('#leaderEndTime'), '종료시간 선택');

  const updateAttendance = () => {
    const totalEl = container.querySelector('#att_total');
    const presentEl = container.querySelector('#att_present');
    const absentEl = container.querySelector('#att_absent');
    const annualEl = container.querySelector('#att_annualLeave');
    const sickEl = container.querySelector('#att_sickLeave');
    const halfEl = container.querySelector('#att_halfLeave');
    
    if (totalEl && presentEl && absentEl && annualEl && sickEl && halfEl) {
      const t = Number(totalEl.value) || 0;
      const a = Number(annualEl.value) || 0;
      const s = Number(sickEl.value) || 0;
      const h = Number(halfEl.value) || 0;
      const abs = a + s + h;
      const pres = Math.max(0, t - abs);
      absentEl.value = abs;
      presentEl.value = pres;
    }
  };

  container.querySelector('#att_total')?.addEventListener('input', updateAttendance);
  container.querySelector('#att_annualLeave')?.addEventListener('input', updateAttendance);
  container.querySelector('#att_sickLeave')?.addEventListener('input', updateAttendance);
  container.querySelector('#att_halfLeave')?.addEventListener('input', updateAttendance);

  // leader form용 fixed 버튼 이벤트 바인딩
  const btnLeaderDraftSave = shouldMountFixedBar && leaderFixedBar ? leaderFixedBar.querySelector('#btnLeaderDraftSave') : null;
  const btnLeaderFinalSubmit = shouldMountFixedBar && leaderFixedBar ? leaderFixedBar.querySelector('#btnLeaderFinalSubmit') : null;

  let isLeaderSaving = false;
  const processLeaderSave = async (targetStatus) => {
    if (isLeaderSaving) return;
    isLeaderSaving = true;
    if (btnLeaderDraftSave) btnLeaderDraftSave.disabled = true;
    if (btnLeaderFinalSubmit) btnLeaderFinalSubmit.disabled = true;
    try {
      // leaderFormContainer의 상위 폼 컨테이너에서 날짜/시간 입력 탐색 (전역 검색 방지)
      const formRoot = container.closest('form, [id="mobileWorkReportForm"]')?.parentElement || container.closest('[data-form-root]') || document;
      const reportDateInput = (formRoot !== document ? formRoot.querySelector('#reportDate') : document.getElementById('reportDate'))?.value;
      const startTimeInput = (formRoot !== document ? formRoot.querySelector('#startTimeInput') : document.getElementById('startTimeInput'))?.value;
      const endTimeInput = (formRoot !== document ? formRoot.querySelector('#endTimeInput') : document.getElementById('endTimeInput'))?.value;

      let yy = container.querySelector('#leaderYear')?.value || '26';
      let mm = (container.querySelector('#leaderMonth')?.value || '07').padStart(2, '0');
      let dd = (container.querySelector('#leaderDay')?.value || '25').padStart(2, '0');
      let fullDate = `20${yy}-${mm}-${dd}`;
      if (reportDateInput) fullDate = reportDateInput;

      const st = startTimeInput || container.querySelector('#leaderStartTime')?.value || '08:00';
      const et = endTimeInput || container.querySelector('#leaderEndTime')?.value || '17:00';
      const workHours = `${st} ~ ${et}`;

      let grandTotalPacked = 0;
      let grandTotalScrap = 0;

      const leaderFormItems = items.map(it => {
        const seq = it.seq;
        const packedQty = Number(container.querySelector(`.leader-packed-qty[data-seq="${seq}"]`)?.value) || 0;
        const reworkQty = Number(container.querySelector(`.leader-rework-qty[data-seq="${seq}"]`)?.value) || 0;

        let scrapA = 0, scrapB = 0, scrapC = 0, scrapD = 0, scrapCenter = 0, scrapSide = 0;

        if (it.name === 'KM/KX Hood') {
          scrapCenter = Number(container.querySelector(`.leader-scrap-center[data-seq="${seq}"]`)?.value) || 0;
          scrapSide = Number(container.querySelector(`.leader-scrap-side[data-seq="${seq}"]`)?.value) || 0;
          grandTotalScrap += (scrapCenter + scrapSide);
        } else {
          scrapA = Number(container.querySelector(`.leader-scrap-a[data-seq="${seq}"]`)?.value) || 0;
          scrapB = Number(container.querySelector(`.leader-scrap-b[data-seq="${seq}"]`)?.value) || 0;
          scrapC = Number(container.querySelector(`.leader-scrap-c[data-seq="${seq}"]`)?.value) || 0;
          scrapD = Number(container.querySelector(`.leader-scrap-d[data-seq="${seq}"]`)?.value) || 0;
          grandTotalScrap += (scrapA + scrapB + scrapC + scrapD);
        }

        grandTotalPacked += packedQty;

        return {
          seq,
          name: it.name,
          packedQty,
          reworkQty,
          scrapA, scrapB, scrapC, scrapD, scrapCenter, scrapSide
        };
      });

      const annualLeave = Number(container.querySelector('#att_annualLeave')?.value) || 0;
      const sickLeave = Number(container.querySelector('#att_sickLeave')?.value) || 0;
      const halfLeave = Number(container.querySelector('#att_halfLeave')?.value) || 0;

      const reasonParts = [];
      if (annualLeave > 0) reasonParts.push(`연차 ${annualLeave}명`);
      if (sickLeave > 0) reasonParts.push(`병가 ${sickLeave}명`);
      if (halfLeave > 0) reasonParts.push(`반차 ${halfLeave}명`);
      const reasonText = reasonParts.length > 0 ? reasonParts.join(', ') : '전원 정상출근';

      const attendanceData = {
        total: Number(container.querySelector('#att_total')?.value) || 0,
        present: Number(container.querySelector('#att_present')?.value) || 0,
        absent: Number(container.querySelector('#att_absent')?.value) || 0,
        annualLeave: annualLeave,
        sickLeave: sickLeave,
        halfLeave: halfLeave,
        reason: reasonText
      };

      const currentUserRole = store.getUserRole();
      // 기존 일보를 수정(관리자 포함)하는 경우 원래 작성자를 유지 (신규 작성 시에만 로그인 사용자 적용)
      const currentWorkerName = existingData?.workerName || currentUserRole?.workerName || loggedInWorkerName || '장수미';

      const reportData = {
        date: fullDate,
        workHours: workHours,
        shift: '주간',
        carModel: '공통',
        processName: '반장 작업일보',
        line: '1라인',
        workerName: currentWorkerName,
        workerId: existingData?.workerId || 'EMP001',
        itemCode: '공통',
        itemName: '공통',
        targetQty: grandTotalPacked + grandTotalScrap,
        actualQty: grandTotalPacked,
        defectQty: grandTotalScrap,
        isLeaderForm: true,
        formCode: 9001,
        leaderFormItems,
        attendanceData,
        status: targetStatus,
        specialNotes: container.querySelector('#f9001_specialNotes')?.value || '',
        notes: targetStatus === '임시저장' 
          ? `[작업일보(반장)] 장수미 반장 중간 저장 (${workHours}).`
          : `[작업일보(반장)] 장수미 반장 작성 완료 (${workHours}).`
      };

      if (existingData) {
        await Promise.resolve(store.updateReport(existingData.id, reportData));
        if (targetStatus === '임시저장') {
          windowMock.showToast('📁 작업일보가 중간 저장되었습니다.', 'info');
        } else {
          windowMock.showToast('✅ 작업일보가 등록 완료되었습니다.', 'success');
        }
      } else {
        await Promise.resolve(store.addReport(reportData));
        if (targetStatus === '임시저장') {
          windowMock.showToast('📁 장수미 반장 작업일보 중간 저장 성공!', 'info');
        } else {
          windowMock.showToast('✅ 장수미 반장 작업일보 등록 완료 성공!', 'success');
        }
      }

      if (windowMock.appInstance) {
        if (targetStatus === '임시저장') {
          return;
        }
        const userRoleInfo = store.getUserRole();
        if (userRoleInfo && userRoleInfo.role === 'worker') {
          windowMock.appInstance.switchTab('drafts');
        } else {
          windowMock.appInstance.switchTab('reports');
        }
      }
    } catch (err) {
      console.error('Error saving leader report:', err);
      windowMock.showToast(`⚠️ 저장 중 오류가 발생했습니다: ${err.message}`, 'error');
    } finally {
      isLeaderSaving = false;
      if (btnLeaderDraftSave) btnLeaderDraftSave.disabled = false;
      if (btnLeaderFinalSubmit) btnLeaderFinalSubmit.disabled = false;
    }
  };

  if (btnLeaderDraftSave) {
    btnLeaderDraftSave.addEventListener('click', () => {
      processLeaderSave('임시저장');
    });
  }

  if (btnLeaderFinalSubmit) {
    btnLeaderFinalSubmit.addEventListener('click', () => {
      processLeaderSave('승인 대기');
    });
  }
}