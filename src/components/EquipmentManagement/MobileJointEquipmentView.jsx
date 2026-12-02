import React, { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  serverTimestamp,
  updateDoc,
  writeBatch
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import {
  fetchEquipmentSets,
  invalidateEquipmentSetsCache,
  invalidateEquipmentsCache
} from '../../services/firestore';
import {
  getCategoryMeta,
  getEquipmentCategory,
  getEquipmentSetCategory
} from '../../constants/equipmentCategories';
import {
  collectUnapprovedEquipmentTpmLogs,
  evaluateEquipmentDayTpm,
  getSavedManagerStamp,
  hasEquipmentTpmLog,
  saveManagerStamp
} from '../../constants/tpmLogTemplate';
import { printEquipmentSetCard } from '../../utils/printEquipmentSet';
import { printEquipmentLabels } from '../../utils/printEquipmentLabels';

const SET_SORT_STORAGE_KEY = 'jymes_eq_set_sort_order';

const STATUS_PRIORITY = {
  issue_pending: 0,
  pending: 1,
  issue_confirmed: 2,
  confirmed: 3,
  unchecked: 4
};

function compareNaturalText(a, b) {
  return String(a || '').localeCompare(String(b || ''), 'ko', {
    numeric: true,
    sensitivity: 'base'
  });
}

function getInitialSetSortOrder() {
  try {
    const saved = window.localStorage.getItem(SET_SORT_STORAGE_KEY);
    if (saved === 'asc' || saved === 'desc') return saved;
  } catch {
    // ignore storage errors
  }
  return 'asc';
}

function getTodayLocalYmd() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function shiftDateYmd(ymd, deltaDays) {
  const [y, m, d] = String(ymd || '').split('-').map(Number);
  const dt = y && m && d ? new Date(y, m - 1, d) : new Date();
  dt.setDate(dt.getDate() + deltaDays);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

function calcElapsedDays(recordYmd, baseYmd) {
  const [ry, rm, rd] = String(recordYmd || '').split('-').map(Number);
  const [by, bm, bd] = String(baseYmd || '').split('-').map(Number);
  if (!ry || !rm || !rd || !by || !bm || !bd) return 0;
  const t1 = new Date(ry, rm - 1, rd).getTime();
  const t2 = new Date(by, bm - 1, bd).getTime();
  return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
}

function getEquipStatusStyle(status) {
  switch (status) {
    case '정상':
      return {
        border: '#10b981',
        badgeBg: '#dcfce7',
        badgeColor: '#166534',
        badgeBorder: '#86efac'
      };
    case '수리중':
      return {
        border: '#f59e0b',
        badgeBg: '#fef3c7',
        badgeColor: '#92400e',
        badgeBorder: '#fcd34d'
      };
    case '고장':
      return {
        border: '#ef4444',
        badgeBg: '#fee2e2',
        badgeColor: '#991b1b',
        badgeBorder: '#fca5a5'
      };
    default:
      return {
        border: '#94a3b8',
        badgeBg: '#f1f5f9',
        badgeColor: '#475569',
        badgeBorder: '#cbd5e1'
      };
  }
}

/**
 * 설비 관리 - 조인트 설비 모바일 전용 뷰
 * - 가로 스크롤 없이 모바일 화면 폭(100%)에 맞춰
 *   1) 설비 리스트 (검색, 라인·상태·분류 빠른 필터, 설비 카드 피드 및 이력카드/수리의뢰/TPM 원터치 연동)
 *   2) 설비 셋트 구성 (셋트 카드 조회, 신규 셋트 편성, 이름 수정, QR/라벨 출력)
 *   3) TPM 일지 현황 (미승인 일괄 확인, 일자별 점검 상태 필터 및 이상 설비 수리의뢰 연동)
 *   3가지 탭을 통합 제공합니다.
 */
export default function MobileJointEquipmentView({
  activeTab = 'list',
  onChangeTab,
  equipments = [],
  loading = false,
  onRefresh,
  onRefreshSilent,
  onSwitchToPc,
  onOpenCreate,
  onOpenEdit,
  onOpenHistory,
  onOpenRepair,
  onOpenTpmLog,
  onDelete
}) {
  const { userRole } = useAuth();
  const isAdmin = userRole?.role === 'admin';
  const categoryMeta = getCategoryMeta('joint');

  // ── 설비 셋트 데이터 (리스트 배지 · 셋트 구성 · TPM 일지 공통 활용) ──
  const [allEquipmentSets, setAllEquipmentSets] = useState([]);
  const [setsLoading, setSetsLoading] = useState(true);

  const loadEquipmentSets = async (forceRefresh = false) => {
    setSetsLoading(true);
    try {
      const raw = await fetchEquipmentSets(forceRefresh);
      setAllEquipmentSets(Array.isArray(raw) ? raw : []);
    } catch (err) {
      console.error('Failed to load equipment sets for mobile view:', err);
    } finally {
      setSetsLoading(false);
    }
  };

  useEffect(() => {
    loadEquipmentSets(false);
  }, []);

  const jointEquipments = useMemo(
    () => equipments.filter((eq) => getEquipmentCategory(eq) === 'joint'),
    [equipments]
  );

  const jointSets = useMemo(
    () => allEquipmentSets.filter((s) => getEquipmentSetCategory(s) === 'joint'),
    [allEquipmentSets]
  );

  const equipmentById = useMemo(() => {
    const map = new Map();
    jointEquipments.forEach((eq) => {
      if (eq?.id) map.set(eq.id, eq);
    });
    return map;
  }, [jointEquipments]);

  const equipmentByCode = useMemo(() => {
    const map = new Map();
    jointEquipments.forEach((eq) => {
      const code = eq?.code ? String(eq.code).trim() : '';
      if (code) map.set(code, eq);
    });
    return map;
  }, [jointEquipments]);

  // 설비별 소속 셋트 매핑 (전체 조인트 셋트 기준)
  const eqToSetMap = useMemo(() => {
    const byId = new Map();
    const byCode = new Map();
    jointSets.forEach((s) => {
      if (Array.isArray(s.equipmentIds)) {
        s.equipmentIds.forEach((id) => {
          if (id && !byId.has(id)) byId.set(id, s);
        });
      }
      if (Array.isArray(s.equipments)) {
        s.equipments.forEach((item) => {
          if (item?.id && !byId.has(item.id)) byId.set(item.id, s);
          const code = item?.code ? String(item.code).trim() : '';
          if (code && !byCode.has(code)) byCode.set(code, s);
        });
      }
    });
    return { byId, byCode };
  }, [jointSets]);

  const getMatchedSet = (eq) => {
    if (!eq) return null;
    const codeStr = eq.code ? String(eq.code).trim() : '';
    return eqToSetMap.byId.get(eq.id) || (codeStr ? eqToSetMap.byCode.get(codeStr) : null) || null;
  };

  // ════════════════════════════════════════════════════════════════
  // 1. [설비 리스트] 탭 상태 및 필터 계산
  // ════════════════════════════════════════════════════════════════
  const [listSearch, setListSearch] = useState('');
  const [listLocationFilter, setListLocationFilter] = useState('ALL');
  const [listStatusFilter, setListStatusFilter] = useState('ALL');
  const [listTypeFilter, setListTypeFilter] = useState('ALL');
  const [expandedEqIds, setExpandedEqIds] = useState(() => new Set());

  const toggleExpandEq = (eqId) => {
    setExpandedEqIds((prev) => {
      const next = new Set(prev);
      if (next.has(eqId)) next.delete(eqId);
      else next.add(eqId);
      return next;
    });
  };

  const listSummary = useMemo(() => {
    let normal = 0;
    let issue = 0;
    let tpmTarget = 0;
    const locCounts = new Map();
    const typeCounts = new Map();
    const statusCounts = { 정상: 0, 수리중: 0, 고장: 0, 폐기: 0 };

    jointEquipments.forEach((eq) => {
      const st = String(eq.status || '정상').trim() || '정상';
      if (st === '정상') normal += 1;
      else if (st === '수리중' || st === '고장') issue += 1;
      if (statusCounts[st] !== undefined) statusCounts[st] += 1;
      else statusCounts[st] = 1;

      if (hasEquipmentTpmLog(eq)) tpmTarget += 1;

      const loc = String(eq.location || '').trim() || '미지정';
      locCounts.set(loc, (locCounts.get(loc) || 0) + 1);

      const tp = String(eq.type || '').trim() || '기타';
      typeCounts.set(tp, (typeCounts.get(tp) || 0) + 1);
    });

    const locations = Array.from(locCounts.entries()).sort(([a], [b]) => {
      if (a === '미지정' && b !== '미지정') return 1;
      if (b === '미지정' && a !== '미지정') return -1;
      return compareNaturalText(a, b);
    });

    const types = Array.from(typeCounts.entries()).sort(([a], [b]) => compareNaturalText(a, b));

    return {
      total: jointEquipments.length,
      normal,
      issue,
      tpmTarget,
      locations,
      types,
      statusCounts
    };
  }, [jointEquipments]);

  const filteredListEquipments = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return jointEquipments.filter((eq) => {
      const loc = String(eq.location || '').trim() || '미지정';
      const st = String(eq.status || '정상').trim() || '정상';
      const tp = String(eq.type || '').trim() || '기타';

      if (listLocationFilter !== 'ALL' && loc !== listLocationFilter) return false;
      if (listStatusFilter === 'ISSUE') {
        if (st !== '수리중' && st !== '고장') return false;
      } else if (listStatusFilter !== 'ALL' && st !== listStatusFilter) {
        return false;
      }
      if (listTypeFilter !== 'ALL' && tp !== listTypeFilter) return false;

      if (q) {
        const matchedSet = getMatchedSet(eq);
        const hay = [
          eq.code,
          eq.name,
          eq.location,
          eq.type,
          eq.spec,
          eq.manufacturer,
          eq.ownership,
          eq.assetNo,
          matchedSet?.name
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jointEquipments, listSearch, listLocationFilter, listStatusFilter, listTypeFilter, eqToSetMap]);

  const isListFiltered =
    Boolean(listSearch.trim()) ||
    listLocationFilter !== 'ALL' ||
    listStatusFilter !== 'ALL' ||
    listTypeFilter !== 'ALL';

  const resetListFilters = () => {
    setListSearch('');
    setListLocationFilter('ALL');
    setListStatusFilter('ALL');
    setListTypeFilter('ALL');
  };

  // ════════════════════════════════════════════════════════════════
  // 2. [설비 셋트 구성] 탭 상태 및 핸들러
  // ════════════════════════════════════════════════════════════════
  const [showCreateSetPanel, setShowCreateSetPanel] = useState(false);
  const [newSetName, setNewSetName] = useState('');
  const [selectedSetEqIds, setSelectedSetEqIds] = useState([]);
  const [availSearch, setAvailSearch] = useState('');
  const [eqSortOrder, setEqSortOrder] = useState('asc');
  const [setSortOrder, setSetSortOrder] = useState(getInitialSetSortOrder);
  const [setSearchQuery, setSetSearchQuery] = useState('');
  const [editingSetId, setEditingSetId] = useState(null);
  const [editingSetName, setEditingSetName] = useState('');
  const [savingSet, setSavingSet] = useState(false);

  const { availableEquipments, assignedEquipCount } = useMemo(() => {
    const assignedIds = new Set();
    const assignedCodes = new Set();

    jointSets.forEach((s) => {
      if (Array.isArray(s.equipmentIds)) {
        s.equipmentIds.forEach((id) => {
          if (id) assignedIds.add(id);
        });
      }
      if (Array.isArray(s.equipments)) {
        s.equipments.forEach((item) => {
          if (item?.id) assignedIds.add(item.id);
          const code = item?.code ? String(item.code).trim() : '';
          if (code) assignedCodes.add(code);
        });
      }
    });

    const avail = jointEquipments.filter((eq) => {
      if (assignedIds.has(eq.id)) return false;
      const eqCode = eq.code ? String(eq.code).trim() : '';
      if (eqCode && assignedCodes.has(eqCode)) return false;
      return true;
    });

    avail.sort((a, b) => {
      const cmp = compareNaturalText(a.code || a.name, b.code || b.name);
      if (cmp !== 0) return eqSortOrder === 'asc' ? cmp : -cmp;
      return compareNaturalText(a.name, b.name);
    });

    return {
      availableEquipments: avail,
      assignedEquipCount: jointEquipments.length - avail.length
    };
  }, [jointEquipments, jointSets, eqSortOrder]);

  const filteredAvailableEquipments = useMemo(() => {
    const q = availSearch.trim().toLowerCase();
    if (!q) return availableEquipments;
    return availableEquipments.filter((eq) =>
      `${eq.code || ''} ${eq.name || ''} ${eq.type || ''} ${eq.location || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [availableEquipments, availSearch]);

  const sortedJointSets = useMemo(() => {
    const q = setSearchQuery.trim().toLowerCase();
    const list = jointSets.filter((s) => {
      if (!q) return true;
      const eqHay = (s.equipments || [])
        .map((it) => `${it.code || ''} ${it.name || ''}`)
        .join(' ');
      return `${s.name || ''} ${eqHay}`.toLowerCase().includes(q);
    });
    list.sort((a, b) => {
      const cmp = compareNaturalText(a.name, b.name);
      if (cmp !== 0) return setSortOrder === 'asc' ? cmp : -cmp;
      return compareNaturalText(a.id, b.id);
    });
    return list;
  }, [jointSets, setSortOrder, setSearchQuery]);

  const handleChangeSetSortOrder = (nextOrder) => {
    setSetSortOrder(nextOrder);
    try {
      window.localStorage.setItem(SET_SORT_STORAGE_KEY, nextOrder);
    } catch {
      // ignore
    }
  };

  const resolveSetEquipments = (set) => {
    if (Array.isArray(set?.equipments) && set.equipments.length > 0) {
      return set.equipments.map((item) => {
        const codeKey = item?.code ? String(item.code).trim() : '';
        const live =
          (item?.id && equipmentById.get(item.id)) ||
          (codeKey && equipmentByCode.get(codeKey)) ||
          null;
        return {
          liveEq: live,
          id: live?.id || item?.id || '',
          code: live?.code || item?.code || '',
          name: live?.name || item?.name || '',
          type: live?.type || item?.type || '',
          spec: live?.spec || item?.spec || '',
          manufacturer: live?.manufacturer || item?.manufacturer || '',
          location: live?.location || item?.location || '',
          status: live?.status || '정상'
        };
      });
    }
    if (Array.isArray(set?.equipmentIds) && set.equipmentIds.length > 0) {
      return set.equipmentIds
        .map((id) => equipmentById.get(id))
        .filter(Boolean)
        .map((live) => ({
          liveEq: live,
          id: live.id,
          code: live.code || '',
          name: live.name || '',
          type: live.type || '',
          spec: live.spec || '',
          manufacturer: live.manufacturer || '',
          location: live.location || '',
          status: live.status || '정상'
        }));
    }
    return [];
  };

  const handleToggleCreateSetEq = (eqId) => {
    setSelectedSetEqIds((prev) =>
      prev.includes(eqId) ? prev.filter((id) => id !== eqId) : [...prev, eqId]
    );
  };

  const handleCreateSet = async (e) => {
    e.preventDefault();
    if (!newSetName.trim()) {
      alert('셋트 이름을 입력해주세요.');
      return;
    }
    const availIdSet = new Set(availableEquipments.map((eq) => eq.id));
    const validIds = selectedSetEqIds.filter((id) => availIdSet.has(id));
    if (validIds.length === 0) {
      alert('설비를 1개 이상 선택해주세요.');
      return;
    }
    setSavingSet(true);
    try {
      const selectedEquips = availableEquipments
        .filter((eq) => validIds.includes(eq.id))
        .map((eq) => ({
          id: eq.id,
          code: eq.code,
          name: eq.name,
          type: eq.type || '',
          spec: eq.spec || '',
          manufacturer: eq.manufacturer || ''
        }));

      await addDoc(collection(db, 'equipment_sets'), {
        name: newSetName.trim(),
        category: 'joint',
        equipmentIds: validIds,
        equipments: selectedEquips,
        createdAt: serverTimestamp()
      });

      setNewSetName('');
      setSelectedSetEqIds([]);
      setAvailSearch('');
      setShowCreateSetPanel(false);
      invalidateEquipmentSetsCache();
      await loadEquipmentSets(true);
      alert('설비 셋트가 구성되었습니다.');
    } catch (err) {
      console.error(err);
      alert('저장 중 오류가 발생했습니다.');
    } finally {
      setSavingSet(false);
    }
  };

  const handleSaveSetName = async (set) => {
    const trimmed = editingSetName.trim();
    if (!trimmed) {
      alert('셋트 이름을 입력해주세요.');
      return;
    }
    if (trimmed === (set.name || '').trim()) {
      setEditingSetId(null);
      setEditingSetName('');
      return;
    }
    setSavingSet(true);
    try {
      await updateDoc(doc(db, 'equipment_sets', set.id), { name: trimmed });
      invalidateEquipmentSetsCache();
      setAllEquipmentSets((prev) =>
        prev.map((item) => (item.id === set.id ? { ...item, name: trimmed } : item))
      );
      setEditingSetId(null);
      setEditingSetName('');
    } catch (err) {
      console.error(err);
      alert('셋트 이름 수정 중 오류가 발생했습니다.');
    } finally {
      setSavingSet(false);
    }
  };

  const handleDeleteSet = async (setId) => {
    if (!window.confirm('이 설비 셋트를 삭제하시겠습니까?')) return;
    try {
      await deleteDoc(doc(db, 'equipment_sets', setId));
      invalidateEquipmentSetsCache();
      if (editingSetId === setId) {
        setEditingSetId(null);
        setEditingSetName('');
      }
      await loadEquipmentSets(true);
    } catch (err) {
      console.error(err);
      alert('삭제 중 오류가 발생했습니다.');
    }
  };

  // ════════════════════════════════════════════════════════════════
  // 3. [TPM 일지] 탭 상태 및 평가/승인 계산
  // ════════════════════════════════════════════════════════════════
  const todayYmd = getTodayLocalYmd();
  const [selectedDate, setSelectedDate] = useState(getTodayLocalYmd);
  const [tpmSetFilter, setTpmSetFilter] = useState('ALL');
  const [tpmStatusFilter, setTpmStatusFilter] = useState('ALL');
  const [tpmSearch, setTpmSearch] = useState('');
  const [unapprovedSubFilter, setUnapprovedSubFilter] = useState('ALL');
  const [isUnapprovedCollapsed, setIsUnapprovedCollapsed] = useState(false);
  const [selectedUnapprovedKeys, setSelectedUnapprovedKeys] = useState([]);
  const [submittingStamp, setSubmittingStamp] = useState(false);
  const [managerStampInput, setManagerStampInput] = useState(() =>
    getSavedManagerStamp(userRole?.workerName)
  );

  const tpmEquipments = useMemo(
    () => jointEquipments.filter(hasEquipmentTpmLog),
    [jointEquipments]
  );

  const tpmEqIdSet = useMemo(() => new Set(tpmEquipments.map((eq) => eq.id)), [tpmEquipments]);
  const tpmEqCodeSet = useMemo(() => {
    const s = new Set();
    tpmEquipments.forEach((eq) => {
      const code = eq?.code ? String(eq.code).trim() : '';
      if (code) s.add(code);
    });
    return s;
  }, [tpmEquipments]);

  const tpmEquipmentSets = useMemo(
    () =>
      jointSets
        .filter((s) => {
          const hasId =
            Array.isArray(s.equipmentIds) && s.equipmentIds.some((id) => tpmEqIdSet.has(id));
          const hasObj =
            Array.isArray(s.equipments) &&
            s.equipments.some((item) => {
              if (item?.id && tpmEqIdSet.has(item.id)) return true;
              const code = item?.code ? String(item.code).trim() : '';
              return Boolean(code && tpmEqCodeSet.has(code));
            });
          return hasId || hasObj;
        })
        .slice()
        .sort((a, b) => compareNaturalText(a.name, b.name)),
    [jointSets, tpmEqIdSet, tpmEqCodeSet]
  );

  const parsedDate = useMemo(() => {
    const [y, m, d] = String(selectedDate || '').split('-').map(Number);
    if (!y || !m || !d) {
      const now = new Date();
      return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
    }
    return { year: y, month: m, day: d };
  }, [selectedDate]);

  const allUnapprovedRows = useMemo(() => {
    const rows = [];
    tpmEquipments.forEach((eq) => {
      const matchedSet = getMatchedSet(eq);
      const setId = matchedSet?.id || 'UNASSIGNED';
      const setName = matchedSet?.name || '';
      const entries = collectUnapprovedEquipmentTpmLogs(eq);
      entries.forEach((entry) => {
        rows.push({
          rowKey: `${eq.id}__${entry.date}`,
          eq,
          setId,
          setName,
          year: entry.year,
          month: entry.month,
          day: entry.day,
          date: entry.date,
          logKey: entry.logKey,
          evalResult: entry.evalResult,
          elapsedDays: calcElapsedDays(entry.date, todayYmd)
        });
      });
    });
    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tpmEquipments, eqToSetMap, todayYmd]);

  const unapprovedRows = useMemo(() => {
    const q = tpmSearch.trim().toLowerCase();
    const filtered = allUnapprovedRows.filter((row) => {
      if (tpmSetFilter !== 'ALL' && row.setId !== tpmSetFilter) return false;
      if (q) {
        const hay = `${row.eq.code || ''} ${row.eq.name || ''} ${row.setName || ''} ${row.eq.location || ''} ${row.date}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      const pa = STATUS_PRIORITY[a.evalResult.status] ?? 99;
      const pb = STATUS_PRIORITY[b.evalResult.status] ?? 99;
      if (pa !== pb) return pa - pb;
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      if (a.setName !== b.setName) {
        if (!a.setName) return 1;
        if (!b.setName) return -1;
        const setCmp = compareNaturalText(a.setName, b.setName);
        if (setCmp !== 0) return setCmp;
      }
      return compareNaturalText(a.eq.code || a.eq.name, b.eq.code || b.eq.name);
    });
    return filtered;
  }, [allUnapprovedRows, tpmSetFilter, tpmSearch]);

  const unapprovedCounts = useMemo(() => {
    let carryOver = 0;
    let today = 0;
    let issue = 0;
    let healthy = 0;
    unapprovedRows.forEach((row) => {
      if (row.date < todayYmd) carryOver += 1;
      else if (row.date === todayYmd) today += 1;
      if (row.evalResult.status === 'issue_pending') issue += 1;
      else if (row.evalResult.status === 'pending') healthy += 1;
    });
    return {
      total: unapprovedRows.length,
      carryOver,
      today,
      issue,
      healthy,
      globalTotal: allUnapprovedRows.length
    };
  }, [unapprovedRows, allUnapprovedRows.length, todayYmd]);

  const visibleUnapprovedRows = useMemo(() => {
    if (unapprovedSubFilter === 'CARRYOVER') {
      return unapprovedRows.filter((r) => r.date < todayYmd);
    }
    if (unapprovedSubFilter === 'ISSUE') {
      return unapprovedRows.filter((r) => r.evalResult.status === 'issue_pending');
    }
    return unapprovedRows;
  }, [unapprovedRows, unapprovedSubFilter, todayYmd]);

  useEffect(() => {
    setSelectedUnapprovedKeys([]);
  }, [tpmSetFilter, tpmSearch, unapprovedSubFilter]);

  const evaluatedDailyRows = useMemo(() => {
    const { year, month, day } = parsedDate;
    const q = tpmSearch.trim().toLowerCase();

    const list = tpmEquipments
      .map((eq) => {
        const matchedSet = getMatchedSet(eq);
        const evalResult = evaluateEquipmentDayTpm(eq, year, month, day);
        return {
          eq,
          setId: matchedSet?.id || 'UNASSIGNED',
          setName: matchedSet?.name || '',
          year,
          month,
          day,
          date: selectedDate,
          logKey: evalResult.logKey,
          evalResult
        };
      })
      .filter((row) => {
        if (tpmSetFilter !== 'ALL' && row.setId !== tpmSetFilter) return false;
        if (q) {
          const hay = `${row.eq.code || ''} ${row.eq.name || ''} ${row.setName || ''} ${row.eq.location || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    list.sort((a, b) => {
      const pa = STATUS_PRIORITY[a.evalResult.status] ?? 99;
      const pb = STATUS_PRIORITY[b.evalResult.status] ?? 99;
      if (pa !== pb) return pa - pb;
      if (a.setName !== b.setName) {
        if (!a.setName) return 1;
        if (!b.setName) return -1;
        const setCmp = compareNaturalText(a.setName, b.setName);
        if (setCmp !== 0) return setCmp;
      }
      return compareNaturalText(a.eq.code || a.eq.name, b.eq.code || b.eq.name);
    });
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tpmEquipments, eqToSetMap, parsedDate, selectedDate, tpmSetFilter, tpmSearch]);

  const dailyCounts = useMemo(() => {
    let issuePending = 0;
    let pending = 0;
    let done = 0;
    let unchecked = 0;
    evaluatedDailyRows.forEach(({ evalResult }) => {
      if (evalResult.status === 'issue_pending') issuePending += 1;
      else if (evalResult.status === 'pending') pending += 1;
      else if (evalResult.status === 'confirmed' || evalResult.status === 'issue_confirmed') done += 1;
      else unchecked += 1;
    });
    return {
      total: evaluatedDailyRows.length,
      issuePending,
      pending,
      done,
      unchecked
    };
  }, [evaluatedDailyRows]);

  const visibleDailyRows = useMemo(() => {
    if (tpmStatusFilter === 'ALL') return evaluatedDailyRows;
    if (tpmStatusFilter === 'ISSUE') {
      return evaluatedDailyRows.filter(
        (r) => r.evalResult.status === 'issue_pending' || r.evalResult.status === 'issue_confirmed'
      );
    }
    if (tpmStatusFilter === 'PENDING') {
      return evaluatedDailyRows.filter((r) => r.evalResult.status === 'pending');
    }
    if (tpmStatusFilter === 'DONE') {
      return evaluatedDailyRows.filter(
        (r) => r.evalResult.status === 'confirmed' || r.evalResult.status === 'issue_confirmed'
      );
    }
    if (tpmStatusFilter === 'UNCHECKED') {
      return evaluatedDailyRows.filter((r) => r.evalResult.status === 'unchecked');
    }
    return evaluatedDailyRows;
  }, [evaluatedDailyRows, tpmStatusFilter]);

  const applyBatchManagerStamp = async (targetRows) => {
    if (!isAdmin || submittingStamp || targetRows.length === 0) return;

    const stampVal = saveManagerStamp(managerStampInput);
    setManagerStampInput(stampVal);

    const groupedByEq = new Map();
    targetRows.forEach((row) => {
      const eq = row.eq;
      if (!eq?.id) return;
      const targetDay = row.day ?? parsedDate.day;
      const targetLogKey = row.logKey || row.evalResult?.logKey;
      if (!targetDay || !targetLogKey) return;

      if (!groupedByEq.has(eq.id)) {
        groupedByEq.set(eq.id, { eq, byLogKey: new Map() });
      }
      const entry = groupedByEq.get(eq.id);
      if (!entry.byLogKey.has(targetLogKey)) {
        entry.byLogKey.set(targetLogKey, new Set());
      }
      entry.byLogKey.get(targetLogKey).add(targetDay);
    });

    const eqEntries = Array.from(groupedByEq.values());
    if (eqEntries.length === 0) return;

    setSubmittingStamp(true);
    try {
      const chunkSize = 400;
      for (let i = 0; i < eqEntries.length; i += chunkSize) {
        const slice = eqEntries.slice(i, i + chunkSize);
        const batch = writeBatch(db);

        slice.forEach(({ eq, byLogKey }) => {
          const ref = doc(db, 'equipments', eq.id);
          const payload = {};

          byLogKey.forEach((daySet, logKey) => {
            const existingLog = eq.tpmLogs?.[logKey];
            if (existingLog?.manager && typeof existingLog.manager === 'object') {
              daySet.forEach((d) => {
                payload[`tpmLogs.${logKey}.manager.${d}`] = stampVal;
              });
            } else {
              const mergedManager = { ...(existingLog?.manager || {}) };
              daySet.forEach((d) => {
                mergedManager[d] = stampVal;
              });
              payload[`tpmLogs.${logKey}.manager`] = mergedManager;
            }
          });

          if (Object.keys(payload).length > 0) {
            batch.update(ref, payload);
          }
        });

        await batch.commit();
      }

      setSelectedUnapprovedKeys([]);
      invalidateEquipmentsCache();
      if (onRefreshSilent) await onRefreshSilent();
      else if (onRefresh) await onRefresh();
    } catch (err) {
      console.error('Failed to batch update manager stamps:', err);
      alert('관리자 확인 처리 중 오류가 발생했습니다.');
    } finally {
      setSubmittingStamp(false);
    }
  };

  const handleSingleClearManagerStamp = async (row) => {
    if (!isAdmin || submittingStamp) return;
    const targetDay = row.day ?? parsedDate.day;
    const targetLogKey = row.logKey || row.evalResult.logKey;

    setSubmittingStamp(true);
    try {
      await updateDoc(doc(db, 'equipments', row.eq.id), {
        [`tpmLogs.${targetLogKey}.manager.${targetDay}`]: deleteField()
      });
      invalidateEquipmentsCache();
      if (onRefreshSilent) await onRefreshSilent();
      else if (onRefresh) await onRefresh();
    } catch (err) {
      console.error('Failed to clear manager stamp:', err);
      alert('관리자 확인 취소 중 오류가 발생했습니다.');
    } finally {
      setSubmittingStamp(false);
    }
  };

  const renderTpmStatusBadge = (status) => {
    switch (status) {
      case 'issue_pending':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '2px 7px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 800,
              background: '#fee2e2',
              color: '#b91c1c',
              border: '1px solid #fca5a5',
              whiteSpace: 'nowrap'
            }}
          >
            🔴 이상(미확인)
          </span>
        );
      case 'pending':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '2px 7px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 800,
              background: '#dcfce7',
              color: '#15803d',
              border: '1px solid #86efac',
              whiteSpace: 'nowrap'
            }}
          >
            🟢 점검완료(미확인)
          </span>
        );
      case 'issue_confirmed':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '2px 7px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 800,
              background: '#ffedd5',
              color: '#c2410c',
              border: '1px solid #fdba74',
              whiteSpace: 'nowrap'
            }}
          >
            🟠 이상 확인됨
          </span>
        );
      case 'confirmed':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '2px 7px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 800,
              background: '#dbeafe',
              color: '#1d4ed8',
              border: '1px solid #93c5fd',
              whiteSpace: 'nowrap'
            }}
          >
            🔵 확인 완료
          </span>
        );
      default:
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '2px 7px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 700,
              background: '#f1f5f9',
              color: '#64748b',
              border: '1px solid #cbd5e1',
              whiteSpace: 'nowrap'
            }}
          >
            ⚪ 미점검
          </span>
        );
    }
  };

  const handleRefreshAll = () => {
    if (onRefresh) onRefresh();
    loadEquipmentSets(true);
  };

  return (
    <div data-mobile-joint-equipment="1">
      <style>{`
        [data-mobile-joint-equipment="1"] {
          width: 100%;
          max-width: 100%;
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding-bottom: 24px;
          box-sizing: border-box;
        }
        [data-mobile-joint-equipment="1"] *,
        [data-mobile-joint-equipment="1"] *::before,
        [data-mobile-joint-equipment="1"] *::after {
          box-sizing: border-box;
        }
        [data-mobile-joint-equipment="1"] .mje-sticky-bar {
          position: sticky;
          top: 0;
          z-index: 20;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 10px 10px 0;
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        [data-mobile-joint-equipment="1"] .mje-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 12px;
          min-width: 0;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
        }
        [data-mobile-joint-equipment="1"] .mje-kpi-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        [data-mobile-joint-equipment="1"] .mje-tablist {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 2px;
          border-top: 1px solid #f1f5f9;
        }
        [data-mobile-joint-equipment="1"] .mje-tab {
          background: transparent;
          border: none;
          border-bottom: 2.5px solid transparent;
          padding: 9px 4px 8px;
          font-size: 12.5px;
          font-weight: 700;
          color: #64748b;
          cursor: pointer;
          white-space: nowrap;
          text-align: center;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }
        [data-mobile-joint-equipment="1"] .mje-tab[aria-selected="true"] {
          color: #0f172a;
          font-weight: 900;
          border-bottom-color: #1d4ed8;
        }
        [data-mobile-joint-equipment="1"] .mje-chip-row {
          display: flex;
          gap: 6px;
          overflow-x: auto;
          flex-wrap: nowrap;
          scrollbar-width: none;
          padding-bottom: 2px;
        }
        [data-mobile-joint-equipment="1"] .mje-chip-row::-webkit-scrollbar {
          display: none;
        }
        [data-mobile-joint-equipment="1"] .mje-chip-btn {
          flex: 0 0 auto;
          padding: 5px 10px;
          border-radius: 999px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #475569;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        [data-mobile-joint-equipment="1"] .mje-chip-btn.is-active {
          background: #1d4ed8;
          color: #ffffff;
          border-color: #1d4ed8;
        }
        [data-mobile-joint-equipment="1"] .mje-input {
          width: 100%;
          padding: 7px 10px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          font-family: inherit;
          color: #0f172a;
          background: #ffffff;
        }
        [data-mobile-joint-equipment="1"] .mje-input:focus {
          outline: 2px solid #2563eb;
          outline-offset: 1px;
        }
        [data-mobile-joint-equipment="1"] .mje-action-grid-3 {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 6px;
        }
        [data-mobile-joint-equipment="1"] .mje-action-grid-2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 6px;
        }
        [data-mobile-joint-equipment="1"] .mje-action-btn {
          padding: 7px 6px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          line-height: 1.25;
        }
        @media (pointer: coarse) {
          [data-mobile-joint-equipment="1"] button,
          [data-mobile-joint-equipment="1"] select,
          [data-mobile-joint-equipment="1"] input {
            min-height: 36px;
          }
        }
      `}</style>

      {/* ── 상단 고정 헤더 & 3개 탭 바 ── */}
      <div className="mje-sticky-bar">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '6px',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
            <span style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a', whiteSpace: 'nowrap' }}>
              {categoryMeta.icon} 조인트 설비
            </span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: '#1d4ed8',
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                padding: '2px 7px',
                borderRadius: '999px',
                whiteSpace: 'nowrap'
              }}
            >
              총 {jointEquipments.length}대
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
            <button
              type="button"
              onClick={onOpenCreate}
              style={{
                padding: '4px 9px',
                borderRadius: '8px',
                border: '1px solid #2563eb',
                background: '#2563eb',
                color: '#ffffff',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              + 설비등록
            </button>
            <button
              type="button"
              onClick={handleRefreshAll}
              aria-label="조인트 설비 데이터 새로고침"
              style={{
                padding: '4px 8px',
                borderRadius: '8px',
                border: '1px solid #93c5fd',
                background: '#eff6ff',
                color: '#1d4ed8',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              🔄
            </button>
            <button
              type="button"
              onClick={onSwitchToPc}
              style={{
                padding: '4px 9px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                color: '#334155',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              🖥️ PC표
            </button>
          </div>
        </div>

        <div className="mje-tablist" role="tablist" aria-label="조인트 설비 관리 탭">
          <button
            type="button"
            role="tab"
            className="mje-tab"
            aria-selected={activeTab === 'list'}
            onClick={() => onChangeTab('list')}
          >
            <span>📋 설비 리스트</span>
            <span
              style={{
                fontSize: '10.5px',
                padding: '1px 5px',
                borderRadius: '999px',
                background: activeTab === 'list' ? '#dbeafe' : '#f1f5f9',
                color: activeTab === 'list' ? '#1d4ed8' : '#64748b',
                fontWeight: 800
              }}
            >
              {jointEquipments.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            className="mje-tab"
            aria-selected={activeTab === 'config'}
            onClick={() => onChangeTab('config')}
          >
            <span>🧩 셋트 구성</span>
            {!setsLoading && (
              <span
                style={{
                  fontSize: '10.5px',
                  padding: '1px 5px',
                  borderRadius: '999px',
                  background: activeTab === 'config' ? '#dbeafe' : '#f1f5f9',
                  color: activeTab === 'config' ? '#1d4ed8' : '#64748b',
                  fontWeight: 800
                }}
              >
                {jointSets.length}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            className="mje-tab"
            aria-selected={activeTab === 'tpm'}
            onClick={() => onChangeTab('tpm')}
          >
            <span>📑 TPM 일지</span>
            {allUnapprovedRows.length > 0 && (
              <span
                style={{
                  fontSize: '10.5px',
                  padding: '1px 5px',
                  borderRadius: '999px',
                  background: '#dc2626',
                  color: '#ffffff',
                  fontWeight: 800
                }}
              >
                {allUnapprovedRows.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          탭 1: 📋 설비 리스트
         ════════════════════════════════════════════════════════════════ */}
      {activeTab === 'list' && (
        <>
          {loading ? (
            <div className="mje-card" style={{ textAlign: 'center', padding: '28px 16px', color: '#64748b', fontWeight: 700 }}>
              조인트 설비 목록을 불러오는 중...
            </div>
          ) : (
            <>
              {/* 2×2 KPI 요약 카드 (탭 시 상태 필터 연동) */}
              <div className="mje-kpi-grid">
                <button
                  type="button"
                  onClick={() => setListStatusFilter('ALL')}
                  className="mje-card"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderLeft: '4px solid #2563eb',
                    background: listStatusFilter === 'ALL' ? '#eff6ff' : '#ffffff'
                  }}
                >
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748b' }}>🔧 전체 조인트 설비</div>
                  <div style={{ fontSize: '19px', fontWeight: 900, color: '#0f172a', marginTop: '2px' }}>
                    {listSummary.total}
                    <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', marginLeft: '3px' }}>대</span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                    배치 라인 {listSummary.locations.length}곳
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setListStatusFilter((prev) => (prev === '정상' ? 'ALL' : '정상'))}
                  className="mje-card"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderLeft: '4px solid #10b981',
                    background: listStatusFilter === '정상' ? '#ecfdf5' : '#ffffff'
                  }}
                >
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748b' }}>✅ 정상 가동</div>
                  <div style={{ fontSize: '19px', fontWeight: 900, color: '#047857', marginTop: '2px' }}>
                    {listSummary.normal}
                    <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748b', marginLeft: '3px' }}>대</span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                    가동률 {listSummary.total > 0 ? Math.round((listSummary.normal / listSummary.total) * 100) : 0}%
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setListStatusFilter((prev) => (prev === 'ISSUE' ? 'ALL' : 'ISSUE'))}
                  className="mje-card"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderLeft: `4px solid ${listSummary.issue > 0 ? '#ef4444' : '#94a3b8'}`,
                    background:
                      listStatusFilter === 'ISSUE'
                        ? '#fef2f2'
                        : listSummary.issue > 0
                          ? '#fff5f5'
                          : '#ffffff'
                  }}
                >
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748b' }}>🛠️ 수리중 · 고장</div>
                  <div
                    style={{
                      fontSize: '19px',
                      fontWeight: 900,
                      color: listSummary.issue > 0 ? '#b91c1c' : '#0f172a',
                      marginTop: '2px'
                    }}
                  >
                    {listSummary.issue}
                    <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748b', marginLeft: '3px' }}>대</span>
                  </div>
                  <div style={{ fontSize: '11px', color: listSummary.issue > 0 ? '#b91c1c' : '#64748b', marginTop: '2px' }}>
                    {listSummary.issue > 0 ? '탭하여 이상 설비만 보기' : '이상 설비 없음'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeTab('tpm')}
                  className="mje-card"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderLeft: '4px solid #0ea5e9',
                    background: '#ffffff'
                  }}
                >
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748b' }}>📑 TPM 대상 설비</div>
                  <div style={{ fontSize: '19px', fontWeight: 900, color: '#0369a1', marginTop: '2px' }}>
                    {listSummary.tpmTarget}
                    <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748b', marginLeft: '3px' }}>대</span>
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: allUnapprovedRows.length > 0 ? '#dc2626' : '#64748b',
                      fontWeight: allUnapprovedRows.length > 0 ? 800 : 500,
                      marginTop: '2px'
                    }}
                  >
                    {allUnapprovedRows.length > 0
                      ? `미승인 ${allUnapprovedRows.length}건 확인하기 →`
                      : 'TPM 현황 탭 바로가기 →'}
                  </div>
                </button>
              </div>

              {/* 검색 & 라인·분류·상태 필터 카드 */}
              <div className="mje-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <div style={{ flex: 1, position: 'relative' }}>
                    <input
                      type="text"
                      className="mje-input"
                      placeholder="관리번호, 설비명, 라인, 사양, 셋트명 검색..."
                      value={listSearch}
                      onChange={(e) => setListSearch(e.target.value)}
                      style={{ paddingRight: listSearch ? '32px' : '10px' }}
                    />
                    {listSearch && (
                      <button
                        type="button"
                        onClick={() => setListSearch('')}
                        aria-label="검색어 지우기"
                        style={{
                          position: 'absolute',
                          right: '6px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          color: '#64748b',
                          fontSize: '14px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          padding: '2px 4px'
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <select
                    aria-label="설비 분류 필터"
                    value={listTypeFilter}
                    onChange={(e) => setListTypeFilter(e.target.value)}
                    style={{
                      width: '108px',
                      flexShrink: 0,
                      padding: '7px 6px',
                      borderRadius: '8px',
                      border: listTypeFilter !== 'ALL' ? '1px solid #2563eb' : '1px solid #cbd5e1',
                      background: listTypeFilter !== 'ALL' ? '#eff6ff' : '#f8fafc',
                      color: listTypeFilter !== 'ALL' ? '#1d4ed8' : '#334155',
                      fontSize: '12px',
                      fontWeight: 800
                    }}
                  >
                    <option value="ALL">전체 분류</option>
                    {listSummary.types.map(([tp, cnt]) => (
                      <option key={tp} value={tp}>
                        {tp} ({cnt})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 위치(라인) 가로 스와이프 칩 */}
                {listSummary.locations.length > 0 && (
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', marginBottom: '4px' }}>
                      📍 위치(라인)별 빠른 선택
                    </div>
                    <div className="mje-chip-row">
                      <button
                        type="button"
                        className={`mje-chip-btn ${listLocationFilter === 'ALL' ? 'is-active' : ''}`}
                        onClick={() => setListLocationFilter('ALL')}
                      >
                        전체 ({listSummary.total})
                      </button>
                      {listSummary.locations.map(([loc, cnt]) => (
                        <button
                          key={loc}
                          type="button"
                          className={`mje-chip-btn ${listLocationFilter === loc ? 'is-active' : ''}`}
                          onClick={() => setListLocationFilter(listLocationFilter === loc ? 'ALL' : loc)}
                        >
                          <span>{loc}</span>
                          <span style={{ opacity: 0.85, fontSize: '11px' }}>({cnt})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 상태 필터 칩 + 결과 건수/초기화 */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '6px',
                    flexWrap: 'wrap',
                    paddingTop: '4px',
                    borderTop: '1px solid #f1f5f9'
                  }}
                >
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    {[
                      { key: 'ALL', label: '전체상태' },
                      { key: '정상', label: `정상 (${listSummary.statusCounts['정상'] || 0})` },
                      { key: '수리중', label: `수리중 (${listSummary.statusCounts['수리중'] || 0})` },
                      { key: '고장', label: `고장 (${listSummary.statusCounts['고장'] || 0})` }
                    ].map((st) => {
                      const active = listStatusFilter === st.key;
                      return (
                        <button
                          key={st.key}
                          type="button"
                          onClick={() => setListStatusFilter(active && st.key !== 'ALL' ? 'ALL' : st.key)}
                          style={{
                            padding: '3px 8px',
                            borderRadius: '999px',
                            fontSize: '11px',
                            fontWeight: 800,
                            border: active ? '1px solid #0f172a' : '1px solid #cbd5e1',
                            background: active ? '#0f172a' : '#f8fafc',
                            color: active ? '#ffffff' : '#475569',
                            cursor: 'pointer'
                          }}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>

                  {isListFiltered ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#1d4ed8' }}>
                        {filteredListEquipments.length}/{listSummary.total}대
                      </span>
                      <button
                        type="button"
                        onClick={resetListFilters}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 800,
                          border: '1px solid #93c5fd',
                          background: '#eff6ff',
                          color: '#1d4ed8',
                          cursor: 'pointer'
                        }}
                      >
                        초기화
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                      표시 {filteredListEquipments.length}대
                    </span>
                  )}
                </div>
              </div>

              {/* 설비 카드 피드 */}
              {filteredListEquipments.length === 0 ? (
                <div className="mje-card" style={{ textAlign: 'center', padding: '28px 16px', color: '#64748b' }}>
                  <div style={{ fontWeight: 800, color: '#334155', marginBottom: '6px' }}>
                    {jointEquipments.length === 0
                      ? '등록된 조인트 설비 항목이 없습니다.'
                      : '검색/필터 조건에 일치하는 조인트 설비가 없습니다.'}
                  </div>
                  {jointEquipments.length === 0 ? (
                    <button
                      type="button"
                      onClick={onOpenCreate}
                      style={{
                        marginTop: '6px',
                        padding: '7px 14px',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#2563eb',
                        color: '#ffffff',
                        fontSize: '12.5px',
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      + 신규 조인트 설비 등록
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={resetListFilters}
                      style={{
                        marginTop: '6px',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: '1px solid #93c5fd',
                        background: '#eff6ff',
                        color: '#1d4ed8',
                        fontSize: '12px',
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      필터 초기화
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {filteredListEquipments.map((eq, idx) => {
                    const stMeta = getEquipStatusStyle(eq.status || '정상');
                    const matchedSet = getMatchedSet(eq);
                    const hasTpm = hasEquipmentTpmLog(eq);
                    const isExpanded = expandedEqIds.has(eq.id);

                    return (
                      <div
                        key={eq.id}
                        className="mje-card"
                        style={{
                          borderLeft: `4px solid ${stMeta.border}`,
                          padding: '11px 12px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px'
                        }}
                      >
                        {/* 1단: 순번 + 관리번호 + 설비명 + 상태 배지 */}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: '8px'
                          }}
                        >
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                              <span
                                style={{
                                  fontSize: '10.5px',
                                  fontWeight: 800,
                                  color: '#64748b',
                                  background: '#f1f5f9',
                                  padding: '1px 6px',
                                  borderRadius: '999px'
                                }}
                              >
                                #{idx + 1}
                              </span>
                              <span
                                style={{
                                  fontSize: '12px',
                                  fontWeight: 900,
                                  color: '#1e40af',
                                  background: '#dbeafe',
                                  padding: '2px 7px',
                                  borderRadius: '6px'
                                }}
                              >
                                {eq.code || '-'}
                              </span>
                              <span
                                style={{
                                  fontSize: '14.5px',
                                  fontWeight: 900,
                                  color: '#0f172a',
                                  wordBreak: 'keep-all'
                                }}
                              >
                                {eq.name || '-'}
                              </span>
                            </div>

                            {/* 2단: 위치 · 분류 · 셋트 태그 */}
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                flexWrap: 'wrap',
                                marginTop: '5px'
                              }}
                            >
                              <span
                                style={{
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  padding: '2px 6px',
                                  borderRadius: '6px',
                                  background: '#f8fafc',
                                  border: '1px solid #e2e8f0',
                                  color: '#334155'
                                }}
                              >
                                📍 {eq.location || '위치 미지정'}
                              </span>
                              <span
                                style={{
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  padding: '2px 6px',
                                  borderRadius: '6px',
                                  background: '#f8fafc',
                                  border: '1px solid #e2e8f0',
                                  color: '#475569'
                                }}
                              >
                                {eq.type || '-'}
                              </span>
                              {matchedSet?.name && (
                                <span
                                  style={{
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    padding: '2px 6px',
                                    borderRadius: '6px',
                                    background: '#ede9fe',
                                    border: '1px solid #ddd6fe',
                                    color: '#5b21b6'
                                  }}
                                >
                                  🧩 {matchedSet.name}
                                </span>
                              )}
                            </div>
                          </div>

                          <span
                            style={{
                              flexShrink: 0,
                              padding: '3px 8px',
                              borderRadius: '999px',
                              fontSize: '11.5px',
                              fontWeight: 800,
                              background: stMeta.badgeBg,
                              color: stMeta.badgeColor,
                              border: `1px solid ${stMeta.badgeBorder}`,
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {eq.status || '정상'}
                          </span>
                        </div>

                        {/* 3단: 핵심 제원 요약 (사양 · 제작처 · 소유 · 도입일) */}
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                            gap: '4px 10px',
                            padding: '7px 9px',
                            background: '#f8fafc',
                            borderRadius: '8px',
                            border: '1px solid #f1f5f9',
                            fontSize: '11.5px',
                            color: '#334155'
                          }}
                        >
                          <div style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            <span style={{ color: '#64748b', fontWeight: 700 }}>사양: </span>
                            <strong style={{ color: '#0f172a' }}>{eq.spec || '-'}</strong>
                          </div>
                          <div style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            <span style={{ color: '#64748b', fontWeight: 700 }}>제작/소유: </span>
                            <strong style={{ color: '#0f172a' }}>
                              {eq.manufacturer || '-'} · {eq.ownership || '-'}
                            </strong>
                          </div>
                          <div style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            <span style={{ color: '#64748b', fontWeight: 700 }}>도입일: </span>
                            <span>{eq.installDate || '-'}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minWidth: 0 }}>
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              <span style={{ color: '#64748b', fontWeight: 700 }}>자산No: </span>
                              <span>{eq.assetNo || '-'}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleExpandEq(eq.id)}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#2563eb',
                                fontSize: '11px',
                                fontWeight: 800,
                                cursor: 'pointer',
                                padding: '0 2px',
                                flexShrink: 0
                              }}
                            >
                              {isExpanded ? '관리접기 ▲' : '수정/삭제 ▼'}
                            </button>
                          </div>
                        </div>

                        {/* 4단: 주요 업무 원터치 버튼 3종 (이력카드 · 수리의뢰서 · TPM 일지) */}
                        <div className="mje-action-grid-3">
                          <button
                            type="button"
                            className="mje-action-btn"
                            onClick={() => onOpenHistory && onOpenHistory(eq)}
                            style={{
                              background: '#f1f5f9',
                              color: '#0f172a',
                              border: '1px solid #cbd5e1'
                            }}
                          >
                            📋 이력카드
                          </button>

                          <button
                            type="button"
                            className="mje-action-btn"
                            onClick={() => onOpenRepair && onOpenRepair(eq, null)}
                            style={{
                              background: '#e0e7ff',
                              color: '#3730a3',
                              border: '1px solid #c7d2fe'
                            }}
                          >
                            🛠️ 수리의뢰서
                          </button>

                          {hasTpm ? (
                            <button
                              type="button"
                              className="mje-action-btn"
                              onClick={() => onOpenTpmLog && onOpenTpmLog(eq)}
                              style={{
                                background: '#dcfce7',
                                color: '#166534',
                                border: '1px solid #86efac'
                              }}
                            >
                              📑 TPM 일지
                            </button>
                          ) : (
                            <span
                              title="전용 TPM 일지 추가 작성 예정 (해당 없음)"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '7px 6px',
                                borderRadius: '8px',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                background: '#f8fafc',
                                color: '#94a3b8',
                                border: '1px solid #e2e8f0',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              TPM 미등록
                            </span>
                          )}
                        </div>

                        {/* 접힘 영역: 기본정보 수정 & 설비 삭제 */}
                        {isExpanded && (
                          <div
                            className="mje-action-grid-2"
                            style={{ paddingTop: '6px', borderTop: '1px dashed #e2e8f0' }}
                          >
                            <button
                              type="button"
                              className="mje-action-btn"
                              onClick={() => onOpenEdit && onOpenEdit(eq)}
                              style={{
                                background: '#eff6ff',
                                color: '#1d4ed8',
                                border: '1px solid #bfdbfe'
                              }}
                            >
                              ✏️ 기본정보 수정
                            </button>
                            <button
                              type="button"
                              className="mje-action-btn"
                              onClick={() => onDelete && onDelete(eq.id)}
                              style={{
                                background: '#fee2e2',
                                color: '#991b1b',
                                border: '1px solid #fecaca'
                              }}
                            >
                              🗑️ 설비 삭제
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ════════════════════════════════════════════════════════════════
          탭 2: 🧩 설비 셋트 구성
         ════════════════════════════════════════════════════════════════ */}
      {activeTab === 'config' && (
        <>
          {loading || setsLoading ? (
            <div className="mje-card" style={{ textAlign: 'center', padding: '28px 16px', color: '#64748b', fontWeight: 700 }}>
              조인트 설비 셋트 구성을 불러오는 중...
            </div>
          ) : (
            <>
              {/* 셋트 요약 3열 미니 카드 */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '8px'
                }}
              >
                <div className="mje-card" style={{ padding: '10px', borderLeft: '4px solid #2563eb' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b' }}>구성된 셋트</div>
                  <div style={{ fontSize: '18px', fontWeight: 900, color: '#0f172a', marginTop: '2px' }}>
                    {jointSets.length}
                    <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', marginLeft: '2px' }}>개</span>
                  </div>
                </div>
                <div className="mje-card" style={{ padding: '10px', borderLeft: '4px solid #10b981' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b' }}>셋트 편성</div>
                  <div style={{ fontSize: '18px', fontWeight: 900, color: '#047857', marginTop: '2px' }}>
                    {assignedEquipCount}
                    <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', marginLeft: '2px' }}>대</span>
                  </div>
                </div>
                <div className="mje-card" style={{ padding: '10px', borderLeft: '4px solid #f59e0b' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b' }}>미편성(가능)</div>
                  <div style={{ fontSize: '18px', fontWeight: 900, color: '#b45309', marginTop: '2px' }}>
                    {availableEquipments.length}
                    <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', marginLeft: '2px' }}>대</span>
                  </div>
                </div>
              </div>

              {/* 접이식 신규 셋트 구성 카드 */}
              <div className="mje-card">
                <button
                  type="button"
                  onClick={() => setShowCreateSetPanel((v) => !v)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>
                      ➕ 새 조인트 설비 셋트 구성하기
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                      구성 가능 {availableEquipments.length}대 · 중복 셋팅 자동 방지
                    </div>
                  </div>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      background: showCreateSetPanel ? '#f1f5f9' : '#eff6ff',
                      color: showCreateSetPanel ? '#475569' : '#1d4ed8',
                      border: `1px solid ${showCreateSetPanel ? '#cbd5e1' : '#93c5fd'}`
                    }}
                  >
                    {showCreateSetPanel ? '접기 ▲' : '열기 ▼'}
                  </span>
                </button>

                {showCreateSetPanel && (
                  <form
                    onSubmit={handleCreateSet}
                    style={{
                      marginTop: '12px',
                      paddingTop: '12px',
                      borderTop: '1px solid #e2e8f0',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px'
                    }}
                  >
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '4px' }}>
                        셋트 이름
                      </label>
                      <input
                        type="text"
                        className="mje-input"
                        placeholder="예: 1호기~3호기 셋트"
                        value={newSetName}
                        onChange={(e) => setNewSetName(e.target.value)}
                      />
                    </div>

                    <div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '6px',
                          marginBottom: '6px'
                        }}
                      >
                        <span style={{ fontSize: '12px', fontWeight: 800, color: '#334155' }}>
                          포함할 설비 선택 ({selectedSetEqIds.length}대 체크됨)
                        </span>
                        <div style={{ display: 'inline-flex', gap: '4px' }}>
                          <button
                            type="button"
                            onClick={() => setEqSortOrder('asc')}
                            style={{
                              padding: '3px 7px',
                              fontSize: '11px',
                              fontWeight: eqSortOrder === 'asc' ? 800 : 600,
                              borderRadius: '6px',
                              border: eqSortOrder === 'asc' ? '1px solid #2563eb' : '1px solid #cbd5e1',
                              background: eqSortOrder === 'asc' ? '#eff6ff' : '#fff',
                              color: eqSortOrder === 'asc' ? '#1d4ed8' : '#475569',
                              cursor: 'pointer'
                            }}
                          >
                            오름 ▲
                          </button>
                          <button
                            type="button"
                            onClick={() => setEqSortOrder('desc')}
                            style={{
                              padding: '3px 7px',
                              fontSize: '11px',
                              fontWeight: eqSortOrder === 'desc' ? 800 : 600,
                              borderRadius: '6px',
                              border: eqSortOrder === 'desc' ? '1px solid #2563eb' : '1px solid #cbd5e1',
                              background: eqSortOrder === 'desc' ? '#eff6ff' : '#fff',
                              color: eqSortOrder === 'desc' ? '#1d4ed8' : '#475569',
                              cursor: 'pointer'
                            }}
                          >
                            내림 ▼
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        className="mje-input"
                        placeholder="미편성 설비 검색..."
                        value={availSearch}
                        onChange={(e) => setAvailSearch(e.target.value)}
                        style={{ marginBottom: '6px' }}
                      />

                      <div
                        style={{
                          maxHeight: '220px',
                          overflowY: 'auto',
                          border: '1px solid #cbd5e1',
                          borderRadius: '8px',
                          background: '#f8fafc',
                          padding: '4px 8px'
                        }}
                      >
                        {filteredAvailableEquipments.map((eq) => {
                          const checked = selectedSetEqIds.includes(eq.id);
                          return (
                            <label
                              key={eq.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '7px 4px',
                                borderBottom: '1px solid #e2e8f0',
                                fontSize: '12.5px',
                                cursor: 'pointer',
                                color: '#0f172a'
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleToggleCreateSetEq(eq.id)}
                                style={{ width: '16px', height: '16px', accentColor: '#2563eb', flexShrink: 0 }}
                              />
                              <span style={{ flex: 1, minWidth: 0 }}>
                                <strong>{eq.name}</strong> ({eq.code}) ·{' '}
                                <span style={{ color: '#64748b', fontSize: '11.5px' }}>
                                  {eq.location || eq.type || '-'}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                        {filteredAvailableEquipments.length === 0 && (
                          <div style={{ padding: '14px 8px', textAlign: 'center', fontSize: '12px', color: '#64748b' }}>
                            {availableEquipments.length === 0
                              ? '구성 가능한 미편성 조인트 설비가 없습니다.'
                              : '검색 결과가 없습니다.'}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={savingSet}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#2563eb',
                        color: '#ffffff',
                        fontSize: '13px',
                        fontWeight: 800,
                        cursor: savingSet ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {savingSet ? '저장 중...' : '셋트 구성 저장'}
                    </button>
                  </form>
                )}
              </div>

              {/* 구성된 셋트 검색 & 이름 정렬 바 */}
              <div className="mje-card" style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <input
                  type="text"
                  className="mje-input"
                  placeholder="셋트명 또는 포함 설비 검색..."
                  value={setSearchQuery}
                  onChange={(e) => setSetSearchQuery(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => handleChangeSetSortOrder(setSortOrder === 'asc' ? 'desc' : 'asc')}
                  style={{
                    flexShrink: 0,
                    padding: '7px 10px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                    color: '#1e293b',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  이름순 {setSortOrder === 'asc' ? '▲' : '▼'}
                </button>
              </div>

              {/* 구성된 셋트 모바일 카드 리스트 */}
              {sortedJointSets.length === 0 ? (
                <div className="mje-card" style={{ textAlign: 'center', padding: '28px 16px', color: '#64748b', fontWeight: 700 }}>
                  {jointSets.length === 0 ? '구성된 조인트 설비 셋트가 없습니다.' : '검색 조건에 일치하는 셋트가 없습니다.'}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {sortedJointSets.map((set) => {
                    const isEditing = editingSetId === set.id;
                    const resolvedEquips = resolveSetEquipments(set);

                    return (
                      <div
                        key={set.id}
                        className="mje-card"
                        style={{
                          borderLeft: '4px solid #6366f1',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px'
                        }}
                      >
                        {/* 셋트명 헤더 또는 인라인 수정 */}
                        {isEditing ? (
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <input
                              type="text"
                              className="mje-input"
                              value={editingSetName}
                              disabled={savingSet}
                              autoFocus
                              onChange={(e) => setEditingSetName(e.target.value)}
                              style={{ flex: 1 }}
                            />
                            <button
                              type="button"
                              disabled={savingSet}
                              onClick={() => handleSaveSetName(set)}
                              style={{
                                padding: '7px 10px',
                                borderRadius: '8px',
                                border: 'none',
                                background: '#2563eb',
                                color: '#fff',
                                fontSize: '12px',
                                fontWeight: 800,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              저장
                            </button>
                            <button
                              type="button"
                              disabled={savingSet}
                              onClick={() => {
                                setEditingSetId(null);
                                setEditingSetName('');
                              }}
                              style={{
                                padding: '7px 10px',
                                borderRadius: '8px',
                                border: '1px solid #cbd5e1',
                                background: '#f8fafc',
                                color: '#475569',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              취소
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                            <div style={{ fontSize: '14.5px', fontWeight: 900, color: '#0f172a' }}>
                              🧩 {set.name}
                            </div>
                            <span
                              style={{
                                flexShrink: 0,
                                fontSize: '11px',
                                fontWeight: 800,
                                padding: '2px 8px',
                                borderRadius: '999px',
                                background: '#eef2ff',
                                color: '#4338ca',
                                border: '1px solid #c7d2fe'
                              }}
                            >
                              설비 {resolvedEquips.length}대
                            </span>
                          </div>
                        )}

                        {/* 포함된 설비 칩 그리드 (탭하면 설비 이력카드 오픈) */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {resolvedEquips.map((eqItem, eIdx) => {
                            const stMeta = getEquipStatusStyle(eqItem.status || '정상');
                            return (
                              <button
                                key={eqItem.id || eqItem.code || eIdx}
                                type="button"
                                onClick={() => eqItem.liveEq && onOpenHistory && onOpenHistory(eqItem.liveEq)}
                                disabled={!eqItem.liveEq}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  gap: '6px',
                                  width: '100%',
                                  padding: '6px 8px',
                                  borderRadius: '8px',
                                  border: '1px solid #e2e8f0',
                                  background: '#f8fafc',
                                  cursor: eqItem.liveEq ? 'pointer' : 'default',
                                  textAlign: 'left'
                                }}
                              >
                                <div style={{ minWidth: 0, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#1e40af', marginRight: '5px' }}>
                                    {eqItem.code}
                                  </span>
                                  <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#0f172a' }}>
                                    {eqItem.name}
                                  </span>
                                  {eqItem.location && (
                                    <span style={{ fontSize: '11px', color: '#64748b', marginLeft: '5px' }}>
                                      · {eqItem.location}
                                    </span>
                                  )}
                                </div>
                                <span
                                  style={{
                                    flexShrink: 0,
                                    fontSize: '10.5px',
                                    fontWeight: 800,
                                    padding: '1px 6px',
                                    borderRadius: '999px',
                                    background: stMeta.badgeBg,
                                    color: stMeta.badgeColor
                                  }}
                                >
                                  {eqItem.status || '정상'}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* 셋트 관리 액션 버튼 (2×2 그리드) */}
                        <div className="mje-action-grid-2" style={{ paddingTop: '4px' }}>
                          <button
                            type="button"
                            className="mje-action-btn"
                            onClick={() =>
                              printEquipmentSetCard(
                                set,
                                resolvedEquips.map(({ liveEq: _live, ...rest }) => rest)
                              )
                            }
                            style={{
                              background: '#e0e7ff',
                              color: '#3730a3',
                              border: '1px solid #c7d2fe'
                            }}
                          >
                            🖨️ 셋트 QR 출력
                          </button>
                          <button
                            type="button"
                            className="mje-action-btn"
                            onClick={() =>
                              printEquipmentLabels(
                                set,
                                resolvedEquips.map(({ liveEq: _live, ...rest }) => rest)
                              )
                            }
                            style={{
                              background: '#ccfbf1',
                              color: '#115e59',
                              border: '1px solid #99f6e4'
                            }}
                          >
                            🏷️ 설비 라벨 출력
                          </button>
                          <button
                            type="button"
                            className="mje-action-btn"
                            onClick={() => {
                              setEditingSetId(set.id);
                              setEditingSetName(set.name || '');
                            }}
                            style={{
                              background: '#fef3c7',
                              color: '#92400e',
                              border: '1px solid #fde68a'
                            }}
                          >
                            ✏️ 이름 수정
                          </button>
                          <button
                            type="button"
                            className="mje-action-btn"
                            onClick={() => handleDeleteSet(set.id)}
                            style={{
                              background: '#fee2e2',
                              color: '#991b1b',
                              border: '1px solid #fecaca'
                            }}
                          >
                            🗑️ 셋트 삭제
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ════════════════════════════════════════════════════════════════
          탭 3: 📑 TPM 일지 현황 (미승인 확인 & 일자별 점검 현황)
         ════════════════════════════════════════════════════════════════ */}
      {activeTab === 'tpm' && (
        <>
          {loading || setsLoading ? (
            <div className="mje-card" style={{ textAlign: 'center', padding: '28px 16px', color: '#64748b', fontWeight: 700 }}>
              조인트 설비 TPM 일지 현황을 불러오는 중...
            </div>
          ) : (
            <>
              {/* 상단 셋트·검색·관리자 표기 설정 카드 */}
              <div className="mje-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <select
                    aria-label="TPM 설비 셋트 필터"
                    value={tpmSetFilter}
                    onChange={(e) => setTpmSetFilter(e.target.value)}
                    className="mje-input"
                    style={{ padding: '7px 8px', fontSize: '12px', fontWeight: 800 }}
                  >
                    <option value="ALL">전체 셋트 ({tpmEquipments.length}대)</option>
                    {tpmEquipmentSets.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({(s.equipments || s.equipmentIds || []).length}대)
                      </option>
                    ))}
                    <option value="UNASSIGNED">셋트 미지정 설비</option>
                  </select>

                  <input
                    type="text"
                    className="mje-input"
                    placeholder="관리번호/설비명 검색"
                    value={tpmSearch}
                    onChange={(e) => setTpmSearch(e.target.value)}
                    style={{ fontSize: '12px' }}
                  />
                </div>

                {isAdmin && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                      paddingTop: '6px',
                      borderTop: '1px solid #f1f5f9'
                    }}
                  >
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#334155' }}>
                      ✍️ 관리자 확인 표기명
                    </span>
                    <input
                      type="text"
                      maxLength={6}
                      value={managerStampInput}
                      onChange={(e) => setManagerStampInput(e.target.value)}
                      onBlur={() => setManagerStampInput(saveManagerStamp(managerStampInput))}
                      placeholder="예: 김OO / 확인"
                      style={{
                        width: '104px',
                        padding: '5px 8px',
                        fontSize: '12px',
                        fontWeight: 800,
                        textAlign: 'center',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        background: '#f8fafc',
                        color: '#0f172a'
                      }}
                    />
                  </div>
                )}
              </div>

              {/* 미승인(관리자 미확인) TPM 알림 및 일괄 확인 카드 */}
              <div
                className="mje-card"
                style={{
                  border:
                    unapprovedCounts.total === 0
                      ? '1px solid #bbf7d0'
                      : unapprovedCounts.issue > 0
                        ? '2px solid #fca5a5'
                        : '2px solid #fcd34d',
                  background:
                    unapprovedCounts.total === 0
                      ? '#f0fdf4'
                      : unapprovedCounts.issue > 0
                        ? '#fff5f5'
                        : '#fffdf5'
                }}
              >
                {unapprovedCounts.total === 0 ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#166534' }}>
                      ✅ 관리자 미확인 TPM 일지가 없습니다.
                      {unapprovedCounts.globalTotal > 0 && (
                        <span style={{ color: '#b45309', marginLeft: '6px' }}>
                          (전체 설비 기준 {unapprovedCounts.globalTotal}건 대기)
                        </span>
                      )}
                    </span>
                    {unapprovedCounts.globalTotal > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setTpmSetFilter('ALL');
                          setTpmSearch('');
                        }}
                        style={{
                          padding: '4px 9px',
                          borderRadius: '6px',
                          border: '1px solid #fcd34d',
                          background: '#ffffff',
                          color: '#92400e',
                          fontSize: '11.5px',
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        전체 보기
                      </button>
                    )}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span
                          style={{
                            fontSize: '13.5px',
                            fontWeight: 900,
                            color: unapprovedCounts.issue > 0 ? '#991b1b' : '#92400e'
                          }}
                        >
                          📌 미승인 TPM 대기
                        </span>
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: '999px',
                            fontSize: '11.5px',
                            fontWeight: 800,
                            background: unapprovedCounts.issue > 0 ? '#dc2626' : '#d97706',
                            color: '#ffffff'
                          }}
                        >
                          {unapprovedCounts.total}건
                        </span>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>
                          (이월 {unapprovedCounts.carryOver} · 금일 {unapprovedCounts.today})
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsUnapprovedCollapsed((v) => !v)}
                        style={{
                          flexShrink: 0,
                          padding: '4px 9px',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          color: '#334155',
                          fontSize: '11.5px',
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        {isUnapprovedCollapsed ? '펼치기 ▼' : '접기 ▲'}
                      </button>
                    </div>

                    {/* 세부 필터 칩 + 일괄 승인 버튼 */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {[
                          { key: 'ALL', label: `전체 (${unapprovedCounts.total})` },
                          { key: 'CARRYOVER', label: `이월 (${unapprovedCounts.carryOver})` },
                          { key: 'ISSUE', label: `🔴 이상 (${unapprovedCounts.issue})` }
                        ].map((tab) => {
                          const active = unapprovedSubFilter === tab.key;
                          return (
                            <button
                              key={tab.key}
                              type="button"
                              onClick={() => {
                                setUnapprovedSubFilter(tab.key);
                                if (isUnapprovedCollapsed) setIsUnapprovedCollapsed(false);
                              }}
                              style={{
                                padding: '3px 8px',
                                borderRadius: '999px',
                                fontSize: '11px',
                                fontWeight: 800,
                                border: active ? '1px solid #0f172a' : '1px solid #cbd5e1',
                                background: active ? '#0f172a' : '#ffffff',
                                color: active ? '#ffffff' : '#334155',
                                cursor: 'pointer'
                              }}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>

                      {isAdmin && unapprovedCounts.healthy > 0 && (
                        <button
                          type="button"
                          disabled={submittingStamp}
                          onClick={() =>
                            applyBatchManagerStamp(
                              unapprovedRows.filter((r) => r.evalResult.status === 'pending')
                            )
                          }
                          style={{
                            padding: '5px 10px',
                            borderRadius: '8px',
                            border: 'none',
                            background: '#16a34a',
                            color: '#ffffff',
                            fontSize: '11.5px',
                            fontWeight: 800,
                            cursor: submittingStamp ? 'not-allowed' : 'pointer'
                          }}
                        >
                          {submittingStamp ? '처리 중...' : `✓ 양호 일괄확인 (${unapprovedCounts.healthy}건)`}
                        </button>
                      )}
                    </div>

                    {isAdmin && selectedUnapprovedKeys.length > 0 && (
                      <button
                        type="button"
                        disabled={submittingStamp}
                        onClick={() => {
                          const keySet = new Set(selectedUnapprovedKeys);
                          applyBatchManagerStamp(unapprovedRows.filter((r) => keySet.has(r.rowKey)));
                        }}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          borderRadius: '8px',
                          border: '1px solid #2563eb',
                          background: '#eff6ff',
                          color: '#1d4ed8',
                          fontSize: '12px',
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        선택한 미승인 {selectedUnapprovedKeys.length}건 확인 승인
                      </button>
                    )}

                    {!isUnapprovedCollapsed && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '2px' }}>
                        {visibleUnapprovedRows.map((row) => {
                          const { rowKey, eq, setName, evalResult, date, elapsedDays } = row;
                          const isIssue = evalResult.issues.length > 0;
                          const isCarryOver = date < todayYmd;
                          const isChecked = selectedUnapprovedKeys.includes(rowKey);

                          return (
                            <div
                              key={rowKey}
                              style={{
                                background: '#ffffff',
                                border: isIssue ? '1px solid #fca5a5' : '1px solid #e2e8f0',
                                borderLeft: `4px solid ${isIssue ? '#dc2626' : '#f59e0b'}`,
                                borderRadius: '10px',
                                padding: '9px 10px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '6px'
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                  {isAdmin && (
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() =>
                                        setSelectedUnapprovedKeys((prev) =>
                                          prev.includes(rowKey)
                                            ? prev.filter((k) => k !== rowKey)
                                            : [...prev, rowKey]
                                        )
                                      }
                                      style={{ width: '15px', height: '15px', accentColor: '#2563eb' }}
                                    />
                                  )}
                                  <span style={{ fontSize: '12px', fontWeight: 900, color: '#0f172a' }}>{date}</span>
                                  {isCarryOver ? (
                                    <span
                                      style={{
                                        fontSize: '10.5px',
                                        fontWeight: 800,
                                        padding: '1px 6px',
                                        borderRadius: '999px',
                                        background: elapsedDays >= 3 ? '#fee2e2' : '#fef3c7',
                                        color: elapsedDays >= 3 ? '#b91c1c' : '#b45309'
                                      }}
                                    >
                                      이월 D+{elapsedDays}
                                    </span>
                                  ) : (
                                    <span
                                      style={{
                                        fontSize: '10.5px',
                                        fontWeight: 800,
                                        padding: '1px 6px',
                                        borderRadius: '999px',
                                        background: '#dbeafe',
                                        color: '#1d4ed8'
                                      }}
                                    >
                                      오늘
                                    </span>
                                  )}
                                </div>
                                {renderTpmStatusBadge(evalResult.status)}
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '12px', fontWeight: 900, color: '#1e40af' }}>{eq.code}</span>
                                <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>{eq.name}</span>
                                {setName && (
                                  <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>
                                    · {setName}
                                  </span>
                                )}
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap', fontSize: '11.5px' }}>
                                <span style={{ color: '#475569', fontWeight: 700 }}>
                                  {evalResult.checkedCount}/{evalResult.totalRows}항목 · 작업자: {evalResult.workerStamp || '입력됨'}
                                </span>
                                {evalResult.issues.map((iss, iIdx) => (
                                  <span
                                    key={iIdx}
                                    style={{
                                      padding: '1px 6px',
                                      borderRadius: '4px',
                                      background: '#fee2e2',
                                      color: '#b91c1c',
                                      fontWeight: 800,
                                      fontSize: '11px'
                                    }}
                                  >
                                    ⚠️ {iss.label}
                                  </span>
                                ))}
                              </div>

                              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', paddingTop: '2px' }}>
                                {isAdmin && (
                                  <button
                                    type="button"
                                    disabled={submittingStamp}
                                    onClick={() => applyBatchManagerStamp([row])}
                                    style={{
                                      flex: 1,
                                      padding: '6px 8px',
                                      borderRadius: '7px',
                                      border: isIssue ? '1px solid #f87171' : '1px solid #86efac',
                                      background: isIssue ? '#fef2f2' : '#dcfce7',
                                      color: isIssue ? '#b91c1c' : '#166534',
                                      fontSize: '11.5px',
                                      fontWeight: 800,
                                      cursor: 'pointer'
                                    }}
                                  >
                                    {isIssue ? '이상 확인승인' : '✓ 관리자 확인'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onOpenTpmLog && onOpenTpmLog(eq, row.year, row.month)}
                                  style={{
                                    flex: 1,
                                    padding: '6px 8px',
                                    borderRadius: '7px',
                                    border: '1px solid #cbd5e1',
                                    background: '#f8fafc',
                                    color: '#1e293b',
                                    fontSize: '11.5px',
                                    fontWeight: 800,
                                    cursor: 'pointer'
                                  }}
                                >
                                  일지 열기
                                </button>
                                {isIssue && onOpenRepair && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onOpenRepair(eq, {
                                        date: row.date,
                                        issues: evalResult.issues,
                                        setName,
                                        workerName: evalResult.workerStamp || ''
                                      })
                                    }
                                    style={{
                                      flex: 1,
                                      padding: '6px 8px',
                                      borderRadius: '7px',
                                      border: '1px solid #c7d2fe',
                                      background: '#e0e7ff',
                                      color: '#3730a3',
                                      fontSize: '11.5px',
                                      fontWeight: 800,
                                      cursor: 'pointer'
                                    }}
                                  >
                                    수리의뢰서
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 일자별 전체 조인트 설비 TPM 점검 현황 */}
              <div className="mje-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>
                    📅 일자별 TPM 점검 현황
                  </span>
                  {selectedDate !== todayYmd && (
                    <button
                      type="button"
                      onClick={() => setSelectedDate(todayYmd)}
                      style={{
                        padding: '3px 8px',
                        borderRadius: '6px',
                        border: '1px solid #93c5fd',
                        background: '#eff6ff',
                        color: '#1d4ed8',
                        fontSize: '11px',
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      오늘로 이동
                    </button>
                  )}
                </div>

                {/* 날짜 이동 바 */}
                <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedDate((d) => shiftDateYmd(d, -1))}
                    style={{
                      padding: '7px 10px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      color: '#334155',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      flexShrink: 0
                    }}
                  >
                    ◀
                  </button>
                  <input
                    type="date"
                    max="9999-12-31"
                    value={selectedDate}
                    onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                    className="mje-input"
                    style={{ flex: 1, textAlign: 'center', fontWeight: 800 }}
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedDate((d) => shiftDateYmd(d, 1))}
                    style={{
                      padding: '7px 10px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      color: '#334155',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      flexShrink: 0
                    }}
                  >
                    ▶
                  </button>
                </div>

                {/* 상태 필터 칩 행 */}
                <div className="mje-chip-row">
                  {[
                    { key: 'ALL', label: `전체 (${dailyCounts.total})` },
                    { key: 'ISSUE', label: `🔴 이상 (${dailyCounts.issuePending})` },
                    { key: 'PENDING', label: `🟢 미확인 (${dailyCounts.pending})` },
                    { key: 'DONE', label: `🔵 확인완료 (${dailyCounts.done})` },
                    { key: 'UNCHECKED', label: `⚪ 미점검 (${dailyCounts.unchecked})` }
                  ].map((item) => {
                    const active = tpmStatusFilter === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        className={`mje-chip-btn ${active ? 'is-active' : ''}`}
                        onClick={() => setTpmStatusFilter(item.key)}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {isAdmin && dailyCounts.pending > 0 && (
                  <button
                    type="button"
                    disabled={submittingStamp}
                    onClick={() =>
                      applyBatchManagerStamp(
                        evaluatedDailyRows.filter((r) => r.evalResult.status === 'pending')
                      )
                    }
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#16a34a',
                      color: '#ffffff',
                      fontSize: '12.5px',
                      fontWeight: 800,
                      cursor: submittingStamp ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {submittingStamp
                      ? '처리 중...'
                      : `✓ 당일(${selectedDate}) 양호 미확인 일괄 확인 (${dailyCounts.pending}대)`}
                  </button>
                )}
              </div>

              {/* 선택 일자 설비별 TPM 카드 피드 */}
              {visibleDailyRows.length === 0 ? (
                <div className="mje-card" style={{ textAlign: 'center', padding: '24px 16px', color: '#64748b', fontWeight: 700 }}>
                  해당 조건에 일치하는 TPM 대상 설비가 없습니다.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {visibleDailyRows.map((row) => {
                    const { eq, setName, evalResult } = row;
                    const isIssue = evalResult.issues.length > 0;
                    const borderColor =
                      evalResult.status === 'issue_pending'
                        ? '#dc2626'
                        : evalResult.status === 'pending'
                          ? '#10b981'
                          : evalResult.status === 'confirmed' || evalResult.status === 'issue_confirmed'
                            ? '#2563eb'
                            : '#cbd5e1';

                    return (
                      <div
                        key={eq.id}
                        className="mje-card"
                        style={{
                          borderLeft: `4px solid ${borderColor}`,
                          background: evalResult.status === 'issue_pending' ? '#fff5f5' : '#ffffff',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                              <span
                                style={{
                                  fontSize: '12px',
                                  fontWeight: 900,
                                  color: '#1e40af',
                                  background: '#dbeafe',
                                  padding: '1px 6px',
                                  borderRadius: '6px'
                                }}
                              >
                                {eq.code}
                              </span>
                              <span style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>
                                {eq.name}
                              </span>
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700, marginTop: '3px' }}>
                              {setName ? `🧩 ${setName}` : '셋트 미지정'}
                              {eq.location ? ` · 📍 ${eq.location}` : ''}
                            </div>
                          </div>
                          {renderTpmStatusBadge(evalResult.status)}
                        </div>

                        {/* 점검 요약 및 작업자/관리자 확인 정보 */}
                        <div
                          style={{
                            padding: '6px 8px',
                            borderRadius: '8px',
                            background: '#f8fafc',
                            border: '1px solid #f1f5f9',
                            fontSize: '11.5px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px'
                          }}
                        >
                          {!evalResult.hasWorkerRecord ? (
                            <span style={{ color: '#94a3b8', fontWeight: 600 }}>당일 점검 기록 없음</span>
                          ) : (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                              <span style={{ fontWeight: 800, color: '#334155' }}>
                                {evalResult.checkedCount}/{evalResult.totalRows}항목 기록
                              </span>
                              {evalResult.issues.map((iss, idx) => (
                                <span
                                  key={idx}
                                  style={{
                                    padding: '1px 6px',
                                    borderRadius: '4px',
                                    background: '#fee2e2',
                                    color: '#b91c1c',
                                    fontWeight: 800,
                                    fontSize: '11px'
                                  }}
                                >
                                  ⚠️ {iss.label}
                                </span>
                              ))}
                              {!isIssue &&
                                evalResult.numericHighlights.map((txt, idx) => (
                                  <span
                                    key={idx}
                                    style={{
                                      padding: '1px 6px',
                                      borderRadius: '4px',
                                      background: '#ffffff',
                                      border: '1px solid #e2e8f0',
                                      color: '#334155',
                                      fontSize: '11px'
                                    }}
                                  >
                                    {txt}
                                  </span>
                                ))}
                            </div>
                          )}

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', color: '#475569' }}>
                            <span>
                              작업자: <strong>{evalResult.workerStamp || (evalResult.hasWorkerRecord ? '입력됨' : '-')}</strong>
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              관리자:{' '}
                              {evalResult.managerStamp ? (
                                <>
                                  <strong style={{ color: '#1d4ed8' }}>✓ {evalResult.managerStamp}</strong>
                                  {isAdmin && (
                                    <button
                                      type="button"
                                      disabled={submittingStamp}
                                      onClick={() => handleSingleClearManagerStamp(row)}
                                      style={{
                                        padding: '1px 5px',
                                        fontSize: '10.5px',
                                        borderRadius: '4px',
                                        border: '1px solid #cbd5e1',
                                        background: '#fff',
                                        color: '#64748b',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      취소
                                    </button>
                                  )}
                                </>
                              ) : (
                                <span style={{ color: '#94a3b8' }}>미확인</span>
                              )}
                            </span>
                          </div>
                        </div>

                        {/* 액션 버튼 */}
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {isAdmin && evalResult.hasWorkerRecord && !evalResult.managerStamp && (
                            <button
                              type="button"
                              disabled={submittingStamp}
                              onClick={() => applyBatchManagerStamp([row])}
                              style={{
                                flex: 1,
                                padding: '7px 8px',
                                borderRadius: '8px',
                                border: isIssue ? '1px solid #f87171' : '1px solid #86efac',
                                background: isIssue ? '#fef2f2' : '#dcfce7',
                                color: isIssue ? '#b91c1c' : '#166534',
                                fontSize: '12px',
                                fontWeight: 800,
                                cursor: 'pointer'
                              }}
                            >
                              {isIssue ? '이상 확인승인' : '✓ 관리자 확인'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenTpmLog && onOpenTpmLog(eq, parsedDate.year, parsedDate.month)}
                            style={{
                              flex: 1,
                              padding: '7px 8px',
                              borderRadius: '8px',
                              border: '1px solid #cbd5e1',
                              background: '#f8fafc',
                              color: '#1e293b',
                              fontSize: '12px',
                              fontWeight: 800,
                              cursor: 'pointer'
                            }}
                          >
                            📑 일지 열기
                          </button>
                          {isIssue && onOpenRepair && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenRepair(eq, {
                                  date: selectedDate,
                                  issues: evalResult.issues,
                                  setName,
                                  workerName: evalResult.workerStamp || ''
                                })
                              }
                              style={{
                                flex: 1,
                                padding: '7px 8px',
                                borderRadius: '8px',
                                border: '1px solid #c7d2fe',
                                background: '#e0e7ff',
                                color: '#3730a3',
                                fontSize: '12px',
                                fontWeight: 800,
                                cursor: 'pointer'
                              }}
                            >
                              🛠️ 수리의뢰서
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
