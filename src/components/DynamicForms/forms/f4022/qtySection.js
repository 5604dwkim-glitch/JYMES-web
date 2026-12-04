/**
 * 양식 고유 번호 #4022 (기아 LQ2a / HOOD SIDE / 조인트)
 * "5. 생산실적 및 불량 현황" 전용 렌더러
 *
 * - 구분(Division): LH / RH 2열 구성 (`lh`, `rh`)
 * - 생산량(Q,TY): 계획(P, 기본 300) / 실적(O)
 * - 공정간불량(Process Badness):
 *   떨어짐(Split), 밀림(Push), 양부족(lack of quantity), 넘침(overflowing),
 *   기포(Air bubbles), 찌꺼기(worthless), 삽입불량(Bad insert), 스코치(Scorch), 기타(The others)
 * - 불량합계(Total): LH / RH 열별 자동 합산
 * - 모든 입력칸 ID 는 `f4022_` 접두사 + `data-save-group="qtyTable"` 및 명시적 `data-*` 속성만 사용
 *   (GEMINI.md 원칙 1·2·8·9·10·11·12·13·16)
 * - 과거 `jointQtyTable` (`*_frt_p`, `*_frt_q`) 로 저장된 #4022 일보 읽기 하위 호환 유지
 */

export const F4022_QTY_COLS = [
  { key: 'lh', label: 'LH', legacySuffix: 'frt_p', defaultPlan: 300 },
  { key: 'rh', label: 'RH', legacySuffix: 'frt_q', defaultPlan: 300 }
];

export const F4022_DEFECT_ITEMS = [
  { key: 'split', label: '떨어짐(Split)', legacyPrefix: 'split_' },
  { key: 'push', label: '밀림(Push)', legacyPrefix: 'push_' },
  { key: 'lack', label: '양부족<br><span style="font-size: 9px; font-weight: normal;">(lack of quantity)</span>', legacyPrefix: 'lack_' },
  { key: 'over', label: '넘침(overflowing)', legacyPrefix: 'over_' },
  { key: 'bubble', label: '기포 (Air bubbles)', legacyPrefix: 'bubble_' },
  { key: 'scrap', label: '찌꺼기(worthless)', legacyPrefix: 'scrap_' },
  { key: 'insert', label: '삽입불량(Bad insert)', legacyPrefix: 'insert_' },
  { key: 'scorch', label: '스코치(Scorch)', legacyPrefix: 'scorch_' },
  { key: 'oth', label: '기타(The others)', legacyPrefix: 'oth_' }
];

const INPUT_STYLE = 'width: 100%; border: none; text-align: center; font-size: 10px; padding: 2px 0px; background: transparent; outline: none; box-sizing: border-box;';

function escapeAttr(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getSavedValue(existingData, savedValues, newId, legacyJointKey = '') {
  if (savedValues[newId] !== undefined) return savedValues[newId];
  const qtyTable = existingData?.qtyTable || {};
  if (qtyTable[newId] !== undefined) return qtyTable[newId];
  if (legacyJointKey) {
    const legacyJoint = existingData?.jointQtyTable || {};
    if (legacyJoint[legacyJointKey] !== undefined && legacyJoint[legacyJointKey] !== '') {
      return legacyJoint[legacyJointKey];
    }
  }
  return undefined;
}

export function computeF4022Totals(existingData, savedValues = {}) {
  let totalPlan = 0;
  let totalActual = 0;
  let totalDefect = 0;
  const colDefectSums = {};

  F4022_QTY_COLS.forEach(col => {
    const planRaw = getSavedValue(existingData, savedValues, `f4022_qty_plan_${col.key}`, `plan_${col.legacySuffix}`);
    const actRaw = getSavedValue(existingData, savedValues, `f4022_qty_act_${col.key}`, `act_${col.legacySuffix}`);
    totalPlan += Number(planRaw !== undefined && planRaw !== '' ? planRaw : col.defaultPlan) || 0;
    totalActual += Number(actRaw) || 0;

    let sum = 0;
    F4022_DEFECT_ITEMS.forEach(def => {
      const id = `f4022_def_${def.key}_${col.key}`;
      const legacyKey = def.legacyPrefix ? `${def.legacyPrefix}${col.legacySuffix}` : '';
      const raw = getSavedValue(existingData, savedValues, id, legacyKey);
      sum += Number(raw) || 0;
    });
    colDefectSums[col.key] = sum;
    totalDefect += sum;
  });

  return { totalPlan, totalActual, totalDefect, colDefectSums };
}

/**
 * @param {Object | null} existingData 기존 저장 일보
 * @param {Object} savedValues 현재 DOM 입력값 맵 (재렌더 보존용)
 */
export function renderF4022QtySectionHTML(existingData = null, savedValues = {}) {
  const { totalPlan, totalActual, totalDefect, colDefectSums } = computeF4022Totals(existingData, savedValues);

  const colHeaders = F4022_QTY_COLS
    .map(col => `<th scope="col" style="border: 1px solid #000; padding: 6px; width: 16%; background: #e8eef5; color: #000;">${col.label}</th>`)
    .join('');

  const planCells = F4022_QTY_COLS.map(col => {
    const id = `f4022_qty_plan_${col.key}`;
    const raw = getSavedValue(existingData, savedValues, id, `plan_${col.legacySuffix}`);
    const val = raw !== undefined && raw !== '' ? raw : col.defaultPlan;
    return `
                  <td style="border: 1px solid #000; padding: 2px; background: #ffffff;">
                    <input type="number" id="${id}" data-form-code="4022" data-save-group="qtyTable" data-qty-role="plan" data-col="${col.key}" class="form-control" style="${INPUT_STYLE} font-weight: 700;" value="${escapeAttr(val)}" placeholder="${col.defaultPlan}" />
                  </td>`;
  }).join('');

  const actCells = F4022_QTY_COLS.map(col => {
    const id = `f4022_qty_act_${col.key}`;
    const raw = getSavedValue(existingData, savedValues, id, `act_${col.legacySuffix}`) ?? '';
    return `
                  <td style="border: 1px solid #000; padding: 2px; background: #ffffff;">
                    <input type="number" id="${id}" data-form-code="4022" data-save-group="qtyTable" data-qty-role="actual" data-col="${col.key}" class="form-control" style="${INPUT_STYLE} font-weight: 700; color: var(--accent-blue);" value="${escapeAttr(raw)}" placeholder="0" />
                  </td>`;
  }).join('');

  const defectRowsHtml = F4022_DEFECT_ITEMS.map((def, idx) => {
    const groupCell = idx === 0
      ? `
                <td rowspan="${F4022_DEFECT_ITEMS.length}" style="border: 1px solid #000; background: #f1f5f9; font-weight: 700; padding: 4px; vertical-align: middle; color: #000;">
                  공정간불량<br>(Process<br>Badness)
                </td>`
      : '';

    const cells = F4022_QTY_COLS.map(col => {
      const id = `f4022_def_${def.key}_${col.key}`;
      const legacyKey = def.legacyPrefix ? `${def.legacyPrefix}${col.legacySuffix}` : '';
      const raw = getSavedValue(existingData, savedValues, id, legacyKey) ?? '';
      return `<td style="border: 1px solid #000; padding: 2px; background: #ffffff;"><input type="number" id="${id}" data-form-code="4022" data-save-group="qtyTable" data-qty-role="defect" data-col="${col.key}" class="form-control" style="${INPUT_STYLE}" value="${escapeAttr(raw)}" placeholder="0" /></td>`;
    }).join('');

    return `
              <tr>${groupCell}
                <td style="border: 1px solid #000; background: #f8fafc; font-weight: 700; padding: 4px; color: #000;">
                  ${def.label}
                </td>
                ${cells}
              </tr>`;
  }).join('');

  const sumCells = F4022_QTY_COLS
    .map(col => `<td id="f4022_def_sum_${col.key}" data-form-code="4022" data-qty-role="defect-sum" data-col="${col.key}" style="border: 1px solid #000; padding: 6px; color: var(--accent-rose); background: #f1f5f9; font-weight: 700;">${colDefectSums[col.key] ?? 0}</td>`)
    .join('');

  return `
      <div class="card f4022-qty-card" data-form-code="4022" style="padding: 16px; margin-bottom: 16px;">
        <label style="font-size: 14px; font-weight: 700; color: var(--accent-blue); margin-bottom: 8px; display: block;">
          📊 <span class="sec-num"></span> 생산실적 및 불량 현황
        </label>

        <input type="hidden" id="targetQty" value="${totalPlan}" />
        <input type="hidden" id="actualQty" value="${totalActual}" />
        <input type="hidden" id="defectQty" value="${totalDefect}" />

        <div style="overflow-x: auto;">
          <table id="f4022QtyTable" data-form-code="4022" style="width: 100%; border-collapse: collapse; border: 2px solid #000; text-align: center; font-size: 11px; background: #fff; font-family: 'Noto Sans KR', sans-serif;">
            <thead>
              <tr style="font-weight: 700; color: #000; background: #e8eef5;">
                <th colspan="2" style="border: 1px solid #000; padding: 6px; background: #e8eef5; color: #000;">구 분(Division)</th>
                ${colHeaders}
              </tr>
            </thead>
            <tbody>
              <!-- 1. 생산량 (Q,TY) -->
              <tr>
                <td rowspan="2" style="border: 1px solid #000; background: #f1f5f9; font-weight: 700; padding: 4px; vertical-align: middle; color: #000;">
                  생산량(Q,TY)
                </td>
                <td style="border: 1px solid #000; background: #f8fafc; font-weight: 700; padding: 4px; color: #000;">
                  계획(P)
                </td>
                ${planCells}
              </tr>
              <tr>
                <td style="border: 1px solid #000; background: #f8fafc; font-weight: 700; padding: 4px; color: #000;">
                  실적(O)
                </td>
                ${actCells}
              </tr>

              <!-- 2. 공정간불량 (Process Badness) -->
              ${defectRowsHtml}

              <!-- 3. 불량합계 (Total) -->
              <tr style="font-weight: 700;">
                <td colspan="2" style="border: 1px solid #000; padding: 8px; color: var(--accent-rose); background: #f1f5f9;">
                  불량합계(Total)
                </td>
                ${sumCells}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
}

export function calcF4022QtySummary(qtySection, container = null) {
  if (!qtySection) return;
  const currentValues = {};
  qtySection.querySelectorAll('[data-form-code="4022"][data-save-group="qtyTable"]').forEach(el => {
    if (el.id) currentValues[el.id] = el.value;
  });

  const { totalPlan, totalActual, totalDefect, colDefectSums } = computeF4022Totals(null, currentValues);

  F4022_QTY_COLS.forEach(col => {
    const sumCell = qtySection.querySelector(`#f4022_def_sum_${col.key}`);
    if (sumCell) sumCell.textContent = String(colDefectSums[col.key] ?? 0);
  });

  const roots = [qtySection, container].filter(Boolean);
  roots.forEach(root => {
    const targetInput = root.querySelector('#targetQty');
    const actualInput = root.querySelector('#actualQty');
    const defectInput = root.querySelector('#defectQty');
    if (targetInput) targetInput.value = String(totalPlan);
    if (actualInput) actualInput.value = String(totalActual);
    if (defectInput) defectInput.value = String(totalDefect);
  });
}

export function renderF4022QtySection(qtySection, ctx = {}) {
  const saved = {};
  qtySection.querySelectorAll('[data-form-code="4022"][data-save-group="qtyTable"]').forEach(el => {
    if (el.id && el.value !== '') saved[el.id] = el.value;
  });

  qtySection.innerHTML = renderF4022QtySectionHTML(ctx.existingData || null, saved);

  if (qtySection.dataset.f4022Bound !== '1') {
    qtySection.dataset.f4022Bound = '1';
    qtySection.addEventListener('input', () => calcF4022QtySummary(qtySection, ctx.container));
  }
  calcF4022QtySummary(qtySection, ctx.container);
}
