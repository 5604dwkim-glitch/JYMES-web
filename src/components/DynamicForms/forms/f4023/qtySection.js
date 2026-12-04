/**
 * 양식 고유 번호 #4023 (기아 LQ2a / HOOD SIDE / 후가공)
 * "5. 생산실적 및 불량 현황" 전용 렌더러
 *
 * - 구분(Division): LH / RH 2열 구성 (`FL`, `FR`)
 * - 생산량(Q,TY): 계획(기본 300) / 실적
 * - 압출소재불량(Extrusion Badness): 스코치(Scortch), 외면흠 (Scratch), 후로킹 (Flock,g), 오염(Contamination)
 * - 조인트 불량 (Poor joint): 떨어짐(Dropped), 양부족(lack of quantity), 단차(a step difference),
 *   기포(Air bubbles), 씹힘(Chewing), 찌꺼기(worthless), 기타(etc)
 * - 후가공 불량 (Bad post-processing): 사상불량(trimming N.G), 오염(Pollution), 기타(etc)
 * - 불량 합계(Sum Defects): LH / RH 열별 자동 합산
 * - 모든 입력칸 ID 는 `f4023_` 접두사 + `data-save-group="qtyTable"` 및 명시적 `data-*` 속성만 사용
 *   (GEMINI.md 원칙 1·2·8·9·10·11·12·13·16)
 * - 과거 #4003 공유 시 `f4003_*` 키로 저장된 #4023 일보 읽기 하위 호환 유지
 */

export const F4023_QTY_COLS = [
  { key: 'FL', label: 'LH', defaultPlan: 300 },
  { key: 'FR', label: 'RH', defaultPlan: 300 }
];

export const F4023_DEFECT_GROUPS = [
  {
    groupLabel: '압출소재불량<br>(Extrusion<br>Badness)',
    items: [
      { key: 'ext_scorch', label: '스코치(Scortch)' },
      { key: 'ext_scratch', label: '외면흠 (Scratch)' },
      { key: 'ext_flock', label: '후로킹 (Flock,g)' },
      { key: 'ext_contam', label: '오염<br>(Contamination)' }
    ]
  },
  {
    groupLabel: '조인트<br>불량<br>(Poor joint)',
    items: [
      { key: 'joint_drop', label: '떨어짐<br>(Dropped)', legacyIdPrefix: 'f4003_def_joint_drop_' },
      { key: 'joint_lack', label: '양부족<br>(lack of quantity)', legacyIdPrefix: 'f4003_def_joint_lack_' },
      { key: 'joint_step', label: '단차<br>(a step difference)', legacyIdPrefix: 'f4003_def_joint_step_' },
      { key: 'joint_bubble', label: '기포<br>(Air bubbles)', legacyIdPrefix: 'f4003_def_joint_bubble_' },
      { key: 'joint_chew', label: '씹힘<br>(Chewing)', legacyIdPrefix: 'f4003_def_joint_chew_' },
      { key: 'joint_scrap', label: '찌꺼기<br>(worthless)', legacyIdPrefix: 'f4003_def_joint_scrap_' },
      { key: 'joint_etc', label: '기타(etc)', legacyIdPrefix: 'f4003_def_joint_etc_' }
    ]
  },
  {
    groupLabel: '후가공<br>불량<br>(Bad post-<br>processing)',
    items: [
      { key: 'post_trim', label: '사상불량<br>(trimming N.G)', legacyIdPrefix: 'f4003_def_post_trim_', legacyPrefix: 'proc_cut_' },
      { key: 'post_poll', label: '오염<br>(Pollution)', legacyIdPrefix: 'f4003_def_post_poll_', legacyPrefix: 'ext_contam_' },
      { key: 'post_etc', label: '기타(etc)', legacyIdPrefix: 'f4003_def_post_etc_', legacyPrefix: 'proc_oth_' }
    ]
  }
];

export const F4023_ALL_DEFECTS = F4023_DEFECT_GROUPS.flatMap(g => g.items);

const INPUT_STYLE = 'width: 100%; border: none; text-align: center; font-size: 10px; padding: 2px 0px; background: transparent; outline: none; box-sizing: border-box;';

function escapeAttr(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getSavedValue(existingData, savedValues, newId, legacyKeys = []) {
  if (savedValues[newId] !== undefined) return savedValues[newId];
  const qtyTable = existingData?.qtyTable || {};
  if (qtyTable[newId] !== undefined) return qtyTable[newId];
  for (const lk of legacyKeys) {
    if (savedValues[lk] !== undefined) return savedValues[lk];
    if (qtyTable[lk] !== undefined) return qtyTable[lk];
    if (existingData && existingData[lk] !== undefined) return existingData[lk];
  }
  return undefined;
}

function buildDefectLegacyKeys(def, colKey) {
  const keys = [];
  if (def.legacyIdPrefix) keys.push(`${def.legacyIdPrefix}${colKey}`);
  if (def.legacyPrefix) keys.push(`${def.legacyPrefix}${colKey}`);
  return keys;
}

export function computeF4023Totals(existingData, savedValues = {}) {
  let totalPlan = 0;
  let totalActual = 0;
  let totalDefect = 0;
  const colDefectSums = {};

  F4023_QTY_COLS.forEach(col => {
    const planRaw = getSavedValue(existingData, savedValues, `f4023_plan_${col.key}`, [
      `f4003_plan_${col.key}`,
      `qty_plan_${col.key}`,
      `plan_${col.key}`
    ]);
    const actRaw = getSavedValue(existingData, savedValues, `f4023_act_${col.key}`, [
      `f4003_act_${col.key}`,
      `qty_act_${col.key}`,
      `act_${col.key}`
    ]);
    totalPlan += Number(planRaw !== undefined && planRaw !== '' ? planRaw : col.defaultPlan) || 0;
    totalActual += Number(actRaw) || 0;

    let sum = 0;
    F4023_ALL_DEFECTS.forEach(def => {
      const id = `f4023_def_${def.key}_${col.key}`;
      const raw = getSavedValue(existingData, savedValues, id, buildDefectLegacyKeys(def, col.key));
      sum += Number(raw) || 0;
    });
    colDefectSums[col.key] = sum;
    totalDefect += sum;
  });

  return { totalPlan, totalActual, totalDefect, colDefectSums };
}

/**
 * @param {Object | null} existingData 기존 저장 일보
 * @param {Object} savedValues DOM에서 수집된 현재 값 맵 (재렌더 보존용)
 */
export function renderF4023QtySectionHTML(existingData = null, savedValues = {}) {
  const { totalPlan, totalActual, totalDefect, colDefectSums } = computeF4023Totals(existingData, savedValues);

  const colHeaders = F4023_QTY_COLS
    .map(col => `<th scope="col" style="border: 1px solid #000; padding: 8px 4px; font-size: 12px; color: #000; width: 35%; background: #e8eef5;">${col.label}</th>`)
    .join('\n                ');

  const planCells = F4023_QTY_COLS.map(col => {
    const id = `f4023_plan_${col.key}`;
    const raw = getSavedValue(existingData, savedValues, id, [
      `f4003_plan_${col.key}`,
      `qty_plan_${col.key}`,
      `plan_${col.key}`
    ]);
    const val = raw !== undefined && raw !== '' ? raw : col.defaultPlan;
    return `<td style="border: 1px solid #000; padding: 2px; background: #ffffff;"><input type="number" id="${id}" data-form-code="4023" data-save-group="qtyTable" data-qty-role="plan" data-col="${col.key}" class="form-control" style="${INPUT_STYLE}" value="${escapeAttr(val)}" placeholder="0" /></td>`;
  }).join('\n                ');

  const actCells = F4023_QTY_COLS.map(col => {
    const id = `f4023_act_${col.key}`;
    const raw = getSavedValue(existingData, savedValues, id, [
      `f4003_act_${col.key}`,
      `qty_act_${col.key}`,
      `act_${col.key}`
    ]) ?? '';
    return `<td style="border: 1px solid #000; padding: 2px; background: #ffffff;"><input type="number" id="${id}" data-form-code="4023" data-save-group="qtyTable" data-qty-role="actual" data-col="${col.key}" class="form-control" style="${INPUT_STYLE}" value="${escapeAttr(raw)}" placeholder="0" /></td>`;
  }).join('\n                ');

  const defectRowsHtml = F4023_DEFECT_GROUPS.map(group =>
    group.items.map((def, idx) => {
      const groupCell = idx === 0
        ? `\n                <td rowspan="${group.items.length}" style="border: 1px solid #000; padding: 6px 4px; background: #f1f5f9; font-weight: 700; color: #000; vertical-align: middle; line-height: 1.3;">\n                  ${group.groupLabel}\n                </td>`
        : '';

      const inputCells = F4023_QTY_COLS.map(col => {
        const id = `f4023_def_${def.key}_${col.key}`;
        const raw = getSavedValue(existingData, savedValues, id, buildDefectLegacyKeys(def, col.key)) ?? '';
        return `<td style="border: 1px solid #000; padding: 2px; background: #ffffff;"><input type="number" id="${id}" data-form-code="4023" data-save-group="qtyTable" data-qty-role="defect" data-col="${col.key}" class="form-control" style="${INPUT_STYLE}" value="${escapeAttr(raw)}" placeholder="0" /></td>`;
      }).join('\n                ');

      return `
              <tr>${groupCell}
                <td style="border: 1px solid #000; padding: 5px 4px; background: #f8fafc; font-weight: 700; color: #000; line-height: 1.25;">
                  ${def.label}
                </td>
                ${inputCells}
              </tr>`;
    }).join('')
  ).join('');

  const sumCells = F4023_QTY_COLS.map(col =>
    `<td id="f4023_def_sum_${col.key}" data-form-code="4023" data-qty-role="defect-sum" data-col="${col.key}" style="border: 1px solid #000; padding: 6px; background: #f1f5f9; color: var(--accent-rose); font-weight: 700;">${colDefectSums[col.key] ?? 0}</td>`
  ).join('\n                ');

  return `
      <div class="card f4023-qty-card" data-form-code="4023" style="padding: 16px; margin-bottom: 16px;">
        <label style="font-size: 14px; font-weight: 700; color: var(--accent-blue); margin-bottom: 8px; display: block;">
          📊 <span class="sec-num"></span> 생산실적 및 불량 현황
        </label>

        <input type="hidden" id="targetQty" value="${totalPlan}" />
        <input type="hidden" id="actualQty" value="${totalActual}" />
        <input type="hidden" id="defectQty" value="${totalDefect}" />

        <div style="overflow-x: auto;">
          <table id="f4023QtyTable" data-form-code="4023" style="width: 100%; border-collapse: collapse; border: 2px solid #000; text-align: center; font-size: 11px; background: #fff; font-family: 'Noto Sans KR', sans-serif;">
            <thead>
              <tr style="background: #e8eef5; font-weight: 700;">
                <th colspan="2" style="border: 1px solid #000; padding: 8px 4px; font-size: 12px; color: #000; width: 30%; background: #e8eef5;">
                  구 분(Division)
                </th>
                ${colHeaders}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td rowspan="2" style="border: 1px solid #000; padding: 6px; background: #f1f5f9; font-weight: 700; color: #000; vertical-align: middle; width: 15%;">
                  생산량(Q,TY)
                </td>
                <td style="border: 1px solid #000; padding: 6px; background: #f8fafc; font-weight: 700; color: #000; width: 15%;">
                  계획
                </td>
                ${planCells}
              </tr>
              <tr>
                <td style="border: 1px solid #000; padding: 6px; background: #f8fafc; font-weight: 700; color: #000;">
                  실적
                </td>
                ${actCells}
              </tr>
              ${defectRowsHtml}
              <tr style="background: #f1f5f9; font-weight: 700;">
                <td colspan="2" style="border: 1px solid #000; padding: 8px; background: #f1f5f9; color: var(--accent-rose);">
                  불량 합계(Sum Defects)
                </td>
                ${sumCells}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
}

export function calcF4023QtySummary(qtySection, container = null) {
  if (!qtySection) return;
  const currentValues = {};
  qtySection.querySelectorAll('[data-form-code="4023"][data-save-group="qtyTable"]').forEach(el => {
    if (el.id) currentValues[el.id] = el.value;
  });

  const { totalPlan, totalActual, totalDefect, colDefectSums } = computeF4023Totals(null, currentValues);

  F4023_QTY_COLS.forEach(col => {
    const sumCell = qtySection.querySelector(`#f4023_def_sum_${col.key}`);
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

export function renderF4023QtySection(qtySection, ctx = {}) {
  const saved = {};
  qtySection.querySelectorAll('[data-form-code="4023"][data-save-group="qtyTable"]').forEach(el => {
    if (el.id && el.value !== '') saved[el.id] = el.value;
  });

  qtySection.innerHTML = renderF4023QtySectionHTML(ctx.existingData || null, saved);

  if (qtySection.dataset.f4023Bound !== '1') {
    qtySection.dataset.f4023Bound = '1';
    qtySection.addEventListener('input', () => calcF4023QtySummary(qtySection, ctx.container));
  }
  calcF4023QtySummary(qtySection, ctx.container);
}
