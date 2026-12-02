import React, { useEffect, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { fetchReportDowntimePhoto } from '../../services/firestore';

const EQUIPMENT_REPAIR_TYPES = ['온조기', '상단누유', '하단누유', '작동이상'];

const buildEqRepairMobileCss = (prefix) => `
  ${prefix} > .modal-content {
    width: 96% !important;
    max-width: 96vw !important;
    max-height: 94vh !important;
    padding: 0 !important;
    border-radius: 10px !important;
  }
  ${prefix} .eq-repair-header {
    padding: 12px 14px !important;
  }
  ${prefix} .eq-repair-header .modal-title {
    font-size: 15.5px !important;
  }
  ${prefix} .eq-repair-body {
    padding: 12px !important;
  }
  ${prefix} .eq-repair-doc-title {
    font-size: 17px !important;
    margin-bottom: 12px !important;
  }
  ${prefix} .eq-repair-top-table thead {
    display: none !important;
  }
  ${prefix} .eq-repair-top-table,
  ${prefix} .eq-repair-top-table tbody,
  ${prefix} .eq-repair-top-table tr {
    display: block !important;
    width: 100% !important;
  }
  ${prefix} .eq-repair-top-table td {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: 10px !important;
    width: 100% !important;
    border-left: none !important;
    border-right: none !important;
    border-top: none !important;
    border-bottom: 1px solid #cbd5e1 !important;
    padding: 7px 10px !important;
    text-align: left !important;
    background: #ffffff !important;
  }
  ${prefix} .eq-repair-top-table td[data-label]::before {
    content: attr(data-label);
    flex: 0 0 92px;
    font-weight: 800;
    font-size: 12px;
    color: #1e3a8a;
    background: #dbeafe;
    padding: 4px 6px;
    border-radius: 4px;
    text-align: center;
    white-space: nowrap;
  }
  ${prefix} .eq-repair-top-table td > input {
    flex: 1 1 auto !important;
    min-width: 0 !important;
    text-align: left !important;
    padding: 4px 6px !important;
    border: 1px solid #cbd5e1 !important;
    border-radius: 6px !important;
    background: #f8fafc !important;
  }
  ${prefix} .eq-repair-top-table td > .eq-repair-type-group {
    flex: 1 1 auto !important;
    flex-direction: row !important;
    flex-wrap: wrap !important;
    gap: 8px 12px !important;
  }
  ${prefix} .eq-repair-split-row {
    flex-direction: column !important;
  }
  ${prefix} .eq-repair-split-col {
    border-right: none !important;
    border-bottom: 1px solid #94a3b8 !important;
    min-height: auto !important;
  }
  ${prefix} .eq-repair-split-col:last-child {
    border-bottom: none !important;
  }
  ${prefix} .eq-repair-photo-slot {
    height: 190px !important;
  }
  ${prefix} .eq-repair-verify-row {
    flex-direction: column !important;
    align-items: stretch !important;
  }
  ${prefix} .eq-repair-verify-row > div {
    width: 100% !important;
    border-left: none !important;
    border-top: 1px solid #fbcfe8 !important;
    padding: 8px 10px !important;
  }
  ${prefix} .eq-repair-verify-row > div:first-child {
    border-top: none !important;
  }
  ${prefix} .eq-repair-footer {
    padding: 10px 12px !important;
    gap: 8px !important;
    flex-wrap: wrap !important;
  }
  ${prefix} .eq-repair-footer button {
    flex: 1 1 auto !important;
    padding: 9px 10px !important;
    font-size: 13px !important;
  }
`;

const EQ_REPAIR_SCOPED_CSS = `
  @media (max-width: 768px) {
    ${buildEqRepairMobileCss('[data-eq-repair-modal="1"]')}
  }
  ${buildEqRepairMobileCss('body.mobile-preview-mode [data-eq-repair-modal="1"]')}
`;

export default function EquipmentRepairRequestModal({ equipment, initialData, onClose, onSave, readOnly = false }) {
  const [formData, setFormData] = useState(() => ({
    equipmentName: initialData?.equipmentName ?? equipment?.name ?? '',
    equipmentCode: initialData?.equipmentCode ?? equipment?.code ?? '',
    department: initialData?.department ?? '㈜조영산업',
    requestDate: initialData?.requestDate || new Date().toLocaleDateString('sv-SE'),
    requestType: initialData?.requestType || '온조기',
    pic: initialData?.pic ?? '',
    completionDate: initialData?.completionDate ?? '',
    remarks: initialData?.remarks ?? '',
    requestContent: initialData?.requestContent ?? '',
    actionContent: initialData?.actionContent ?? '',
    verificationResult: initialData?.verificationResult ?? '',
    qualityPic: initialData?.qualityPic ?? '',
    beforePhotoId: initialData?.beforePhotoId ?? '',
    beforeImage: initialData?.beforeImage ?? '',
    afterImage: initialData?.afterImage ?? ''
  }));

  useEffect(() => {
    if (formData.beforeImage || !formData.beforePhotoId) return undefined;
    let alive = true;
    fetchReportDowntimePhoto(formData.beforePhotoId).then((url) => {
      if (!alive || !url) return;
      setFormData((prev) => (prev.beforeImage ? prev : { ...prev, beforeImage: url }));
    });
    return () => {
      alive = false;
    };
  }, [formData.beforePhotoId, formData.beforeImage]);

  const handleSave = async () => {
    try {
      if (onSave) {
        onSave(formData);
      } else {
        alert('저장되었습니다.');
        onClose();
      }
    } catch (e) {
      console.error('Failed to save repair request:', e);
      alert('저장 실패!');
    }
  };

  const handleImageUpload = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          const MAX_SIZE = 400;
          
          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setFormData(prev => ({ ...prev, [field]: dataUrl }));
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const thStyle = { background: '#dbeafe', border: '1px solid #94a3b8', padding: '8px 4px', fontWeight: 'bold', textAlign: 'center', fontSize: '13px', color: '#1e293b' };
  const tdStyle = { background: '#eff6ff', border: '1px solid #94a3b8', padding: '4px', textAlign: 'center', fontSize: '13px' };
  const inputStyle = { width: '100%', border: 'none', background: 'transparent', textAlign: 'center', outline: 'none' };

  return (
    <div className="modal-backdrop active" data-eq-repair-modal="1" onClick={onClose} style={{ zIndex: 9999 }}>
      <style>{EQ_REPAIR_SCOPED_CSS}</style>
      <div className="modal-content" style={{ maxWidth: '1000px', maxHeight: '95vh', display: 'flex', flexDirection: 'column', padding: '0', borderRadius: '12px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="modal-header eq-repair-header" style={{ padding: '16px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="modal-title" style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🛠️</span> 설비 수리 의뢰서
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', fontSize: '24px', color: '#64748b', cursor: 'pointer', lineHeight: 1 }}>&times;</button>
        </div>

        {/* Body */}
        <div className="modal-body eq-repair-body" style={{ overflowY: 'auto', flex: 1, padding: '32px', background: '#ffffff' }}>
          
          <h2 className="eq-repair-doc-title" style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 20px 0', color: '#000', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>▣</span> 양산 설비 수리 의뢰서
          </h2>

          <fieldset disabled={readOnly} style={{ border: 'none', padding: 0, margin: 0, minWidth: 0 }}>
          <div style={{ border: '1px solid #94a3b8', width: '100%' }}>
            {/* Top Table */}
            <table className="eq-repair-top-table" style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, width: '13%', borderTop: 'none', borderLeft: 'none' }}>설비명</th>
                  <th style={{ ...thStyle, width: '11%', borderTop: 'none' }}>설비번호</th>
                  <th style={{ ...thStyle, width: '17%', borderTop: 'none' }}>의뢰 부서 및 협력 업체</th>
                  <th style={{ ...thStyle, width: '13.5%', borderTop: 'none' }}>의뢰일자</th>
                  <th style={{ ...thStyle, width: '11%', borderTop: 'none' }}>의뢰구분</th>
                  <th style={{ ...thStyle, width: '9%', borderTop: 'none' }}>수리담당</th>
                  <th style={{ ...thStyle, width: '13.5%', borderTop: 'none' }}>완료일</th>
                  <th style={{ ...thStyle, width: '12%', borderTop: 'none', borderRight: 'none' }}>비고</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td data-label="설비명" style={{ ...tdStyle, borderLeft: 'none' }}>
                    <input
                      type="text"
                      style={{ ...inputStyle, fontWeight: 600 }}
                      value={formData.equipmentName}
                      onChange={e => setFormData({ ...formData, equipmentName: e.target.value })}
                    />
                  </td>
                  <td data-label="설비번호" style={tdStyle}>
                    <input
                      type="text"
                      style={{ ...inputStyle, fontWeight: 600 }}
                      value={formData.equipmentCode}
                      onChange={e => setFormData({ ...formData, equipmentCode: e.target.value })}
                    />
                  </td>
                  <td data-label="의뢰부서/업체" style={tdStyle}>
                    <input
                      type="text"
                      style={inputStyle}
                      value={formData.department}
                      onChange={e => setFormData({ ...formData, department: e.target.value })}
                    />
                  </td>
                  <td data-label="의뢰일자" style={tdStyle}>
                    <input
                      type="date"
                      max="9999-12-31"
                      style={inputStyle}
                      value={formData.requestDate}
                      onChange={e => setFormData({ ...formData, requestDate: e.target.value })}
                    />
                  </td>
                  <td data-label="의뢰구분" style={{ ...tdStyle, padding: '8px 6px' }}>
                    <div className="eq-repair-type-group" style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', gap: '5px', fontSize: '12px' }}>
                      {EQUIPMENT_REPAIR_TYPES.map(type => (
                        <label
                          key={type}
                          style={{
                            cursor: readOnly ? 'default' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            whiteSpace: 'nowrap',
                            fontWeight: formData.requestType === type ? 'bold' : 'normal',
                            color: formData.requestType === type ? '#1d4ed8' : '#1e293b'
                          }}
                        >
                          <input
                            type="radio"
                            name="eqRepairRequestType"
                            checked={formData.requestType === type}
                            onChange={() => setFormData({ ...formData, requestType: type })}
                            style={{ margin: 0 }}
                          />
                          {type}
                        </label>
                      ))}
                      {formData.requestType && !EQUIPMENT_REPAIR_TYPES.includes(formData.requestType) && (
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap', fontWeight: 'bold', color: '#1d4ed8' }}>
                          <input type="radio" name="eqRepairRequestType" checked readOnly style={{ margin: 0 }} />
                          {formData.requestType}
                        </label>
                      )}
                    </div>
                  </td>
                  <td data-label="수리담당" style={tdStyle}>
                    <input
                      type="text"
                      style={inputStyle}
                      value={formData.pic}
                      onChange={e => setFormData({ ...formData, pic: e.target.value })}
                    />
                  </td>
                  <td data-label="완료일" style={tdStyle}>
                    <input
                      type="date"
                      max="9999-12-31"
                      style={inputStyle}
                      value={formData.completionDate}
                      onChange={e => setFormData({ ...formData, completionDate: e.target.value })}
                    />
                  </td>
                  <td data-label="비고" style={{ ...tdStyle, borderRight: 'none' }}>
                    <input
                      type="text"
                      style={inputStyle}
                      value={formData.remarks}
                      onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                    />
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Middle Sections (Exactly 50/50 split) */}
            <div className="eq-repair-split-row" style={{ display: 'flex', borderTop: '1px solid #94a3b8' }}>
              <div className="eq-repair-split-col" style={{ flex: 1, padding: '8px', borderRight: '1px solid #94a3b8', minHeight: '100px' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '4px', fontSize: '13px' }}>(의뢰 내용)</div>
                <textarea style={{ width: '100%', height: '70px', border: 'none', outline: 'none', resize: 'none', fontSize: '13px' }} placeholder="누유, 작동이상 등 상세 의뢰 내용 입력..." value={formData.requestContent} onChange={e => setFormData({...formData, requestContent: e.target.value})}></textarea>
              </div>
              <div className="eq-repair-split-col" style={{ flex: 1, padding: '8px', minHeight: '100px' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '4px', fontSize: '13px' }}>(조치 내용)</div>
                <textarea style={{ width: '100%', height: '70px', border: 'none', outline: 'none', resize: 'none', fontSize: '13px' }} placeholder="조치 내용 입력..." value={formData.actionContent} onChange={e => setFormData({...formData, actionContent: e.target.value})}></textarea>
              </div>
            </div>

            <div className="eq-repair-split-row" style={{ display: 'flex', borderTop: '1px solid #94a3b8' }}>
              <div className="eq-repair-split-col" style={{ flex: 1, padding: '8px', borderRight: '1px solid #94a3b8', minHeight: '300px' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '4px', fontSize: '13px' }}>수리전 사진</div>
                <label className="eq-repair-photo-slot" style={{ display: 'block', width: '100%', height: '280px', background: '#f8fafc', border: '1px dashed #cbd5e1', cursor: readOnly ? 'default' : 'pointer', position: 'relative', overflow: 'hidden' }}>
                  {formData.beforeImage ? (
                    <img src={formData.beforeImage} alt="수리전 사진" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  ) : (
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <span style={{ color: '#94a3b8', fontSize: '13px' }}>{readOnly ? '등록된 사진 없음' : '클릭하여 수리전 사진 업로드'}</span>
                    </div>
                  )}
                  {!readOnly && <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleImageUpload(e, 'beforeImage')} />}
                </label>
              </div>
              <div className="eq-repair-split-col" style={{ flex: 1, padding: '8px', minHeight: '300px' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '4px', fontSize: '13px' }}>수리후 사진</div>
                <label className="eq-repair-photo-slot" style={{ display: 'block', width: '100%', height: '280px', background: '#f8fafc', border: '1px dashed #cbd5e1', cursor: readOnly ? 'default' : 'pointer', position: 'relative', overflow: 'hidden' }}>
                  {formData.afterImage ? (
                    <img src={formData.afterImage} alt="수리후 사진" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  ) : (
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <span style={{ color: '#94a3b8', fontSize: '13px' }}>{readOnly ? '등록된 사진 없음' : '클릭하여 수리후 사진 업로드'}</span>
                    </div>
                  )}
                  {!readOnly && <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleImageUpload(e, 'afterImage')} />}
                </label>
              </div>
            </div>
            {/* Footer Section */}
            <div className="eq-repair-verify-row" style={{ display: 'flex', borderTop: '1px solid #94a3b8', background: '#fce7f3' }}>
              <div style={{ flex: 1, padding: '16px 8px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                <span>■ 검증 결과 :</span>
                <input type="text" style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', borderBottom: '1px solid #fbcfe8' }} value={formData.verificationResult} onChange={e => setFormData({...formData, verificationResult: e.target.value})} />
              </div>
              <div style={{ width: '120px', borderLeft: '1px solid #94a3b8', padding: '8px', fontWeight: 'bold', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}>
                협력업체<br/>품질 담당
              </div>
              <div style={{ width: '150px', borderLeft: '1px solid #94a3b8', padding: '8px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <input type="text" style={{ width: '100%', border: 'none', background: 'transparent', textAlign: 'center', outline: 'none', fontWeight: 'bold' }} placeholder="담당자명" value={formData.qualityPic} onChange={e => setFormData({...formData, qualityPic: e.target.value})} />
              </div>
            </div>
          </div>
          </fieldset>

        </div>

        {/* Modal Footer */}
        <div className="modal-footer eq-repair-footer" style={{ padding: '16px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={onClose} style={{ padding: '8px 24px', background: '#e2e8f0', color: '#1e293b', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>닫기</button>
          {!readOnly && (
            <>
              <button className="btn" onClick={() => { onSave({ ...formData, repairStatus: '요청' }); }} style={{ padding: '8px 24px', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>수리요청</button>
              <button className="btn btn-primary" onClick={() => { onSave({ ...formData, repairStatus: '완료' }); }} style={{ padding: '8px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>수리완료</button>
            </>
          )}
        </div>
        
      </div>
    </div>
  );
}
