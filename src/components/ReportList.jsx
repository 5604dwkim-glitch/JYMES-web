import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../contexts/I18nContext';
import { fetchReports, deleteReport, bulkApproveReports, bulkDeleteReports, fetchWorkersSlim as fetchWorkers } from '../services/firestore';
import { CAR_MODELS, DEFAULT_PROCESSES, CAR_MODEL_PARTS } from '../constants/masterData';
import { GM_9BQC_GRUN_PROCESSES } from '../constants/formProcessOverrides';
import { useNavigate } from 'react-router-dom';
import LegacyDetailModal from './DynamicForms/LegacyDetailModal';

const BASE_PREFIX_PROCESSES = ['소재준비', '조인트', '후가공', '검사포장'];

export default function ReportList({ initialStatus = 'ALL' }) {
  const { userRole } = useAuth();
  const { t, td, lang } = useI18n();
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]); // 클라이언트 searchQuery 적용 결과
  const [loading, setLoading] = useState(true);

  const initialStartDate = new Date().toLocaleDateString('sv-SE');
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(new Date().toLocaleDateString('sv-SE'));
  const [carModel, setCarModel] = useState('ALL');
  const [processName, setProcessName] = useState('ALL');
  const [status, setStatus] = useState(initialStatus);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedReportForModal, setSelectedReportForModal] = useState(null);

  const [viewMode, setViewMode] = useState('list');
  const [allWorkers, setAllWorkers] = useState([]);
  const [workersFetched, setWorkersFetched] = useState(false);

  const getOffsetDateStr = (daysOffset) => {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    return d.toLocaleDateString('sv-SE');
  };

  const toggleViewMode = async () => {
    if (viewMode === 'list') {
      if (!workersFetched) {
        const w = await fetchWorkers();
        setAllWorkers(w);
        setWorkersFetched(true);
      }
      setViewMode('board');
    } else {
      setViewMode('list');
    }
  };

  // 조회 화면 진입 시 양식 작성 화면의 하단 고정 버튼 바 3종을 즉시 숨김
  // (Layout.jsx의 전역 처리와 이중 보호)
  useEffect(() => {
    const BAR_IDS = ['standardFixedActionBar', 'leaderFixedActionBar', 'forkliftFixedActionBar'];
    BAR_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
  }, []);

  const searchQueryRef = useRef(searchQuery);
  searchQueryRef.current = searchQuery;

  const loadReports = useCallback(async () => {
    setLoading(true);
    const isBasePrefix = BASE_PREFIX_PROCESSES.includes(processName);
    const filters = {
      startDate,
      endDate,
      carModel,
      processName: isBasePrefix ? 'ALL' : processName,
      status
    };
    // 작업자 계정인 경우 자신의 일보만 표시
    if (userRole && userRole.role === 'worker') {
      filters.workerName = userRole.workerName;
    }
    const rawData = await fetchReports(filters);
    const data = isBasePrefix
      ? rawData.filter(
          r =>
            r.processName === processName ||
            (typeof r.processName === 'string' &&
              (r.processName.startsWith(`${processName}-`) ||
                r.processName.startsWith(`${processName}(`) ||
                r.processName.startsWith(`${processName} `)))
        )
      : rawData;
    const curQuery = searchQueryRef.current;

    setReports(data);
    setFilteredReports(curQuery
      ? data.filter(r => {
          const kw = curQuery.toLowerCase();
          return (r.id && r.id.toLowerCase().includes(kw)) ||
            (r.carModel && r.carModel.toLowerCase().includes(kw)) ||
            (r.itemName && r.itemName.toLowerCase().includes(kw)) ||
            (r.processName && r.processName.toLowerCase().includes(kw)) ||
            (r.formCode && String(r.formCode).includes(kw)) ||
            (r.workerName && r.workerName.toLowerCase().includes(kw)) ||
            (r.notes && r.notes.toLowerCase().includes(kw));
        })
      : data
    );
    setLoading(false);
  }, [startDate, endDate, carModel, processName, status, userRole]);

  // Firestore 호출: 날짜/차종/공정/상태 변경 시에만 실행 (searchQuery 제외)
  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // searchQuery 변경은 클라이언트 필터만 재적용 (Firestore 호출 없음)
  useEffect(() => {
    if (!searchQuery) {
      setFilteredReports(reports);
      return;
    }
    const kw = searchQuery.toLowerCase();
    setFilteredReports(reports.filter(r =>
      (r.id && r.id.toLowerCase().includes(kw)) ||
      (r.carModel && r.carModel.toLowerCase().includes(kw)) ||
      (r.itemName && r.itemName.toLowerCase().includes(kw)) ||
      (r.processName && r.processName.toLowerCase().includes(kw)) ||
      (r.formCode && String(r.formCode).includes(kw)) ||
      (r.workerName && r.workerName.toLowerCase().includes(kw)) ||
      (r.notes && r.notes.toLowerCase().includes(kw))
    ));
  }, [searchQuery, reports]);

  const handleResetFilters = () => {
    setStartDate(initialStartDate);
    setEndDate(new Date().toLocaleDateString('sv-SE'));
    setCarModel('ALL');
    setProcessName('ALL');
    setStatus('ALL');
    setSearchQuery('');
  };


  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredReports.map(r => r.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };


  const handleBulkDownloadZIP = async () => {
    if (selectedIds.length === 0) {
      alert("다운로드할 항목을 선택하세요.");
      return;
    }
    
    try {
      const JSZip = (await import('jszip')).default;
      const ExcelJS = (await import('exceljs')).default;
      const { saveAs } = (await import('file-saver')).default ? await import('file-saver') : await import('file-saver');

      const zip = new JSZip();
      
      for (const id of selectedIds) {
        const report = reports.find(r => r.id === id);
        if (!report) continue;
        
        const fileName = `${report.date || '날짜없음'}-${report.itemName || '품목없음'}-${report.workerName || '이름없음'}.xlsx`.replace(/[\\/:*?"<>|]/g, '');
        
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet("작업일보");
        
        // Define common borders
        const thinBorder = {
          top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'}
        };
        const thickBorderTop = { top: {style:'thick'} };
        const thickBorderBottom = { bottom: {style:'thick'} };
        
        // Setup columns (A to H)
        ws.columns = [
          { width: 6 },   // A: 순번
          { width: 22 },  // B: 아이템 / 기타
          { width: 14 },  // C: 포장완료
          { width: 12 },  // D: 수정이동
          { width: 11 },  // E: 스크랩 A
          { width: 11 },  // F: 스크랩 B
          { width: 11 },  // G: 스크랩 C
          { width: 11 }   // H: 스크랩 D
        ];

        if (report.isLeaderForm) {
          // Row 1 & 2: Header (Title & Signature)
          ws.mergeCells('A1:F2');
          const titleCell = ws.getCell('A1');
          titleCell.value = "작 업 일 보 (반장)";
          titleCell.font = { bold: true, size: 20 };
          titleCell.alignment = { vertical: 'middle', horizontal: 'left' };
          
          ws.getCell('G1').value = "작성";
          ws.getCell('H1').value = "승인";
          ws.getCell('G2').value = report.workerName || "";
          ws.getCell('H2').value = report.approver || "관리자";
          
          ['G1', 'H1', 'G2', 'H2'].forEach(c => {
            const cell = ws.getCell(c);
            cell.border = thinBorder;
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
            if(c==='G1' || c==='H1') cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
            cell.font = { size: 10, bold: true };
          });

          // Row 3: Sub info
          ws.mergeCells('A3:H3');
          const subInfoCell = ws.getCell('A3');
          subInfoCell.value = `일보ID: ${report.id} | 작성자: ${report.workerName}`;
          subInfoCell.font = { size: 10, color: { argb: 'FF64748B' } };
          subInfoCell.border = thickBorderBottom; // Line separator

          // Row 4: Date & Time
          ws.mergeCells('A4:D4');
          ws.mergeCells('E4:H4');
          const dateCell = ws.getCell('A4');
          dateCell.value = `작성일 : ${report.date}`;
          dateCell.font = { bold: true, size: 11 };
          dateCell.alignment = { vertical: 'middle', horizontal: 'left' };
          
          const timeCell = ws.getCell('E4');
          timeCell.value = `근무시간 : ${report.workHours || '06:30 ~ 15:00'}`;
          timeCell.font = { bold: true, size: 11 };
          timeCell.alignment = { vertical: 'middle', horizontal: 'right' };

          // Row 5: Section 1 Title
          ws.mergeCells('A5:H5');
          const sec1Cell = ws.getCell('A5');
          sec1Cell.value = "1. 생산현황";
          sec1Cell.font = { bold: true, size: 12 };
          sec1Cell.alignment = { vertical: 'bottom', horizontal: 'left' };

          // Row 6: Table Headers
          const headers = ["순번", "아이템", "포장완료 수량", "수정이동", "스크랩 (불량 구분)"];
          ws.getCell('A6').value = headers[0];
          ws.getCell('B6').value = headers[1];
          ws.getCell('C6').value = headers[2];
          ws.getCell('D6').value = headers[3];
          ws.mergeCells('E6:H6');
          ws.getCell('E6').value = headers[4];

          ['A6', 'B6', 'C6', 'D6', 'E6', 'F6', 'G6', 'H6'].forEach(c => {
            const cell = ws.getCell(c);
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
            cell.font = { bold: true, size: 10, color: { argb: 'FF334155' } };
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
            cell.border = thinBorder;
          });

          // Table Body
          const items = report.leaderFormItems || [];
          let currentRow = 7;
          items.forEach((it, idx) => {
            ws.getCell(`A${currentRow}`).value = idx + 1;
            ws.getCell(`B${currentRow}`).value = it.name;
            ws.getCell(`C${currentRow}`).value = Number(it.packedQty) || 0;
            ws.getCell(`D${currentRow}`).value = Number(it.reworkQty) || 0;
            
            if (it.name === 'KM/KX Hood') {
              ws.mergeCells(`E${currentRow}:F${currentRow}`);
              ws.mergeCells(`G${currentRow}:H${currentRow}`);
              ws.getCell(`E${currentRow}`).value = `센터: ${it.scrapCenter || 0}`;
              ws.getCell(`G${currentRow}`).value = `사이드: ${it.scrapSide || 0}`;
            } else {
              ws.getCell(`E${currentRow}`).value = `A: ${it.scrapA || 0}`;
              ws.getCell(`F${currentRow}`).value = `B: ${it.scrapB || 0}`;
              ws.getCell(`G${currentRow}`).value = `C: ${it.scrapC || 0}`;
              ws.getCell(`H${currentRow}`).value = `D: ${it.scrapD || 0}`;
            }

            ['A','B','C','D','E','F','G','H'].forEach(col => {
              const cell = ws.getCell(`${col}${currentRow}`);
              cell.border = thinBorder;
              cell.font = { size: 10 };
              if (col === 'B') cell.font.bold = true;
              if (col === 'C') {
                cell.font.bold = true;
                cell.numFmt = '#,##0';
              }
              if (['A','D','E','F','G','H'].includes(col)) {
                cell.alignment = { vertical: 'middle', horizontal: 'center' };
              }
            });
            currentRow++;
          });

          // Row: Section 2 Title
          currentRow++;
          ws.mergeCells(`A${currentRow}:H${currentRow}`);
          const sec2Cell = ws.getCell(`A${currentRow}`);
          sec2Cell.value = "2. 근태현황";
          sec2Cell.font = { bold: true, size: 12 };
          sec2Cell.alignment = { vertical: 'bottom', horizontal: 'left' };

          // Att Header
          currentRow++;
          ws.mergeCells(`A${currentRow}:C${currentRow}`);
          ws.mergeCells(`D${currentRow}:F${currentRow}`);
          ws.mergeCells(`G${currentRow}:H${currentRow}`);
          ws.getCell(`A${currentRow}`).value = "총원";
          ws.getCell(`D${currentRow}`).value = "출근";
          ws.getCell(`G${currentRow}`).value = "결근";
          
          ['A','B','C','D','E','F','G','H'].forEach(col => {
            const cell = ws.getCell(`${col}${currentRow}`);
            cell.border = thinBorder;
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
            cell.font = { bold: true, size: 10, color: { argb: 'FF334155' } };
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
          });

          // Att Values
          currentRow++;
          ws.mergeCells(`A${currentRow}:C${currentRow}`);
          ws.mergeCells(`D${currentRow}:F${currentRow}`);
          ws.mergeCells(`G${currentRow}:H${currentRow}`);
          const att = report.attendanceData || {};
          const tCell = ws.getCell(`A${currentRow}`);
          const pCell = ws.getCell(`D${currentRow}`);
          const aCell = ws.getCell(`G${currentRow}`);
          
          tCell.value = `${att.total || 0} 명`;
          pCell.value = `${att.present || 0} 명`;
          aCell.value = `${att.absent || 0} 명`;
          
          tCell.font = { bold: true, size: 11 };
          pCell.font = { bold: true, size: 11, color: { argb: 'FF059669' } };
          aCell.font = { bold: true, size: 11, color: { argb: 'FFDC2626' } };

          ['A','B','C','D','E','F','G','H'].forEach(col => {
            const cell = ws.getCell(`${col}${currentRow}`);
            cell.border = thinBorder;
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
          });
          
          // Att Details
          currentRow++;
          ws.mergeCells(`A${currentRow}:H${currentRow}`);
          const detCell = ws.getCell(`A${currentRow}`);
          detCell.value = `📋 근태 사유 상세:   연차: ${att.annualLeave || 0}명    병가: ${att.sickLeave || 0}명    반차: ${att.halfLeave || 0}명                     (${att.reason || ''})`;
          detCell.font = { size: 10 };
          detCell.border = thinBorder;
          detCell.alignment = { vertical: 'middle', horizontal: 'left' };

        } else {
          // For Standard Forms, create a similar clean layout
          ws.mergeCells('A1:F2');
          const titleCell = ws.getCell('A1');
          titleCell.value = `작 업 일 보 (${report.processName || ''})`;
          titleCell.font = { bold: true, size: 20 };
          titleCell.alignment = { vertical: 'middle', horizontal: 'left' };
          
          ws.getCell('G1').value = "작성";
          ws.getCell('H1').value = "승인";
          ws.getCell('G2').value = report.workerName || "";
          ws.getCell('H2').value = report.approver || "관리자";
          
          ['G1', 'H1', 'G2', 'H2'].forEach(c => {
            const cell = ws.getCell(c);
            cell.border = thinBorder;
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
            if(c==='G1' || c==='H1') cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
          });

          ws.mergeCells('A3:H3');
          const subInfoCell = ws.getCell('A3');
          subInfoCell.value = `일보ID: ${report.id} | 작성자: ${report.workerName}`;
          subInfoCell.font = { size: 10, color: { argb: 'FF64748B' } };
          subInfoCell.border = thickBorderBottom;

          ws.mergeCells('A5:H5');
          ws.getCell('A5').value = "1. 작업 기본 정보";
          ws.getCell('A5').font = { bold: true, size: 12 };

          ws.getCell('A6').value = "작업 일자";
          ws.getCell('B6').value = report.date;
          ws.getCell('D6').value = "근무 시간";
          ws.getCell('E6').value = report.workHours || '08:00 ~ 17:00';

          ws.getCell('A7').value = "작업자";
          ws.getCell('B7').value = report.workerName;
          ws.getCell('D7').value = "생산 품목";
          ws.mergeCells('E7:H7');
          ws.getCell('E7').value = `[${report.itemCode || ''}] ${report.itemName || ''}`;

          ['A6','B6','D6','E6','A7','B7','D7','E7','F7','G7','H7'].forEach(c => {
            ws.getCell(c).border = thinBorder;
            if(c.startsWith('A') || c.startsWith('D')) {
              ws.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
              ws.getCell(c).font = { bold: true };
            }
          });

          ws.mergeCells('A9:H9');
          ws.getCell('A9').value = "2. 생산 실적 종합";
          ws.getCell('A9').font = { bold: true, size: 12 };

          ['A10','B10','C10','D10'].forEach((c, idx) => {
            const h = ["목표 수량", "생산 완료량", "불량 수량", "달성률"][idx];
            ws.getCell(c).value = h;
            ws.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
            ws.getCell(c).border = thinBorder;
            ws.getCell(c).font = { bold: true };
            ws.getCell(c).alignment = { horizontal: 'center' };
          });

          ['A11','B11','C11','D11'].forEach((c, idx) => {
            const v = [report.targetQty||0, report.actualQty||0, report.defectQty||0, (report.attainmentRate||0)+'%'][idx];
            ws.getCell(c).value = v;
            ws.getCell(c).border = thinBorder;
            ws.getCell(c).alignment = { horizontal: 'center' };
          });
        }
        
        // Add padding to rows
        ws.eachRow((row) => {
          row.height = 18;
        });
        
        const buffer = await wb.xlsx.writeBuffer();
        zip.file(fileName, buffer);
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      saveAs(zipBlob, `작업일보_일괄다운로드_${new Date().toLocaleDateString('sv-SE')}.zip`);
    } catch (error) {
      console.error("ZIP 다운로드 오류:", error);
      alert("다운로드 중 오류가 발생했습니다.");
    }
  };

  const handleBulkApprove = async () => {
    if (selectedIds.length === 0) return alert('승인할 일보를 선택해주세요.');
    if (confirm(`선택한 ${selectedIds.length}건을 승인하시겠습니까?`)) {
      await bulkApproveReports(selectedIds, userRole?.workerName || '관리자');
      alert('승인 완료되었습니다.');
      setSelectedIds([]);
      loadReports();
    }
  };

  const handleApproveFromModal = async (targetReport) => {
    if (!targetReport?.id) return;
    try {
      const approverName = userRole?.workerName || '관리자';
      const approvedAt = new Date().toLocaleString('ko-KR');
      await bulkApproveReports([targetReport.id], approverName);
      alert('승인 완료되었습니다.');
      setSelectedReportForModal((prev) =>
        prev && prev.id === targetReport.id
          ? { ...prev, status: '승인 완료', approver: approverName, approvedAt }
          : prev
      );
      loadReports();
    } catch (error) {
      console.error('개별 승인 오류:', error);
      alert('승인 처리 중 오류가 발생했습니다.');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return alert('삭제할 일보를 선택해주세요.');
    if (confirm(`선택한 ${selectedIds.length}건을 삭제하시겠습니까?`)) {
      await bulkDeleteReports(selectedIds);
      alert('삭제 완료되었습니다.');
      setSelectedIds([]);
      loadReports();
    }
  };

  const handleDelete = async (id) => {
    if (confirm(`${id} 일보를 삭제하시겠습니까?`)) {
      await deleteReport(id);
      alert('삭제 완료');
      loadReports();
    }
  };

  return (
    <div className="report-list-view">
      <style>{`
        .report-list-view .report-filter-actions {
          display: flex;
          gap: 8px;
          align-self: flex-end;
          width: 100%;
          justify-content: flex-end;
          margin-top: 8px;
        }
        .report-list-view .report-bulk-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          font-size: 13px;
          color: var(--text-muted);
          gap: 10px;
        }
        .report-list-view .report-bulk-actions {
          display: flex;
          gap: 8px;
        }
        @media (max-width: 768px) {
          .report-list-view .report-quick-date-btn,
          .report-list-view .report-bulk-zip-btn {
            display: none !important;
          }
          .report-list-view .report-filter-actions {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
            gap: 8px;
            margin-top: 10px;
          }
          .report-list-view .report-filter-actions .btn,
          .report-list-view .report-bulk-actions .btn {
            width: 100%;
            justify-content: center;
            white-space: nowrap;
            min-height: 40px;
            padding: 6px 8px;
          }
          .report-list-view .report-bulk-bar {
            flex-wrap: wrap;
            gap: 8px;
          }
          .report-list-view .report-result-count {
            white-space: nowrap;
            flex-shrink: 0;
          }
          .report-list-view .report-bulk-actions {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px;
            flex: 1 1 240px;
          }
        }
        body.mobile-preview-mode .report-list-view .report-quick-date-btn,
        body.mobile-preview-mode .report-list-view .report-bulk-zip-btn {
          display: none !important;
        }
        body.mobile-preview-mode .report-list-view .report-filter-actions {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
          gap: 8px;
          margin-top: 10px;
        }
        body.mobile-preview-mode .report-list-view .report-filter-actions .btn,
        body.mobile-preview-mode .report-list-view .report-bulk-actions .btn {
          width: 100%;
          justify-content: center;
          white-space: nowrap;
          min-height: 40px;
          padding: 6px 8px;
        }
        body.mobile-preview-mode .report-list-view .report-bulk-bar {
          flex-wrap: wrap;
          gap: 8px;
        }
        body.mobile-preview-mode .report-list-view .report-result-count {
          white-space: nowrap;
          flex-shrink: 0;
        }
        body.mobile-preview-mode .report-list-view .report-bulk-actions {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          flex: 1 1 240px;
        }
      `}</style>
      <div className="filter-bar">
        <div className="filter-group">
          <div className="form-group" style={{ minWidth: '120px' }}>
            <label style={{ fontSize: '11px' }}>{t('filter_start_date')}</label>
            <input type="date" max="9999-12-31" className="form-control" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ minWidth: '120px' }}>
            <label style={{ fontSize: '11px' }}>{t('filter_end_date')}</label>
            <input type="date" max="9999-12-31" className="form-control" value={endDate} onChange={e => setEndDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ minWidth: '110px' }}>
            <label style={{ fontSize: '11px', color: 'var(--accent-emerald)' }}>{t('th_vehicle')}</label>
            <select
              className="form-control"
              value={carModel}
              onChange={e => {
                const nextCar = e.target.value;
                setCarModel(nextCar);
                if (nextCar !== '9BQC' && nextCar !== 'ALL' && GM_9BQC_GRUN_PROCESSES.includes(processName)) {
                  setProcessName('ALL');
                }
              }}
            >
              <option value="ALL">{t('filter_all_cars')}</option>
              {CAR_MODELS.map(c => <option key={c.code} value={c.code}>{td(c.code)}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ minWidth: '120px' }}>
            <label style={{ fontSize: '11px', color: 'var(--accent-cyan)' }}>{t('form_process')}</label>
            <select className="form-control" value={processName} onChange={e => setProcessName(e.target.value)}>
              <option value="ALL">{t('report_filter_all')}</option>
              {DEFAULT_PROCESSES.map(p => <option key={p.name} value={p.name}>{td(p.name)}</option>)}
              {(carModel === '9BQC' || carModel === 'ALL') && (
                <optgroup label={`9BQC ${td('세부 공정')}`}>
                  {GM_9BQC_GRUN_PROCESSES.map(pName => (
                    <option key={pName} value={pName}>{td(pName)}</option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>
          <div className="form-group" style={{ minWidth: '110px' }}>
            <label style={{ fontSize: '11px' }}>{t('th_status')}</label>
            <select className="form-control" value={status} onChange={e => setStatus(e.target.value)}>
              <option value="ALL">{t('report_filter_status')}</option>
              <option value="임시저장">{t('filter_draft_only')}</option>
              <option value="승인 대기">{t('filter_pending_only')}</option>
              <option value="승인 완료">{t('filter_approved_only')}</option>
              <option value="반려">{t('filter_rejected_only')}</option>
            </select>
          </div>
          <div className="form-group" style={{ minWidth: '160px' }}>
            <label style={{ fontSize: '11px' }}>{td('검색')}</label>
            <input type="text" className="form-control" placeholder={td('작업자, 품목, 일보ID')} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
        </div>

        <div className="report-filter-actions">
          <button 
            className="btn btn-outline-secondary btn-sm report-quick-date-btn" 
            onClick={() => {
              const dStr = getOffsetDateStr(-2);
              setStartDate(dStr);
              setEndDate(dStr);
            }}
          >
            {td(`${getOffsetDateStr(-2).substring(5).replace('-', '.')} 조회`)}
          </button>
          
          <button 
            className="btn btn-outline-secondary btn-sm report-quick-date-btn" 
            onClick={() => {
              const dStr = getOffsetDateStr(-1);
              setStartDate(dStr);
              setEndDate(dStr);
            }}
          >
            {td(`${getOffsetDateStr(-1).substring(5).replace('-', '.')} 조회`)}
          </button>

          <button 
            className="btn btn-outline-secondary btn-sm report-quick-date-btn" 
            onClick={() => {
              const dStr = getOffsetDateStr(0);
              setStartDate(dStr);
              setEndDate(dStr);
            }}
            style={{ borderColor: 'var(--accent-emerald)', color: 'var(--accent-emerald)' }}
          >
            {td(`${getOffsetDateStr(0).substring(5).replace('-', '.')} 조회`)}
          </button>
          {userRole?.role !== 'worker' && (
            <button className="btn btn-outline-primary btn-sm" onClick={toggleViewMode}>
              {viewMode === 'list' ? td('🪧 제출 현황 보드') : td('📋 리스트 보기')}
            </button>
          )}

          <button className="btn btn-primary btn-sm" onClick={() => navigate('/form')}>
            <span>➕</span> {t('nav_form')}
          </button>
        </div>
      </div>

      <div className="report-bulk-bar">
        <div className="report-result-count">
          <span>{td('조회 결과:')} </span>
          <strong style={{ color: 'var(--accent-cyan)' }}>{filteredReports.length}</strong>
          {lang === 'ko' ? '건' : ''}
          {searchQuery && reports.length !== filteredReports.length && (
            <span style={{ marginLeft: '6px', color: 'var(--text-muted)' }}>{td(`(전체 ${reports.length}건 중 검색)`)}</span>
          )}
        </div>
        <div className="report-bulk-actions">
          {userRole?.role !== 'worker' && (
            <>
              <button className="btn btn-info btn-sm report-bulk-zip-btn" onClick={handleBulkDownloadZIP} style={{ backgroundColor: '#0284c7', color: 'white', border: 'none' }}>
                {td('선택항목 다운로드 (ZIP)')}
              </button>
              <button className="btn btn-success btn-sm" onClick={handleBulkApprove}>{t('btn_bulk_approve')}</button>
              <button className="btn btn-danger btn-sm" onClick={handleBulkDelete}>{t('btn_bulk_delete')}</button>
            </>
          )}
        </div>
      </div>

      
      
      {viewMode === 'board' ? (() => {
        const grouped = {};
        const submittedWorkers = new Set();
        
        filteredReports.forEach(r => {
          let carModel = r.carModel || '기타 차종';
          let itemName = r.itemName || '기타 부품';
          let processName = r.processName || '기타 공정';
          
          if (r.isLeaderForm || processName === '반장 작업일보') {
            carModel = '공통';
            itemName = '공통';
            processName = '반장 작업일보';
          }
          if (r.isForkliftForm || processName === '지게차작업') {
            carModel = '공통';
            itemName = '공통';
            processName = '지게차작업';
          }
          if (r.isSupportForm || processName === '출하지원') {
            carModel = '공통';
            itemName = '공통';
            processName = '출하지원';
          }
          if (r.isFmbForm || processName === 'FMB보관실') {
            carModel = '공통';
            itemName = '공통';
            processName = 'FMB보관실';
          }
          
          submittedWorkers.add(r.workerName);
          
          if (!grouped[carModel]) grouped[carModel] = {};
          if (!grouped[carModel][itemName]) grouped[carModel][itemName] = {};
          if (!grouped[carModel][itemName][processName]) grouped[carModel][itemName][processName] = [];
          
          grouped[carModel][itemName][processName].push(r);
        });

        const renderWorkerCard = (w, userReports) => {
          const hasSubmitted = userReports.some(r => r.status !== '임시저장');
          const hasDraft = userReports.some(r => r.status === '임시저장');
          const draft = hasDraft ? userReports.find(r => r.status === '임시저장') : null;
          
          let hasLotCho = false, hasDimCho = false;
          let hasLotJung = false, hasDimJung = false;
          let hasLotJong = false, hasDimJong = false;
          const noDimFormCodes = new Set([
            1003, 1012, 1013, 1023, 1033, 1043,
            2001, 2004, 2011, 2014, 2026, 2034, 2041, 2043,
            3003, 3013,
            4003, 4013, 4023, 4033,
            5007, 6003
          ]);
          const draftProc = String(draft?.processName || '');
          const hasNoDimSection = Boolean(
            draft &&
              (noDimFormCodes.has(Number(draft.formCode)) ||
                draftProc === '후가공-D/V' ||
                draftProc === '후가공')
          );

          if (draft) {
            const draftVulc = draft.vulcTable || draft.vulcData || {};
            hasLotCho = draft.materialLots && Object.entries(draft.materialLots).some(([k, v]) => k.includes('초물') && v && String(v).trim() !== '');
            hasDimCho =
              (draft.dimData && Object.entries(draft.dimData).some(([k, v]) => k.includes('초') && v && String(v).trim() !== '')) ||
              Object.entries(draftVulc).some(([k, v]) => (k.includes('_start_') || k.includes('_초_')) && v && String(v).trim() !== '');
            hasLotJung = draft.materialLots && Object.entries(draft.materialLots).some(([k, v]) => k.includes('중물') && v && String(v).trim() !== '');
            hasDimJung =
              (draft.dimData && Object.entries(draft.dimData).some(([k, v]) => k.includes('중') && v && String(v).trim() !== '')) ||
              Object.entries(draftVulc).some(([k, v]) => (k.includes('_harf_') || k.includes('_중_')) && v && String(v).trim() !== '');
            hasLotJong = draft.materialLots && Object.entries(draft.materialLots).some(([k, v]) => k.includes('종물') && v && String(v).trim() !== '');
            hasDimJong =
              (draft.dimData && Object.entries(draft.dimData).some(([k, v]) => k.includes('종') && v && String(v).trim() !== '')) ||
              Object.entries(draftVulc).some(([k, v]) => (k.includes('_finish_') || k.includes('_종_')) && v && String(v).trim() !== '');
          }

          return (
            <div 
              key={w.id || w.name} 
              onClick={() => { setSearchQuery(w.name); setViewMode('list'); }}
              style={{ 
                border: '1px solid var(--border-color)', 
                borderRadius: '12px', 
                padding: '12px', 
                backgroundColor: hasSubmitted ? '#f0fdf4' : (hasDraft ? '#f8fafc' : '#fef2f2'), 
                cursor: 'pointer', 
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                transition: 'transform 0.2s',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '12px' }}>
                <div style={{ fontSize: '24px', lineHeight: 1 }}>{hasSubmitted ? '✅' : (hasDraft ? '📝' : '❌')}</div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '15px', color: '#334155' }}>{w.name}</div>
                  <div style={{ fontSize: '12px', color: hasSubmitted ? '#166534' : (hasDraft ? '#0369a1' : '#991b1b'), fontWeight: '700' }}>
                    {hasSubmitted ? td('제출 완료') : (hasDraft ? td('작성 중') : td('미제출'))}
                  </div>
                </div>
              </div>


              {!hasSubmitted && hasDraft && !userReports.some(r => r.isLeaderForm || r.processName === '반장 작업일보' || r.isForkliftForm || r.processName === '지게차작업' || r.isSupportForm || r.processName === '출하지원' || r.isFmbForm || r.processName === 'FMB보관실') && (
                <div style={{ fontSize: '11px', textAlign: 'left', background: '#fff', padding: '8px', borderRadius: '6px', width: '100%', marginTop: '4px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ color: hasLotCho ? '#15803d' : '#94a3b8', fontWeight: hasLotCho ? 'bold' : 'normal' }}>
                    {hasLotCho ? '✅' : '⏳'} {td('소재 LOT (초물)')}
                  </div>
                  {!hasNoDimSection && (
                    <div style={{ color: hasDimCho ? '#15803d' : '#94a3b8', fontWeight: hasDimCho ? 'bold' : 'normal' }}>
                      {hasDimCho ? '✅' : '⏳'} {td('치수검사 (초물)')}
                    </div>
                  )}
                  
                  {(hasLotJung || hasDimJung) && (
                    <>
                      <div style={{ borderTop: '1px dashed #e2e8f0', margin: '2px 0' }}></div>
                      <div style={{ color: hasLotJung ? '#15803d' : '#94a3b8', fontWeight: hasLotJung ? 'bold' : 'normal' }}>
                        {hasLotJung ? '✅' : '⏳'} {td('소재 LOT (중물)')}
                      </div>
                      {!hasNoDimSection && (
                        <div style={{ color: hasDimJung ? '#15803d' : '#94a3b8', fontWeight: hasDimJung ? 'bold' : 'normal' }}>
                          {hasDimJung ? '✅' : '⏳'} {td('치수검사 (중물)')}
                        </div>
                      )}
                    </>
                  )}

                  {(hasLotJong || hasDimJong) && (
                    <>
                      <div style={{ borderTop: '1px dashed #e2e8f0', margin: '2px 0' }}></div>
                      <div style={{ color: hasLotJong ? '#15803d' : '#94a3b8', fontWeight: hasLotJong ? 'bold' : 'normal' }}>
                        {hasLotJong ? '✅' : '⏳'} {td('소재 LOT (종물)')}
                      </div>
                      {!hasNoDimSection && (
                        <div style={{ color: hasDimJong ? '#15803d' : '#94a3b8', fontWeight: hasDimJong ? 'bold' : 'normal' }}>
                          {hasDimJong ? '✅' : '⏳'} {td('치수검사 (종물)')}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          );
        };

        const fieldWorkers = allWorkers.filter(w => w.process !== '관리' && w.dept !== '관리팀');
        
        // 제출자 중 실제 현장 작업자만 필터링하여 100% 초과 방지
        const submittedFieldWorkersCount = [...submittedWorkers].filter(name => fieldWorkers.some(fw => fw.name === name)).length;
        const completionRate = fieldWorkers.length > 0 ? ((submittedFieldWorkersCount / fieldWorkers.length) * 100).toFixed(1) : '0.0';

        return (
          <div style={{ padding: '16px', backgroundColor: 'var(--surface-color)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', background: '#eff6ff', color: '#1e3a8a', padding: '8px 16px', borderRadius: '24px', border: '1px solid #bfdbfe', fontWeight: 'bold' }}>
                <span style={{ marginRight: '8px', fontSize: '18px' }}>📊</span>
                작업일보 작성율: {completionRate}%
                <span style={{ fontSize: '12px', fontWeight: 'normal', color: '#3b82f6', marginLeft: '8px', paddingLeft: '8px', borderLeft: '1px solid #93c5fd' }}>
                  {submittedFieldWorkersCount}명 / {fieldWorkers.length}명
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginBottom: '24px' }}>
              {Object.entries(grouped)
                .sort(([carModelA], [carModelB]) => {
                  const idxA = CAR_MODELS.findIndex(c => c.code === carModelA);
                  const idxB = CAR_MODELS.findIndex(c => c.code === carModelB);
                  return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
                })
                .flatMap(([carModel, items]) => 
                  Object.entries(items)
                    .sort(([itemA], [itemB]) => {
                      const parts = CAR_MODEL_PARTS[carModel] || [];
                      const idxA = parts.findIndex(p => p.name === itemA || p.code === itemA);
                      const idxB = parts.findIndex(p => p.name === itemB || p.code === itemB);
                      return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
                    })
                    .map(([itemName, processes]) => (
                  <div key={`${carModel}-${itemName}`} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '20px', background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
                    <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#0f172a', borderBottom: '2px solid #3b82f6', paddingBottom: '8px', display: 'inline-block', whiteSpace: 'nowrap' }}>
                      🚗 {carModel} – {itemName}
                    </h3>
                    
                    <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'nowrap', gap: '24px', alignItems: 'flex-start' }}>
                      {Object.entries(processes)
                        .sort(([pNameA], [pNameB]) => {
                          const idxA = DEFAULT_PROCESSES.findIndex(p => p.name === pNameA);
                          const idxB = DEFAULT_PROCESSES.findIndex(p => p.name === pNameB);
                          return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
                        })
                        .map(([processName, reps]) => {
                          const processWorkers = {};
                        reps.forEach(r => {
                          if (!processWorkers[r.workerName]) processWorkers[r.workerName] = [];
                          processWorkers[r.workerName].push(r);
                        });
                        const wEntries = Object.entries(processWorkers);
                        const chunkedWorkers = [];
                        for (let i = 0; i < wEntries.length; i += 3) {
                          chunkedWorkers.push(wEntries.slice(i, i + 3));
                        }
                        const processColSpan = chunkedWorkers.length || 1;
                        
                        return (
                          <div key={processName} style={{ display: 'flex', flexDirection: 'column', flex: '0 0 auto' }}>
                            <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#1e293b', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid #cbd5e1' }}>
                              ⚙️ {processName}
                            </div>
                            <div style={{ display: 'flex', gap: '12px', flexWrap: 'nowrap' }}>
                              {chunkedWorkers.map((chunk, chunkIdx) => (
                                <div key={chunkIdx} style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '200px' }}>
                                  {chunk.map(([wName, wReports]) => {
                                    const wInfo = allWorkers.find(x => x.name === wName) || { id: wName + processName, name: wName };
                                    const renderInfo = { ...wInfo, id: wInfo.id + '-' + processName + '-' + itemName };
                                    return renderWorkerCard(renderInfo, wReports);
                                  })}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', background: '#fef2f2' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#991b1b', borderBottom: '2px solid #fecdd3', paddingBottom: '8px', display: 'inline-block' }}>❌ 미작성 인원 (제출 및 임시저장 없음)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' }}>
                {fieldWorkers.filter(w => !submittedWorkers.has(w.name)).map(w => renderWorkerCard(w, []))}
              </div>
            </div>

          </div>
        );
      })()
      : (
      <>
        <style>{`
          .report-list-view .report-mobile-card-list {
            display: none;
          }
          .report-list-view .report-desktop-table-wrap {
            display: block;
          }
          @media (max-width: 768px) {
            .report-list-view .report-desktop-table-wrap {
              display: none !important;
            }
            .report-list-view .report-mobile-card-list {
              display: flex;
              flex-direction: column;
              gap: 14px;
              padding: 4px 0 12px 0;
            }
          }
          body.mobile-preview-mode .report-list-view .report-desktop-table-wrap {
            display: none !important;
          }
          body.mobile-preview-mode .report-list-view .report-mobile-card-list {
            display: flex;
            flex-direction: column;
            gap: 14px;
            padding: 4px 0 12px 0;
          }
          .report-list-view .report-mobile-card {
            background: #ffffff;
            border: 1px solid #cbd5e1;
            border-radius: 12px;
            padding: 12px;
            box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
          }
          .report-list-view .report-mobile-actions {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            margin-bottom: 10px;
          }
          .report-list-view .report-mobile-action-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 36px;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
            border: 1px solid transparent;
            white-space: nowrap;
          }
          .report-list-view .report-mobile-meta {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px 12px;
            padding-top: 8px;
            border-top: 1px solid #e2e8f0;
          }
          .report-list-view .report-mobile-top-meta {
            grid-column: 1 / -1;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            min-width: 0;
            padding-bottom: 6px;
            border-bottom: 1px dashed #e2e8f0;
          }
          .report-list-view .report-mobile-meta-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 6px;
            min-width: 0;
            font-size: 12px;
          }
          .report-list-view .report-mobile-meta-label {
            color: #64748b;
            font-size: 11px;
            font-weight: 600;
            flex-shrink: 0;
          }
          .report-list-view .report-mobile-meta-val {
            font-weight: 700;
            color: #0f172a;
            text-align: right;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        `}</style>

        {/* 모바일 전용 카드형 목록 (1행: 작성자 · 작업일자 · 차종 / 2행: 공정 · 상태 + 상단 사각형 버튼 3개) */}
        <div className="report-mobile-card-list">
          {loading ? (
            <div style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>
          ) : filteredReports.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-dim)', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              {td('조건에 일치하는 작업일보가 없습니다.')}
            </div>
          ) : (
            filteredReports.map((r) => (
              <div key={`mobile-${r.id}`} className="report-mobile-card">
                <div className="report-mobile-actions">
                  <button
                    type="button"
                    className="report-mobile-action-btn"
                    onClick={() => setSelectedReportForModal(r)}
                    style={{ background: '#f1f5f9', borderColor: '#cbd5e1', color: '#334155' }}
                  >
                    {td('상세보기')}
                  </button>
                  <button
                    type="button"
                    className="report-mobile-action-btn"
                    onClick={() => navigate('/form', { state: { existingData: r } })}
                    style={{ background: '#0284c7', borderColor: '#0369a1', color: '#ffffff' }}
                  >
                    {td('이어작성')}
                  </button>
                  <button
                    type="button"
                    className="report-mobile-action-btn"
                    onClick={() => handleDelete(r.id)}
                    style={{ background: '#fef2f2', borderColor: '#fecaca', color: '#dc2626' }}
                  >
                    {t('btn_delete')}
                  </button>
                </div>

                <div className="report-mobile-meta">
                  <div className="report-mobile-top-meta">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0, flex: '1 1 auto' }}>
                      <span className="report-mobile-meta-label">{t('th_worker')}</span>
                      <span className="report-mobile-meta-val" style={{ textAlign: 'left' }}>{r.workerName || '-'}</span>
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155', fontVariantNumeric: 'tabular-nums', flexShrink: 0, whiteSpace: 'nowrap' }}>
                      {r.date}
                    </span>
                    <span style={{ color: 'var(--accent-emerald)', background: 'rgba(5,150,105,0.12)', padding: '2px 7px', borderRadius: '4px', fontSize: '12px', fontWeight: 700, flexShrink: 0, whiteSpace: 'nowrap' }}>
                      {td(r.carModel)}
                    </span>
                  </div>
                  <div className="report-mobile-meta-item">
                    <span className="report-mobile-meta-label">{t('form_process')}</span>
                    <span className="report-mobile-meta-val">{td(r.processName)}</span>
                  </div>
                  <div className="report-mobile-meta-item">
                    <span className="report-mobile-meta-label">{t('th_status')}</span>
                    <span className={`status-badge ${r.status === '승인 완료' ? 'approved' : r.status === '반려' ? 'rejected' : r.status === '임시저장' ? 'draft' : 'pending'}`} style={{ padding: '2px 6px', fontSize: '11px' }}>
                      {td(r.status)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

      <div className="table-container report-desktop-table-wrap">
        {loading ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>
        ) : (
          <table className="data-table responsive-data-table">
            <thead>
              {/* 데스크탑 헤더 */}
              <tr className="desktop-row">
                <th style={{ width: '40px', textAlign: 'center' }}>
                  <input type="checkbox" onChange={handleSelectAll} checked={filteredReports.length > 0 && selectedIds.length === filteredReports.length} />
                </th>
                <th>{td('일보 ID')}</th>
                <th>{td('작업일자')}</th>
                <th>{t('th_vehicle')}</th>
                <th>{t('form_process')}</th>
                <th>{t('th_worker')}</th>
                <th>{t('label_item_select')}</th>
                <th style={{ textAlign: 'right' }}>{td('완료')}</th>
                <th style={{ textAlign: 'right' }}>{t('th_defect')}</th>
                <th style={{ textAlign: 'right' }}>{t('kpi_target_rate')}</th>
                <th>{t('th_status')}</th>
                <th style={{ textAlign: 'center' }}>{t('th_action')}</th>
              </tr>

              {/* 모바일 헤더 */}
              <tr className="mobile-row mobile-row-top">
                <th rowSpan="2" style={{ textAlign: 'center', borderRight: 'none', width: '80px', verticalAlign: 'middle' }}>{t('th_action')}</th>
                <th style={{ borderBottom: 'none' }}>{td('작업일자')}</th>
                <th style={{ borderBottom: 'none' }}>{t('form_process')}</th>
                <th style={{ borderBottom: 'none' }}>{td('생산품목')}</th>
                <th style={{ textAlign: 'right', borderBottom: 'none' }}>{td('완료')}</th>
                <th rowSpan="2" style={{ textAlign: 'center', borderLeft: 'none', verticalAlign: 'middle' }}>{td('일보 아이디')}</th>
              </tr>
              <tr className="mobile-row mobile-row-bottom">
                <th style={{ borderTop: 'none' }}>{t('th_vehicle')}</th>
                <th style={{ borderTop: 'none' }}>{t('th_worker')}</th>
                <th style={{ borderTop: 'none' }}>{t('th_status')}</th>
                <th style={{ borderTop: 'none', textAlign: 'right' }}>{t('th_defect')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map(r => (
                <React.Fragment key={r.id}>
                  {/* 데스크탑 데이터 행 */}
                  <tr className="desktop-row">
                    <td style={{ textAlign: 'center' }}>
                      <input type="checkbox" checked={selectedIds.includes(r.id)} onChange={() => handleSelect(r.id)} />
                    </td>
                    <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent-cyan)' }}>{r.id}</td>
                    <td>{r.date}</td>
                    <td><span style={{ fontWeight: 700, color: 'var(--accent-emerald)', background: 'rgba(5,150,105,0.12)', padding: '2px 6px', borderRadius: '4px', fontSize: '11px' }}>{td(r.carModel)}</span></td>
                    <td><span style={{ fontWeight: 700 }}>{td(r.processName)}</span></td>
                    <td style={{ fontWeight: 700 }}>{r.workerName}</td>
                    <td><div style={{ fontWeight: 600 }}>{td(r.itemName || '기본 품목')}</div></td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--accent-emerald)' }}>{r.actualQty?.toLocaleString()} EA</td>
                    <td style={{ textAlign: 'right', color: r.defectQty > 0 ? 'var(--accent-rose)' : 'var(--text-muted)' }}>{r.defectQty?.toLocaleString()} EA</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{r.attainmentRate}%</td>
                    <td>
                      <span className={`status-badge ${r.status === '승인 완료' ? 'approved' : r.status === '반려' ? 'rejected' : r.status === '임시저장' ? 'draft' : 'pending'}`}>
                        {td(r.status)}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => setSelectedReportForModal(r)} title={td('상세보기(인쇄)')}>👁️</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/form', { state: { existingData: r } })} title={t('btn_edit')}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)} title={t('btn_delete')}>🗑️</button>
                      </div>
                    </td>
                  </tr>

                  {/* 모바일 데이터 행 1 */}
                  <tr className="mobile-row mobile-row-top">
                    <td rowSpan="2" style={{ borderRight: 'none', verticalAlign: 'middle', padding: '6px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-start' }}>
                        <button className="btn btn-sm" onClick={() => setSelectedReportForModal(r)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0', fontSize: '12px', background: 'transparent', border: 'none', color: 'var(--text-main)', boxShadow: 'none' }}>
                          <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#164e63', border: '1px solid #083344', flexShrink: 0 }}></div>
                          <span style={{ minWidth: '45px', textAlign: 'center' }}>{td('상세보기')}</span>
                        </button>
                        <button className="btn btn-sm" onClick={() => navigate('/form', { state: { existingData: r } })} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0', fontSize: '12px', background: 'transparent', border: 'none', color: 'var(--text-main)', boxShadow: 'none' }}>
                          <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#164e63', border: '1px solid #083344', flexShrink: '0' }}></div>
                          <span style={{ minWidth: '45px', textAlign: 'center' }}>{td('이어작성')}</span>
                        </button>
                        <button className="btn btn-sm" onClick={() => handleDelete(r.id)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0', fontSize: '12px', background: 'transparent', border: 'none', color: 'var(--text-main)', boxShadow: 'none' }}>
                          <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#164e63', border: '1px solid #083344', flexShrink: 0 }}></div>
                          <span style={{ minWidth: '45px', textAlign: 'center' }}>{t('btn_delete')}</span>
                        </button>
                      </div>
                    </td>
                    <td style={{ borderBottom: 'none', padding: '6px', fontSize: '11px' }}>{r.date}</td>
                    <td style={{ borderBottom: 'none', padding: '6px', fontSize: '11px' }}><span style={{ fontWeight: 700 }}>{td(r.processName)}</span></td>
                    <td style={{ borderBottom: 'none', padding: '6px', fontSize: '11px' }}><div style={{ fontWeight: 600 }}>{td(r.itemName || '기본 품목')}</div></td>
                    <td style={{ borderBottom: 'none', padding: '6px', fontSize: '11px', textAlign: 'right', fontWeight: 700, color: 'var(--accent-emerald)' }}>{r.actualQty?.toLocaleString()} EA</td>
                    <td rowSpan="2" style={{ borderLeft: 'none', padding: '6px', verticalAlign: 'middle', textAlign: 'center', fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent-cyan)', fontSize: '11px' }}>
                      <div style={{ wordBreak: 'break-all' }}>{r.id}</div>
                    </td>
                  </tr>
                  
                  {/* 모바일 데이터 행 2 */}
                  <tr className="mobile-row mobile-row-bottom">
                    <td style={{ borderTop: 'none', padding: '6px', fontSize: '11px' }}>
                      <span style={{ fontWeight: 700, color: 'var(--accent-emerald)', background: 'rgba(5,150,105,0.12)', padding: '2px 4px', borderRadius: '4px' }}>{td(r.carModel)}</span>
                    </td>
                    <td style={{ borderTop: 'none', padding: '6px', fontSize: '11px', fontWeight: 700 }}>{r.workerName}</td>
                    <td style={{ borderTop: 'none', padding: '6px', fontSize: '11px' }}>
                      <span className={`status-badge ${r.status === '승인 완료' ? 'approved' : r.status === '반려' ? 'rejected' : r.status === '임시저장' ? 'draft' : 'pending'}`} style={{ padding: '2px 4px', fontSize: '10px' }}>
                        {td(r.status)}
                      </span>
                    </td>
                    <td style={{ borderTop: 'none', padding: '6px', fontSize: '11px', textAlign: 'right', color: r.defectQty > 0 ? 'var(--accent-rose)' : 'var(--text-muted)' }}>
                      {r.defectQty?.toLocaleString()} EA
                    </td>
                  </tr>
                </React.Fragment>
              ))}
              {filteredReports.length === 0 && (
                <tr className="desktop-row">
                  <td colSpan="12" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-dim)' }}>
                    {td('조건에 일치하는 작업일보가 없습니다.')}
                  </td>
                </tr>
              )}
              {filteredReports.length === 0 && (
                <tr className="mobile-row">
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-dim)' }}>
                    {td('조건에 일치하는 작업일보가 없습니다.')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
      </>
      )}

      <LegacyDetailModal 
        report={selectedReportForModal} 
        onClose={() => setSelectedReportForModal(null)} 
        onApprove={handleApproveFromModal}
      />
    </div>
  );
}