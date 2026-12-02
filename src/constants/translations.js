/**
 * 50인 제조업체 공정별 작업일보 관리 시스템 - i18n Translation Manager
 * Supports: Korean (ko), English (en), Thai (th), Vietnamese (vi)
 */
import { PHRASE_TUPLES, DYNAMIC_PATTERNS } from './i18nPhraseDictionary.js';

export const TRANSLATIONS = {
  ko: {
    dim_spec_cutt: "(Spec Cutt,g )",
    dim_step_cutt: "(Step cutt,g)",
    dim_first_mid_last: "(초/중/종)",
    defect_scortch: "스코치(Scortch)",
    defect_scratch: "외면흠 (Scratch)",
    defect_flock: "후로킹 (Flock,g)",
    defect_contam: "오염 (Contamination)",
    defect_cutting: "컷팅 (Cutting)",
    defect_length: "길이 (Length)",
    dim_check_title: "치수확인",
    picker_base_date: "작업일자 기준",
    picker_base_day: "기준일",
    picker_lot_title: "LOT 번호 선택 (년월일시분)",
    picker_time_title: "시간 선택",
    picker_number_title: "치수 입력",
    // Header & Sidebar
    company_name: "(주)조영산업",
    system_title: "(주)조영산업 생산 시스템",
    system_subtitle: "자동차 부품 생산 및 불량 통합 관리",
    dept_name: "생산관리본부 | v0.7b",
    unauthenticated: "👤 미인증",
    role_switch: "🔄 접속 모드 변경",
    nav_dashboard: "종합 대시보드",
    nav_form: "작업일보 신규작성",
    nav_drafts: "작성중인 작업일보",
    nav_reports: "작업일보 조회 및 승인",
    nav_analytics: "실적 · 불량 분석",
    nav_tpm: "TPM 일지",
    nav_equipment: "설비 관리",
    nav_mold: "금형 관리",
    nav_master: "작업자 관리",
    quick_report: "일보 작성",
    lang_ko: "한국어",
    lang_en: "영어",
    lang_th: "태국어",
    lang_tl: "타갈로그어",
    lang_vi: "베트남어",

    // Titles & Subtitles
    title_dashboard: "종합 대시보드",
    subtitle_dashboard: "(주)조영산업 실시간 공정별 가동 현황 및 핵심 생산 KPI",
    title_form: "작업일보 신규작성",
    subtitle_form: "1차 차종 & 2차 공정 실적, 소재 LOT(FRT/RR), 비가동 시간 등록",
    title_drafts: "작성중인 작업일보",
    subtitle_drafts: "임시저장 및 작성 중인 작업일보 목록 조회, 이어서 작성 및 바로 제출",
    title_reports: "작업일보 조회 및 승인",
    subtitle_reports: "공정별 작업일보 모니터링, 필터링, 관리자 승인/반려",
    title_analytics: "실적 · 불량 분석",
    subtitle_analytics: "목표 달성률, 불량 파레토 분석, 반장 일보 월간 누적 합산표",
    title_master: "작업자 관리",
    subtitle_master: "현장 임직원 작업자 명부, 공정 마스터, 품목 정보 관리",

    // Login Modal
    modal_title: "(주)조영산업 생산 시스템 접속",
    modal_subtitle: "접속하실 작업 모드를 선택해 주세요.",
    mode_worker: "작업자 입력 모드",
    mode_worker_desc: "현장 작업자 본인 인증",
    mode_admin: "관리자 / 생산총괄",
    mode_admin_desc: "통계, 승인 및 관리자",
    label_worker_name: "작업자 성함",
    placeholder_worker_name: "성함 입력 (예: 장수미, 김민준)",
    label_password: "비밀번호",
    placeholder_password: "비밀번호 입력",
    btn_login: "🔑 시스템 접속하기",
    badge_worker: "👷 작업자",
    badge_admin: "👨‍💼 관리자",

    // Dashboard Cards & Widgets
    kpi_total_prod: "총 생산량",
    kpi_target_rate: "목표 달성률",
    kpi_defect_rate: "평균 불량률",
    kpi_operating_rate: "설비 가동률",
    section_line_status: "⚡ 실시간 공정 라인 가동 현황",
    section_defect_chart: "📊 공정별 불량 발생 파레토",
    section_recent_reports: "📋 최근 제출된 작업일보",
    status_operating: "가동중",
    status_maintenance: "비가동/점검",
    unit_pcs: "개",
    unit_min: "분",
    unit_percent: "%",

    // Work Report Form
    form_basic_info: "1. 기본 정보 입력",
    form_work_date: "작성 일자",
    form_shift: "근무 조",
    shift_day: "주간 (Day)",
    shift_night: "야간 (Night)",
    form_line: "생산 라인",
    form_process: "담당 공정",
    form_vehicle: "1차 차종 (Vehicle)",
    form_lot: "소재 LOT 번호",
    form_lot_frt: "FRT 소재 LOT",
    form_lot_rr: "RR 소재 LOT",

    form_prod_info: "2. 생산 및 불량 실적",
    form_target_qty: "목표 수량",
    form_good_qty: "양품 수량",
    form_defect_qty: "불량 수량",
    form_defect_reasons: "불량 상세 사유",
    form_downtime_info: "3. 비가동 시간 및 사유",
    form_downtime_time: "비가동 시간 (분)",
    form_downtime_reason: "비가동 사유",
    form_remarks: "특이사항 / 작업 메모",

    btn_save_draft: "💾 임시 저장",
    btn_submit_report: "🚀 작업일보 제출",
    btn_leader_approve: "🎖️ 반장 승인 및 제출",
    btn_cancel: "취소",
    btn_edit: "수정",
    btn_delete: "삭제",

    // Drafts
    draft_empty: "작성 중인 작업일보가 없습니다.",
    draft_continue: "이어서 작성",

    // Reports Table
    report_filter_all: "전체 공정",
    report_filter_status: "전체 상태",
    status_pending: "승인 대기",
    status_approved: "승인 완료",
    status_rejected: "반려됨",
    th_date: "일자",
    th_shift: "근무조",
    th_worker: "작업자",
    th_process: "공정/라인",
    th_vehicle: "차종",
    th_good: "양품",
    th_defect: "불량",
    th_status: "상태",
    th_action: "관리",
    btn_approve: "승인",
    btn_reject: "반려",

    // Toast & Alerts
    toast_auth_success: "인증 완료되었습니다.",
    toast_auth_failed: "비밀번호가 올바르지 않습니다.",
    toast_saved_draft: "작업일보가 임시 저장되었습니다.",
    toast_submitted: "작업일보가 제출되었습니다.",
    toast_approved: "작업일보가 승인되었습니다.",
    toast_rejected: "작업일보가 반려되었습니다.",
    toast_deleted: "삭제되었습니다.",

    // Work Report Detailed Form Translations
    form_select_label: "📋 입력 양식 선택:",
    form_standard_title: "📱 공정 모바일 원터치 양식",
    form_leader_title: "📋 작업일보(반장)",

    step1_date_time: "📅 작업 일자 & 작업 시간 (시작시간 ~ 종료시간)",
    start_time: "시작시간",
    end_time: "종료시간",
    step2_vehicle: "🚘 차종 선택 (원터치 버튼 방식)",
    step2_maker: "[1단계] 완성차 제조사 선택",
    step2_subcar: "[2단계] 세부 차종 선택",
    step3_process: "🏭 생산공정 선택",
    step4_worker_item: "👷 작업자 성함 & 품목 선택",
    label_worker_name_req: "작업자 성함 *",
    label_item_select: "차종 품목 선택",
    step4_1_lot: "🧪 소재 LOT 번호 입력",
    lot_help: "숫자를 입력하면 (예: 26072513) 자동으로 '26년 07월 25일 13시' 형태로 변환됩니다.",
    frt_material: "🔹 DT A Roll 소재",
    rr_material: "🔹 DT B Roll 소재",
    lot_first: "초물 LOT",
    lot_mid: "중물 LOT",
    lot_last: "종물 LOT",
    placeholder_datetime: "년월일시분 입력",
    step5_qty: "📦 🔢 6. 생산실적 (터치 버튼 수량 조절)",
    target_qty_label: "목표 수량 (EA)",
    actual_qty_label: "생산 완료 수량 (EA)",
    defect_qty_label: "총 불량 수량 (EA)",
    step6_downtime: "⚠️ 📝 비가동 시간 & 원터치 특이사항 작성",
    downtime_min_label: "비가동 (분)",
    downtime_cause_label: "비가동 주요 원인",
    downtime_none: "사유 없음 (정상가동)",
    notes_placeholder: "작업 특이사항 입력",
    btn_draft_save: "📁 작업일보 중간 저장",
    btn_final_submit: "✅ 작업일보 등록 완료",

    leader_form_title: "작 업 일 보 (반장)",
    leader_writer: "작성",
    leader_approver: "승인",
    leader_manager: "생산부장",
    leader_year: "년",
    leader_month: "월",
    leader_day: "일",
    leader_start_time: "시작시간 :",
    leader_end_time: "~ 종료시간 :",
    leader_section1: "1. 생산현황",
    leader_seq: "순번",
    leader_item: "아이템",
    leader_packed_qty: "포장완료 수량",
    leader_rework: "수정이동",
    leader_scrap: "스크랩 (불량 구분)",
    leader_center: "센터:",
    leader_side: "사이드:",
    leader_section2: "2. 근태현황",
    leader_total: "총원",
    leader_present: "출근",
    leader_absent: "결근",
    leader_att_reason: "📋 근태 사유:",
    leader_annual_leave: "연차 :",
    leader_sick_leave: "병가 :",
    leader_half_leave: "반차 :",
    leader_persons: "명",

    // Extended Table Headers & Terms
    th_category: "구분",
    th_position: "위치",
    th_spec: "스펙(mm)",
    th_act: "실측",
    th_initial: "초물",
    th_middle: "중물",
    th_final: "종물",
    th_initial_short: "초",
    th_middle_short: "중",
    th_final_short: "종",
    th_initial_paren: "(초)",
    th_middle_paren: "(중)",
    th_final_paren: "(종)",
    th_work_qty: "작업수량",
    th_good_qty: "정품수량",
    th_defect_qty: "불량수량",
    th_defect_total: "불량합계",
    sec_dim_check: "치수확인",
    sec_prod_results: "생산실적",
    sec_badness: "공정간불량",
    dim_length: "정치절단길이",
    dim_step: "단컷팅",
    dim_front: "전방",
    dim_rear: "후방",
    dim_full_len: "전장 길이 측정",
    dim_site: "검사부위",
    dim_unit_mm: "단위 : mm",
    plan_prod_qty: "생산량(Q,TY)",
    plan_qty: "계획",
    act_qty: "실적",
    def_split: "떨어짐",
    def_push: "밀림",
    def_lack: "양부족",
    def_over: "넘침",
    def_bubble: "기포",
    def_scrap: "찌꺼기",
    def_insert: "삽입불량",
    def_oth: "기타",
    sec_defect_type: "불량유형별",
    sec_ext: "외관부",
    sec_joint: "조인트부",
    sec_post: "후가공부",
    sec_lh_defect: "LH 불량수",
    sec_rh_defect: "RH 불량수",
    filter_start_date: "시작일",
    filter_end_date: "종료일",
    label_search: "통합 검색",
    btn_reset: "초기화",
    btn_bulk_approve: "선택 항목 일괄 승인",
    btn_bulk_delete: "선택 항목 일괄 삭제",
    filter_all_cars: "전체 차종",
    filter_draft_only: "임시저장만",
    filter_pending_only: "승인 대기만",
    filter_approved_only: "승인 완료만",
    filter_rejected_only: "반려 건만",

    // Language Selector Label
    select_language: "🌐 언어 선택",
    proc_clip: "클립머신",
    proc_prep: "소재준비",
    proc_prep_a: "소재준비(A)",
    proc_prep_c: "소재준비(C)",
    proc_prep_d: "소재준비(D)",
    proc_join: "조인트",
    proc_post: "후가공",
    proc_insp: "검사포장",
    insp_trim_over: "과 사 상",
    insp_trim_under: "미 사 상",
    insp_bond_contam: "본 드 오 염",
    insp_ext_contam: "외 면 오 염",
    insp_clip_miss: "클립누락/반클",
    insp_clip_hole: "클립홀누락",
    insp_drain_hole: "드레인홀불량",
    insp_wrong_clip: "클립이종",
    insp_cut_miss: "절 단 누 락",
    insp_bond_miss: "본드누락/접착불량",
    insp_len_excess: "길 이 초 과",
    insp_clip_pitch: "클립간격불량",
    insp_oth: "기 타",
    insp_post_spaced: "후 가 공",
    insp_bad_spaced: "불 량",
    insp_worker: "작업자",
    insp_worker_sel: "작업자 선택",
    insp_auto_calc: "자동계산",
    insp_defect_qty_spaced: "불 량 수",

    qty_plan: "계획",
    qty_act: "실적",
    def_poor_joint: "조인트",
    def_bad: "불량",
    def_poor_joint_eng: "(Poor joint)",
    def_dropped: "떨어짐",
    def_dropped_eng: "(Dropped)",
    def_lack_qty: "양부족",
    def_lack_qty_eng: "(lack of quantity)",
    def_step: "단차",
    def_step_eng: "(a step difference)",
    def_bubble_kor: "기포",
    def_bubble_eng: "(Air bubbles)",
    def_chewing_kor: "씹힘",
    def_chewing_eng2: "(Chewing)",
    def_worthless_kor: "찌꺼기",
    def_worthless_eng: "(worthless)",
    def_etc_kor: "기타(etc)",
    def_sum: "불량 합계(Sum Defects)",
    def_post: "후가공",
    def_bad_post1: "(Bad post-",
    def_bad_post2: "processing)",
    def_trimming: "사상불량",
    def_trimming_eng: "(trimming N.G)",
    def_pollution: "오염",
    def_pollution_eng: "(Pollution)",
    qty_prod1: "생산량",
    qty_prod2: "(the amount of",
    qty_prod3: "production)",

    car_genesis: "제네시스(Genesis)",
    car_hyundai: "현대(HMC)",
    car_kia: "기아(KMC)",
    car_stellantis: "스텔란티스(Stellantis)",
    car_gm: "지엠(GM)",
    car_renault: "르노(Renault)",
    car_common: "공통(Common)",
    car_common_short: "공통",
    step_part_sel: "[단계별 부품 선택]",
    step_part_sel_sub: "세부 부품 선택",
    proc_leader: "반장 작업일보",
    proc_forklift: "지게차작업",
    proc_support: "출하지원",
    proc_fmb: "FMB보관실",
    form_variant_id: "양식 고유번호:",
    joint_lot_hint: "조인트 고무 소재의 LOT 번호를 입력하세요.",
    lot_format_hint: "년월일시분 (예 : 2507251330)",
    part_angle_type: "부위 (직각/둔각/직선/엔드)",
    vulc_temp_topbot: "가류 온도 [ 상/하, ℃ ]",
    vulc_top: "상",
    vulc_bot: "하",
    lh_r_right: "LH R[직각]",
    lh_s_obtuse: "LH S[둔각]",
    lh_t_straight: "LH T[직선]",
    rh_r_right: "RH R[직각]",
    rh_s_obtuse: "RH S[둔각]",
    rh_t_straight: "RH T[직선]",
    status_draft: "임시저장",
    select_process_guide: "상단에서 생산공정을 선택해 주세요",
    dim_meas_mm: "측정(mm)",
    form_variant_badge: "입력창 양식 고유번호",
    sec_downtime: "설비 가류온도 & 가류시간 입력",
    step2_part: "[3단계] 세부 부품 선택"
  },

  en: {
    dim_spec_cutt: "(Spec Cutt,g )",
    dim_step_cutt: "(Step cutt,g)",
    dim_first_mid_last: "(F/M/L)",
    defect_scortch: "Scortch",
    defect_scratch: "Scratch",
    defect_flock: "Flock",
    defect_contam: "Contamination",
    defect_cutting: "Cutting",
    defect_length: "Length",
    dim_check_title: "Dimension Check",
    picker_base_date: "Base Work Date",
    picker_base_day: "Base Day",
    picker_lot_title: "Select LOT Number (YYMMDDHHMM)",
    picker_time_title: "Select Time",
    picker_number_title: "Enter Dimension",
    // Header & Sidebar
    company_name: "Joyoung Ind.",
    system_title: "Joyoung Industry MES",
    system_subtitle: "Integrated Production & Quality Control System",
    dept_name: "Production Div. | v0.7b",
    unauthenticated: "👤 Guest",
    role_switch: "🔄 Switch Mode",
    nav_dashboard: "Overview Dashboard",
    nav_form: "New Work Report",
    nav_drafts: "Draft Reports",
    nav_reports: "Report List & Approval",
    nav_analytics: "Output & Defect Analytics",
    nav_tpm: "TPM Logs",
    nav_equipment: "Equipment Mgt",
    nav_mold: "Mold Mgt",
    nav_master: "Worker Management",
    quick_report: "New Report",

    // Titles & Subtitles
    title_dashboard: "Overview Dashboard",
    subtitle_dashboard: "Real-time process status & key production KPIs",
    title_form: "New Work Report",
    subtitle_form: "Log production output, defect details, material LOT & downtime",
    title_drafts: "Draft Work Reports",
    subtitle_drafts: "View draft reports, edit and submit directly",
    title_reports: "Work Reports & Approval",
    subtitle_reports: "Monitor work reports, filter records and manage approvals",
    title_analytics: "Output & Defect Analytics",
    subtitle_analytics: "Target achievement rates, Pareto defect analysis & monthly log",
    title_master: "Worker & Process Master",
    subtitle_master: "Manage staff directory, process configurations and item codes",

    // Login Modal
    modal_title: "Joyoung Industry MES Login",
    modal_subtitle: "Please select your access mode to continue.",
    mode_worker: "Worker Input Mode",
    mode_worker_desc: "On-site worker authentication",
    mode_admin: "Admin / Manager Mode",
    mode_admin_desc: "Analytics, approval & settings",
    label_worker_name: "Worker Name",
    placeholder_worker_name: "Enter name (e.g. Jang Su-mi)",
    label_password: "Password",
    placeholder_password: "Enter password",
    btn_login: "🔑 Log In to System",
    badge_worker: "👷 Worker",
    badge_admin: "👨‍💼 Admin",

    // Dashboard Cards & Widgets
    kpi_total_prod: "Total Output",
    kpi_target_rate: "Target Rate",
    kpi_defect_rate: "Defect Rate",
    kpi_operating_rate: "OEE / Uptime",
    section_line_status: "⚡ Real-time Process Line Uptime",
    section_defect_chart: "📊 Defect Occurrences Pareto",
    section_recent_reports: "📋 Recent Submitted Work Reports",
    status_operating: "Running",
    status_maintenance: "Stopped / Maintenance",
    unit_pcs: "pcs",
    unit_min: "min",
    unit_percent: "%",

    // Work Report Form
    form_basic_info: "1. Basic Information",
    form_work_date: "Work Date",
    form_shift: "Shift",
    shift_day: "Day Shift",
    shift_night: "Night Shift",
    form_line: "Production Line",
    form_process: "Process",
    form_vehicle: "Vehicle Model",
    form_lot: "Material LOT No.",
    form_lot_frt: "FRT Material LOT",
    form_lot_rr: "RR Material LOT",

    form_prod_info: "2. Production & Defect Qty",
    form_target_qty: "Target Qty",
    form_good_qty: "Good Qty",
    form_defect_qty: "Defect Qty",
    form_defect_reasons: "Defect Reasons",
    form_downtime_info: "3. Downtime Record",
    form_downtime_time: "Downtime (min)",
    form_downtime_reason: "Downtime Cause",
    form_remarks: "Remarks / Notes",

    btn_save_draft: "💾 Save Draft",
    btn_submit_report: "🚀 Submit Report",
    btn_leader_approve: "🎖️ Leader Confirm & Submit",
    btn_cancel: "Cancel",
    btn_edit: "Edit",
    btn_delete: "Delete",

    // Drafts
    draft_empty: "No draft reports available.",
    draft_continue: "Resume",

    // Reports Table
    report_filter_all: "All Processes",
    report_filter_status: "All Statuses",
    status_pending: "Pending",
    status_approved: "Approved",
    status_rejected: "Rejected",
    th_date: "Date",
    th_shift: "Shift",
    th_worker: "Worker",
    th_process: "Process/Line",
    th_vehicle: "Model",
    th_good: "Good",
    th_defect: "Defect",
    th_status: "Status",
    th_action: "Action",
    btn_approve: "Approve",
    btn_reject: "Reject",

    // Toast & Alerts
    toast_auth_success: "Authentication successful.",
    toast_auth_failed: "Incorrect password.",
    toast_saved_draft: "Report saved as draft.",
    toast_submitted: "Report submitted successfully.",
    toast_approved: "Report approved.",
    toast_rejected: "Report rejected.",
    toast_deleted: "Item deleted.",

    // Work Report Detailed Form Translations
    form_select_label: "📋 Select Form Type:",
    form_standard_title: "📱 Mobile Process Form",
    form_leader_title: "📋 Leader Work Report",

    step1_date_time: "📅 Work Date & Working Hours (Start ~ End)",
    start_time: "Start Time",
    end_time: "End Time",
    step2_vehicle: "🚘 Select Vehicle Model (Touch Button)",
    step2_maker: "[Step 1] Select Manufacturer",
    step2_subcar: "[Step 2] Select Sub-Model",
    step3_process: "🏭 Select Production Process",
    step4_worker_item: "👷 Worker Name & Item Selection",
    label_worker_name_req: "Worker Name *",
    label_item_select: "Select Model Item",
    step4_1_lot: "🧪 Material LOT Number Input (FRT & RR Materials)",
    lot_help: "Enter numbers (e.g. 2607251330) to convert to '26-07-25 13:30'.",
    frt_material: "🔹 FRT Material",
    rr_material: "🔹 RR Material",
    lot_first: "Initial LOT",
    lot_mid: "Middle LOT",
    lot_last: "Final LOT",
    placeholder_datetime: "Enter YYMMDDHHMM",
    step5_qty: "🔢 Quantity Performance (Touch Stepper)",
    target_qty_label: "Target Qty (pcs)",
    actual_qty_label: "Actual Output (pcs)",
    defect_qty_label: "Total Defect Qty (pcs)",
    step6_downtime: "📝 Downtime Hours & Remarks",
    downtime_min_label: "Downtime (min)",
    downtime_cause_label: "Main Downtime Cause",
    downtime_none: "Normal Operation (No Downtime)",
    notes_placeholder: "Enter work remarks or notes",
    btn_draft_save: "📁 Save Draft Report",
    btn_final_submit: "✅ Submit Final Report",

    leader_form_title: "WORK REPORT (LEADER)",
    leader_writer: "Prepared by",
    leader_approver: "Approved by",
    leader_manager: "Production Mgr",
    leader_year: "Y",
    leader_month: "M",
    leader_day: "D",
    leader_start_time: "Start Time:",
    leader_end_time: "~ End Time:",
    leader_section1: "1. Production Status",
    leader_seq: "No.",
    leader_item: "Item",
    leader_packed_qty: "Packed Qty",
    leader_rework: "Rework/Transfer",
    leader_scrap: "Scrap (Defect Category)",
    leader_center: "Center:",
    leader_side: "Side:",
    leader_section2: "2. Attendance Status",
    leader_total: "Total Staff",
    leader_present: "Present",
    leader_absent: "Absent",
    leader_att_reason: "📋 Attendance Details:",
    leader_annual_leave: "Annual Leave:",
    leader_sick_leave: "Sick Leave:",
    leader_half_leave: "Half Leave:",
    leader_persons: "persons",

    // Extended Table Headers & Terms
    th_category: "Category",
    th_position: "Position",
    th_spec: "Spec",
    th_act: "Actual",
    th_initial: "Initial",
    th_middle: "Middle",
    th_final: "Final",
    th_initial_short: "Init",
    th_middle_short: "Mid",
    th_final_short: "Final",
    th_initial_paren: "(Init)",
    th_middle_paren: "(Mid)",
    th_final_paren: "(Final)",
    th_work_qty: "Work Qty",
    th_good_qty: "Good Qty",
    th_defect_qty: "Defect Qty",
    th_defect_total: "Total Defects",
    sec_dim_check: "Dimension Check",
    sec_prod_results: "Production Results",
    sec_badness: "Process Defects",
    dim_length: "Cut Length",
    dim_step: "Step Cutting",
    dim_front: "Front",
    dim_rear: "Rear",
    dim_full_len: "Total Length Measurement",
    dim_site: "Inspection Site",
    dim_unit_mm: "Unit: mm",
    plan_prod_qty: "Output Qty",
    plan_qty: "Plan",
    act_qty: "Actual",
    def_split: "Split / Detached",
    def_push: "Pushed / Shifted",
    def_lack: "Lack of Qty",
    def_over: "Overflow",
    def_bubble: "Air Bubbles",
    def_scrap: "Scrap / Residue",
    def_insert: "Bad Insert",
    def_oth: "Others",
    sec_defect_type: "Defect Types",
    sec_ext: "Exterior",
    sec_joint: "Joint",
    sec_post: "Post-Process",
    sec_lh_defect: "LH Defects",
    sec_rh_defect: "RH Defects",
    filter_start_date: "Start Date",
    filter_end_date: "End Date",
    label_search: "Search",
    btn_reset: "Reset",
    btn_bulk_approve: "Bulk Approve",
    btn_bulk_delete: "Bulk Delete",
    filter_all_cars: "All Models",
    filter_draft_only: "Draft Only",
    filter_pending_only: "Pending Only",
    filter_approved_only: "Approved Only",
    filter_rejected_only: "Rejected Only",

    // Language Selector Label
    select_language: "🌐 Select Language",
    proc_clip: "Clip Machine",
    proc_prep: "Material Prep",
    proc_prep_a: "Material Prep (A)",
    proc_prep_c: "Material Prep (C)",
    proc_prep_d: "Material Prep (D)",
    proc_join: "Joint",
    proc_post: "Post-Processing",
    proc_insp: "Inspection/Packing",
    lang_ko: "Korean",
    lang_en: "English",
    lang_th: "Thai",
    lang_tl: "Tagalog",
    lang_vi: "Vietnamese",
    insp_trim_over: "Over-Trim",
    insp_trim_under: "Under-Trim",
    insp_bond_contam: "Bond Contam.",
    insp_ext_contam: "Surface Contam.",
    insp_clip_miss: "Missing/Half Clip",
    insp_clip_hole: "Missing Clip Hole",
    insp_drain_hole: "Drain Hole NG",
    insp_wrong_clip: "Wrong Clip Type",
    insp_cut_miss: "Missed Cut",
    insp_bond_miss: "Missing Bond",
    insp_len_excess: "Over Length",
    insp_clip_pitch: "Clip Pitch NG",
    insp_oth: "Others",
    insp_post_spaced: "Post-Proc",
    insp_bad_spaced: "Defect",
    insp_worker: "Worker",
    insp_worker_sel: "Select Worker",
    insp_auto_calc: "Auto Calc",
    insp_defect_qty_spaced: "Defect Qty",
    qty_plan: "Plan",
    qty_act: "Actual",
    def_poor_joint: "Joint",
    def_bad: "Defects",
    def_poor_joint_eng: "(Poor joint)",
    def_dropped: "Dropped",
    def_dropped_eng: "(Dropped)",
    def_lack_qty: "Short Shot",
    def_lack_qty_eng: "(lack of quantity)",
    def_step: "Step Diff.",
    def_step_eng: "(a step difference)",
    def_bubble_kor: "Air Bubbles",
    def_bubble_eng: "(Air bubbles)",
    def_chewing_kor: "Chewing",
    def_chewing_eng2: "(Chewing)",
    def_worthless_kor: "Residue",
    def_worthless_eng: "(worthless)",
    def_etc_kor: "Others (etc)",
    def_sum: "Total Defects",
    def_post: "Post-Proc",
    def_bad_post1: "(Bad post-",
    def_bad_post2: "processing)",
    def_trimming: "Trimming NG",
    def_trimming_eng: "(trimming N.G)",
    def_pollution: "Contamination",
    def_pollution_eng: "(Pollution)",
    qty_prod1: "Output",
    qty_prod2: "(the amount of",
    qty_prod3: "production)",
    car_genesis: "Genesis",
    car_hyundai: "Hyundai (HMC)",
    car_kia: "Kia (KMC)",
    car_stellantis: "Stellantis",
    car_gm: "GM",
    car_renault: "Renault",
    car_common: "Common",
    car_common_short: "Common",
    step_part_sel: "[Select Part by Step]",
    step_part_sel_sub: "Select Sub-Part",
    step2_part: "[Step 3] Select Sub-Part",
    proc_leader: "Leader Report",
    proc_forklift: "Forklift Work",
    proc_support: "Shipping Support",
    proc_fmb: "FMB Storage",
    form_variant_id: "Form Code:",
    joint_lot_hint: "Enter LOT number of joint rubber material.",
    lot_format_hint: "YYMMDDHHMM (e.g. 2507251330)",
    part_angle_type: "Part (Right/Obtuse/Straight/End)",
    vulc_temp_topbot: "Vulc. Temp [Upper/Lower, ℃]",
    vulc_top: "Upper",
    vulc_bot: "Lower",
    lh_r_right: "LH R [Right]",
    lh_s_obtuse: "LH S [Obtuse]",
    lh_t_straight: "LH T [Straight]",
    rh_r_right: "RH R [Right]",
    rh_s_obtuse: "RH S [Obtuse]",
    rh_t_straight: "RH T [Straight]",
    status_draft: "Draft",
    select_process_guide: "Please select a production process above",
    dim_meas_mm: "Meas. (mm)",
    form_variant_badge: "Form Code",
    sec_downtime: "Vulc. Temp & Time Input"
  },

    vi: {
    dim_spec_cutt: "(Spec Cutt,g )",
    dim_step_cutt: "(Step cutt,g)",
    dim_first_mid_last: "(Đ/G/C)",
    defect_scortch: "Vết cháy",
    defect_scratch: "Vết xước",
    defect_flock: "Vết xù",
    defect_contam: "Ô nhiễm",
    defect_cutting: "Cắt",
    defect_length: "Chiều dài",
    dim_check_title: "Kiểm tra kích thước",
    picker_base_date: "Ngày làm việc cơ sở",
    picker_base_day: "Ngày cơ sở",
    picker_lot_title: "Chọn số LOT (YYMMDDHHMM)",
    picker_time_title: "Chọn thời gian",
    picker_number_title: "Nhập kích thước",
    // Header & Sidebar
    company_name: "Công ty Joyoung",
    system_title: "Hệ thống sản xuất Joyoung",
    system_subtitle: "Quản lý sản xuất và lỗi tổng hợp",
    dept_name: "Bộ phận Quản lý SX | v0.7b",
    unauthenticated: "👤 Chưa xác thực",
    role_switch: "🔄 Đổi chế độ",
    nav_dashboard: "Bảng tổng hợp",
    nav_form: "Báo cáo công việc mới",
    nav_drafts: "Báo cáo đang viết",
    nav_reports: "Danh sách báo cáo & phê duyệt",
    nav_analytics: "Phân tích sản lượng & lỗi",
    nav_tpm: "Nhật ký TPM",
    nav_equipment: "Quản lý thiết bị",
    nav_mold: "Quản lý khuôn",
    nav_master: "Quản lý nhân viên",
    quick_report: "Báo cáo nhanh",
    lang_ko: "Tiếng Hàn",
    lang_en: "Tiếng Anh",
    lang_th: "Tiếng Thái",
    lang_tl: "Tiếng Tagalog",
    lang_vi: "Tiếng Việt",

    // Titles & Subtitles
    title_dashboard: "Bảng tổng hợp",
    subtitle_dashboard: "Trạng thái quy trình thời gian thực và KPI sản xuất",
    title_form: "Báo cáo công việc mới",
    subtitle_form: "Ghi nhận sản lượng, chi tiết lỗi, số lô vật liệu & thời gian ngừng máy",
    title_drafts: "Báo cáo công việc nháp",
    subtitle_drafts: "Xem danh sách bản nháp, chỉnh sửa và gửi trực tiếp",
    title_reports: "Báo cáo & Phê duyệt",
    subtitle_reports: "Giám sát báo cáo, lọc dữ liệu và quản lý phê duyệt",
    title_analytics: "Phân tích sản lượng & lỗi",
    subtitle_analytics: "Tỷ lệ đạt mục tiêu, phân tích Pareto & báo cáo hàng tháng",
    title_master: "Quản lý nhân viên & Quy trình",
    subtitle_master: "Quản lý danh bạ nhân viên, cấu hình quy trình và mã sản phẩm",

    // Login Modal
    modal_title: "Đăng nhập Hệ thống Joyoung",
    modal_subtitle: "Vui lòng chọn chế độ truy cập của bạn.",
    mode_worker: "Chế độ Công nhân",
    mode_worker_desc: "Xác thực công nhân tại hiện trường",
    mode_admin: "Chế độ Quản lý / Trưởng phòng",
    mode_admin_desc: "Phân tích, phê duyệt & cài đặt",
    label_worker_name: "Tên công nhân",
    placeholder_worker_name: "Nhập tên (VD: Jang Su-mi)",
    label_password: "Mật khẩu",
    placeholder_password: "Nhập mật khẩu",
    btn_login: "🔑 Đăng nhập hệ thống",
    badge_worker: "👷 Công nhân",
    badge_admin: "👨‍💼 Quản lý",

    // Dashboard Cards & Widgets
    kpi_total_prod: "Tổng sản lượng",
    kpi_target_rate: "Tỷ lệ đạt",
    kpi_defect_rate: "Tỷ lệ lỗi",
    kpi_operating_rate: "Tỷ lệ hoạt động",
    section_line_status: "⚡ Trạng thái hoạt động (Trực tiếp)",
    section_defect_chart: "📊 Biểu đồ Pareto lỗi",
    section_recent_reports: "📋 Báo cáo đã gửi gần đây",
    status_operating: "Đang chạy",
    status_maintenance: "Đang dừng/Bảo trì",
    unit_pcs: "cái",
    unit_min: "phút",
    unit_percent: "%",

    // Work Report Form
    form_basic_info: "1. Thông tin cơ bản",
    form_work_date: "Ngày làm việc",
    form_shift: "Ca làm việc",
    shift_day: "Ca ngày (Day)",
    shift_night: "Ca đêm (Night)",
    form_line: "Dây chuyền",
    form_process: "Công đoạn",
    form_vehicle: "Dòng xe (Loại 1)",
    form_lot: "Số Lô (LOT)",
    form_lot_frt: "Số Lô FRT",
    form_lot_rr: "Số Lô RR",

    form_prod_info: "2. Sản lượng & Số lượng lỗi",
    form_target_qty: "Số lượng mục tiêu",
    form_good_qty: "Số lượng đạt",
    form_defect_qty: "Số lượng lỗi",
    form_defect_reasons: "Chi tiết lỗi",
    form_downtime_info: "3. Thời gian ngừng máy",
    form_downtime_time: "Thời gian dừng (phút)",
    form_downtime_reason: "Lý do ngừng máy",
    form_remarks: "Ghi chú / Đặc tả",

    btn_save_draft: "💾 Lưu nháp",
    btn_submit_report: "🚀 Gửi báo cáo",
    btn_leader_approve: "🎖️ Tổ trưởng phê duyệt & Gửi",
    btn_cancel: "Hủy",
    btn_edit: "Sửa",
    btn_delete: "Xóa",

    // Drafts
    draft_empty: "Không có báo cáo nháp nào.",
    draft_continue: "Tiếp tục viết",

    // Reports Table
    report_filter_all: "Tất cả công đoạn",
    report_filter_status: "Tất cả trạng thái",
    status_pending: "Chờ duyệt",
    status_approved: "Đã duyệt",
    status_rejected: "Đã từ chối",
    th_date: "Ngày",
    th_shift: "Ca",
    th_worker: "Công nhân",
    th_process: "Công đoạn",
    th_vehicle: "Dòng xe",
    th_good: "Đạt",
    th_defect: "Lỗi",
    th_status: "Trạng thái",
    th_action: "Quản lý",
    btn_approve: "Phê duyệt",
    btn_reject: "Từ chối",

    // Toast & Alerts
    toast_auth_success: "Xác thực thành công.",
    toast_auth_failed: "Mật khẩu không đúng.",
    toast_saved_draft: "Báo cáo đã được lưu nháp.",
    toast_submitted: "Báo cáo đã được gửi.",
    toast_approved: "Báo cáo đã được phê duyệt.",
    toast_rejected: "Báo cáo đã bị từ chối.",
    toast_deleted: "Đã xóa.",

    // Work Report Detailed Form Translations
    form_select_label: "📋 Chọn loại báo cáo:",
    form_standard_title: "📱 Báo cáo di động một chạm",
    form_leader_title: "📋 Báo cáo Tổ trưởng",

    step1_date_time: "📅 Ngày & Giờ (Bắt đầu ~ Kết thúc)",
    start_time: "Giờ bắt đầu",
    end_time: "Giờ kết thúc",
    step2_vehicle: "🚘 Chọn dòng xe",
    step2_maker: "[Bước 1] Chọn hãng sản xuất",
    step2_subcar: "[Bước 2] Chọn mẫu xe",
    step3_process: "🏭 Chọn công đoạn sản xuất",
    step4_worker_item: "👷 Tên công nhân & Sản phẩm",
    label_worker_name_req: "Tên công nhân *",
    label_item_select: "Chọn sản phẩm",
    step4_1_lot: "🧪 Nhập mã LOT vật liệu",
    lot_help: "Nhập số (VD: 2607251330) sẽ tự động chuyển thành '26-07-25 13:30'.",
    frt_material: "🔹 Vật liệu DT A Roll",
    rr_material: "🔹 Vật liệu DT B Roll",
    lot_first: "Lô Đầu",
    lot_mid: "Lô Giữa",
    lot_last: "Lô Cuối",
    placeholder_datetime: "Nhập NămThángNgàyGiờPhút",
    step5_qty: "📦 🔢 Kết quả sản xuất",
    target_qty_label: "Mục tiêu (Cái)",
    actual_qty_label: "Sản lượng (Cái)",
    defect_qty_label: "Tổng lỗi (Cái)",
    step6_downtime: "⚠️ 📝 Thời gian ngừng máy & Ghi chú",
    downtime_min_label: "Dừng máy (phút)",
    downtime_cause_label: "Nguyên nhân dừng máy chính",
    downtime_none: "Bình thường (Không dừng)",
    notes_placeholder: "Nhập ghi chú công việc",
    btn_draft_save: "📁 Lưu nháp báo cáo",
    btn_final_submit: "✅ Hoàn tất gửi",

    leader_form_title: "BÁO CÁO CÔNG VIỆC (TỔ TRƯỞNG)",
    leader_writer: "Người lập",
    leader_approver: "Người duyệt",
    leader_manager: "Trưởng phòng SX",
    leader_year: "Năm",
    leader_month: "Tháng",
    leader_day: "Ngày",
    leader_start_time: "Bắt đầu:",
    leader_end_time: "~ Kết thúc:",
    leader_section1: "1. Tình trạng sản xuất",
    leader_seq: "STT",
    leader_item: "Sản phẩm",
    leader_packed_qty: "Đóng gói",
    leader_rework: "Chuyển làm lại",
    leader_scrap: "Phế liệu",
    leader_center: "Giữa:",
    leader_side: "Cạnh:",
    leader_section2: "2. Tình trạng điểm danh",
    leader_total: "Tổng số",
    leader_present: "Có mặt",
    leader_absent: "Vắng mặt",
    leader_att_reason: "📋 Lý do vắng:",
    leader_annual_leave: "Nghỉ phép:",
    leader_sick_leave: "Nghỉ ốm:",
    leader_half_leave: "Nghỉ nửa ngày:",
    leader_persons: "người",

    // Extended Table Headers & Terms
    th_category: "Phân loại",
    th_position: "Vị trí",
    th_spec: "Tiêu chuẩn",
    th_act: "Đo thực",
    th_initial: "Đầu",
    th_middle: "Giữa",
    th_final: "Cuối",
    th_initial_short: "Đầu",
    th_middle_short: "Giữa",
    th_final_short: "Cuối",
    th_initial_paren: "(Đầu)",
    th_middle_paren: "(Giữa)",
    th_final_paren: "(Cuối)",
    th_work_qty: "SL Làm",
    th_good_qty: "SL Đạt",
    th_defect_qty: "SL Lỗi",
    th_defect_total: "Tổng Lỗi",
    sec_dim_check: "Kiểm tra kích thước",
    sec_prod_results: "Kết quả sản xuất",
    sec_badness: "Lỗi quy trình",
    dim_length: "Độ dài cắt",
    dim_step: "Cắt bậc",
    dim_front: "Trước",
    dim_rear: "Sau",
    dim_full_len: "Đo tổng chiều dài",
    dim_site: "Vị trí đo",
    dim_unit_mm: "Đơn vị: mm",
    plan_prod_qty: "Số lượng (Q,TY)",
    plan_qty: "Kế hoạch",
    act_qty: "Thực tế",
    def_split: "Rách/Tách",
    def_push: "Đùn/Lệch",
    def_lack: "Thiếu số lượng",
    def_over: "Tràn",
    def_bubble: "Bọt khí",
    def_scrap: "Cặn/Phế liệu",
    def_insert: "Chèn lỗi",
    def_oth: "Khác",
    sec_defect_type: "Loại lỗi",
    sec_ext: "Bên ngoài",
    sec_joint: "Chỗ nối",
    sec_post: "Sau xử lý",
    sec_lh_defect: "Lỗi LH",
    sec_rh_defect: "Lỗi RH",
    filter_start_date: "Từ ngày",
    filter_end_date: "Đến ngày",
    label_search: "Tìm kiếm",
    btn_reset: "Tải lại",
    btn_bulk_approve: "Duyệt nhiều mục",
    btn_bulk_delete: "Xóa nhiều mục",
    filter_all_cars: "Tất cả xe",
    filter_draft_only: "Chỉ bản nháp",
    filter_pending_only: "Chỉ chờ duyệt",
    filter_approved_only: "Chỉ đã duyệt",
    filter_rejected_only: "Chỉ từ chối",

    // Language Selector Label
    select_language: "🌐 Chọn ngôn ngữ",
    proc_clip: "Máy kẹp",
    proc_prep: "Chuẩn bị vật liệu",
    proc_prep_a: "Chuẩn bị vật liệu (A)",
    proc_prep_c: "Chuẩn bị vật liệu (C)",
    proc_prep_d: "Chuẩn bị vật liệu (D)",
    proc_join: "Nối",
    proc_post: "Gia công sau",
    proc_insp: "Kiểm tra/Đóng gói",
    form_variant_badge: "Mã Form",
    sec_downtime: "Nhiệt độ & Thời gian lưu hóa",
    insp_trim_over: "Gọt quá tay",
    insp_trim_under: "Gọt thiếu",
    insp_bond_contam: "Bẩn keo",
    insp_ext_contam: "Bẩn bề mặt",
    insp_clip_miss: "Thiếu/Kẹp nửa",
    insp_clip_hole: "Thiếu lỗ kẹp",
    insp_drain_hole: "Lỗi lỗ thoát nước",
    insp_wrong_clip: "Sai loại kẹp",
    insp_cut_miss: "Bỏ sót cắt",
    insp_bond_miss: "Thiếu keo/Bong",
    insp_len_excess: "Dư chiều dài",
    insp_clip_pitch: "Sai khoảng cách kẹp",
    insp_oth: "Khác",
    insp_post_spaced: "Gia công sau",
    insp_bad_spaced: "Lỗi",
    insp_worker: "Công nhân",
    insp_worker_sel: "Chọn công nhân",
    insp_auto_calc: "Tự động tính",
    insp_defect_qty_spaced: "SL Lỗi",
    qty_plan: "Kế hoạch",
    qty_act: "Thực tế",
    def_poor_joint: "Mối nối",
    def_bad: "Lỗi",
    def_poor_joint_eng: "(Poor joint)",
    def_dropped: "Rơi/Tách",
    def_dropped_eng: "(Dropped)",
    def_lack_qty: "Thiếu liệu",
    def_lack_qty_eng: "(lack of quantity)",
    def_step: "Lệch bậc",
    def_step_eng: "(a step difference)",
    def_bubble_kor: "Bọt khí",
    def_bubble_eng: "(Air bubbles)",
    def_chewing_kor: "Bị cắn",
    def_chewing_eng2: "(Chewing)",
    def_worthless_kor: "Bavia/Cặn",
    def_worthless_eng: "(worthless)",
    def_etc_kor: "Khác (etc)",
    def_sum: "Tổng lỗi",
    def_post: "Gia công sau",
    def_bad_post1: "(Bad post-",
    def_bad_post2: "processing)",
    def_trimming: "Lỗi gọt bavia",
    def_trimming_eng: "(trimming N.G)",
    def_pollution: "Ô nhiễm/Bẩn",
    def_pollution_eng: "(Pollution)",
    qty_prod1: "Sản lượng",
    qty_prod2: "(the amount of",
    qty_prod3: "production)",
    car_genesis: "Genesis",
    car_hyundai: "Hyundai (HMC)",
    car_kia: "Kia (KMC)",
    car_stellantis: "Stellantis",
    car_gm: "GM",
    car_renault: "Renault",
    car_common: "Chung (Common)",
    car_common_short: "Chung",
    step_part_sel: "[Chọn phụ tùng theo bước]",
    step_part_sel_sub: "Chọn chi tiết phụ tùng",
    step2_part: "[Bước 3] Chọn chi tiết phụ tùng",
    proc_leader: "BC Tổ trưởng",
    proc_forklift: "Xe nâng",
    proc_support: "Hỗ trợ xuất hàng",
    proc_fmb: "Kho FMB",
    form_variant_id: "Mã biểu mẫu:",
    joint_lot_hint: "Nhập số LOT cao su mối nối.",
    lot_format_hint: "YYMMDDHHMM (VD: 2507251330)",
    part_angle_type: "Vị trí (Vuông/Tù/Thẳng/Đầu)",
    vulc_temp_topbot: "Nhiệt độ lưu hóa [Trên/Dưới, ℃]",
    vulc_top: "Trên",
    vulc_bot: "Dưới",
    lh_r_right: "LH R [Góc vuông]",
    lh_s_obtuse: "LH S [Góc tù]",
    lh_t_straight: "LH T [Thẳng]",
    rh_r_right: "RH R [Góc vuông]",
    rh_s_obtuse: "RH S [Góc tù]",
    rh_t_straight: "RH T [Thẳng]",
    status_draft: "Bản nháp",
    select_process_guide: "Vui lòng chọn công đoạn sản xuất ở trên",
    dim_meas_mm: "Đo (mm)"
  },

  th: {
    dim_spec_cutt: "(Spec Cutt,g )",
    dim_step_cutt: "(Step cutt,g)",
    dim_first_mid_last: "(แรก/กลาง/ท้าย)",
    defect_scortch: "รอยไหม้",
    defect_scratch: "รอยขีดข่วน",
    defect_flock: "รอยขน",
    defect_contam: "การปนเปื้อน",
    defect_cutting: "การตัด",
    defect_length: "ความยาว",
    dim_check_title: "ตรวจสอบขนาด",
    picker_base_date: "วันที่ทำงานอ้างอิง",
    picker_base_day: "วันอ้างอิง",
    picker_lot_title: "เลือกหมายเลข LOT (YYMMDDHHMM)",
    picker_time_title: "เลือกเวลา",
    picker_number_title: "ป้อนขนาด",
    // Header & Sidebar
    company_name: "(บริษัท) โจยอง อินดัสทรี",
    system_title: "ระบบการผลิต โจยอง อินดัสทรี",
    system_subtitle: "การจัดการการผลิตชิ้นส่วนยานยนต์และควบคุมคุณภาพ",
    dept_name: "ฝ่ายจัดการการผลิต | v0.7b",
    unauthenticated: "👤 ยังไม่ได้รับรอง",
    role_switch: "🔄 เปลี่ยนโหมดการเชื่อมต่อ",
    nav_dashboard: "แดชบอร์ดรวม",
    nav_form: "กรอกรายงานการทำงานใหม่",
    nav_drafts: "รายงานที่กำลังเขียน",
    nav_reports: "รายการและการอนุมัติรายงาน",
    nav_analytics: "วิเคราะห์ผลงานและของเสีย",
    nav_tpm: "บันทึก TPM",
    nav_equipment: "การจัดการอุปกรณ์",
    nav_mold: "การจัดการแม่พิมพ์",
    nav_master: "จัดการพนักงาน",
    quick_report: "เขียนรายงาน",

    // Titles & Subtitles
    title_dashboard: "แดชบอร์ดรวม",
    subtitle_dashboard: "สถานะการทำงานของสายการผลิตและ KPI การผลิตหลัก",
    title_form: "กรอกรายงานการทำงานใหม่",
    subtitle_form: "บันทึกผลงาน ยอดของเสีย หมายเลข LOT วัสดุ และเวลาหยุดเครื่อง",
    title_drafts: "รายงานการทำงานที่บันทึกร่าง",
    subtitle_drafts: "ดูรายการร่าง แก้ไขและส่งรายงานทันที",
    title_reports: "ดูและอนุมัติรายงานการทำงาน",
    subtitle_reports: "ตรวจสอบรายงานการทำงาน กรองข้อมูล และอนุมัติ/ปฏิเสธ",
    title_analytics: "วิเคราะห์ผลงานและของเสีย",
    subtitle_analytics: "อัตราความสำเร็จตามเป้าหมาย การวิเคราะห์พาเรโต และสรุปประจำเดือน",
    title_master: "การจัดการพนักงานและมาสเตอร์",
    subtitle_master: "รายชื่อพนักงาน ข้อมูลกระบวนการ และรหัสสินค้า",

    // Login Modal
    modal_title: "เข้าสู่ระบบการผลิต โจยอง อินดัสทรี",
    modal_subtitle: "โปรดเลือกโหมดการทำงานเพื่อเข้าสู่ระบบ",
    mode_worker: "โหมดพนักงานปฏิบัติงาน",
    mode_worker_desc: "การยืนยันตัวตนพนักงานหน้างาน",
    mode_admin: "โหมดผู้ดูแลระบบ / ผู้จัดการ",
    mode_admin_desc: "สถิติ การอนุมัติ และการจัดการ",
    label_worker_name: "ชื่อพนักงาน",
    placeholder_worker_name: "กรอกชื่อ (เช่น จางซูมี)",
    label_password: "รหัสผ่าน",
    placeholder_password: "กรอกรหัสผ่าน",
    btn_login: "🔑 เข้าสู่ระบบ",
    badge_worker: "👷 พนักงาน",
    badge_admin: "👨‍💼 ผู้ดูแลระบบ",

    // Dashboard Cards & Widgets
    kpi_total_prod: "ผลผลิตรวม",
    kpi_target_rate: "อัตราความสำเร็จ",
    kpi_defect_rate: "อัตราของเสีย",
    kpi_operating_rate: "อัตราการเดินเครื่อง",
    section_line_status: "⚡ สถานะการทำงานของสายการผลิต",
    section_defect_chart: "📊 กราฟพาเรโตสาเหตุของเสีย",
    section_recent_reports: "📋 รายงานการทำงานที่ส่งล่าสุด",
    status_operating: "กำลังทำงาน",
    status_maintenance: "หยุดทำงาน/ซ่อมบำรุง",
    unit_pcs: "ชิ้น",
    unit_min: "นาที",
    unit_percent: "%",

    // Work Report Form
    form_basic_info: "1. ข้อมูลพื้นฐาน",
    form_work_date: "วันที่ทำงาน",
    form_shift: "กะการทำงาน",
    shift_day: "กะเช้า (Day)",
    shift_night: "กะดึก (Night)",
    form_line: "สายการผลิต",
    form_process: "กระบวนการ",
    form_vehicle: "รุ่นรถยนต์",
    form_lot: "หมายเลข LOT วัสดุ",
    form_lot_frt: "LOT วัสดุ FRT",
    form_lot_rr: "LOT วัสดุ RR",

    form_prod_info: "2. ผลการผลิตและของเสีย",
    form_target_qty: "จำนวนเป้าหมาย",
    form_good_qty: "จำนวนชิ้นงานดี",
    form_defect_qty: "จำนวนของเสีย",
    form_defect_reasons: "รายละเอียดสาเหตุของเสีย",
    form_downtime_info: "3. เวลาหยุดทำงานและสาเหตุ",
    form_downtime_time: "เวลาหยุดทำงาน (นาที)",
    form_downtime_reason: "สาเหตุที่หยุดทำงาน",
    form_remarks: "หมายเหตุ / บันทึกเพิ่มเติม",

    btn_save_draft: "💾 บันทึกร่าง",
    btn_submit_report: "🚀 ส่งรายงาน",
    btn_leader_approve: "🎖️ หัวหน้ายืนยันและส่ง",
    btn_cancel: "ยกเลิก",
    btn_edit: "แก้ไข",
    btn_delete: "ลบ",

    // Drafts
    draft_empty: "ไม่มีรายงานร่างที่บันทึกไว้",
    draft_continue: "เขียนต่อ",

    // Reports Table
    report_filter_all: "ทุกกระบวนการ",
    report_filter_status: "ทุกสถานะ",
    status_pending: "รออนุมัติ",
    status_approved: "อนุมัติแล้ว",
    status_rejected: "ปฏิเสธแล้ว",
    th_date: "วันที่",
    th_shift: "กะ",
    th_worker: "พนักงาน",
    th_process: "กระบวนการ/สาย",
    th_vehicle: "รุ่นรถ",
    th_good: "งานดี",
    th_defect: "ของเสีย",
    th_status: "สถานะ",
    th_action: "จัดการ",
    btn_approve: "อนุมัติ",
    btn_reject: "ปฏิเสธ",

    // Toast & Alerts
    toast_auth_success: "ยืนยันตัวตนสำเร็จ",
    toast_auth_failed: "รหัสผ่านไม่ถูกต้อง",
    toast_saved_draft: "บันทึกร่างเรียบร้อยแล้ว",
    toast_submitted: "ส่งรายงานเรียบร้อยแล้ว",
    toast_approved: "อนุมัติรายงานแล้ว",
    toast_rejected: "ปฏิเสธรายงานแล้ว",
    toast_deleted: "ลบข้อมูลเรียบร้อยแล้ว",

    // Work Report Detailed Form Translations
    form_select_label: "📋 เลือกรูปแบบแบบฟอร์ม:",
    form_standard_title: "📱 แบบฟอร์มมือถือ",
    form_leader_title: "📋 รายงานการทำงาน (หัวหน้า)",

    step1_date_time: "📅 วันที่ทำงาน & เวลาทำงาน (เริ่ม ~ สิ้นสุด)",
    start_time: "เวลาเริ่ม",
    end_time: "เวลาสิ้นสุด",
    step2_vehicle: "🚘 เลือกรุ่นรถยนต์ (ปุ่มกดง่าย)",
    step2_maker: "[ขั้นตอนที่ 1] เลือกผู้ผลิต",
    step2_subcar: "[ขั้นตอนที่ 2] เลือกรุ่นย่อย",
    step3_process: "🏭 เลือกกระบวนการผลิต",
    step4_worker_item: "👷 ชื่อพนักงาน & เลือกชิ้นงาน",
    label_worker_name_req: "ชื่อพนักงาน *",
    label_item_select: "เลือกรายการชิ้นงาน",
    step4_1_lot: "🧪 กรอกหมายเลข LOT วัสดุ (วัสดุ FRT & RR)",
    lot_help: "กรอกตัวเลข (เช่น 2607251330) จะแปลงเป็น '26-07-25 13:30' โดยอัตโนมัติ",
    frt_material: "🔹 วัสดุ FRT",
    rr_material: "🔹 วัสดุ RR",
    lot_first: "ชิ้นงานแรก (Initial)",
    lot_mid: "ชิ้นงานกลาง (Middle)",
    lot_last: "ชิ้นงานสุดท้าย (Final)",
    placeholder_datetime: "กรอก ปีเดือนวันชั่วโมงนาที",
    step5_qty: "🔢 ยอดผลงาน (ปุ่มปรับจำนวน)",
    target_qty_label: "จำนวนเป้าหมาย (ชิ้น)",
    actual_qty_label: "จำนวนที่เสร็จ (ชิ้น)",
    defect_qty_label: "จำนวนของเสียรวม (ชิ้น)",
    step6_downtime: "📝 เวลาหยุดเครื่อง & หมายเหตุ",
    downtime_min_label: "เวลาหยุด (นาที)",
    downtime_cause_label: "สาเหตุหลักที่หยุดเครื่อง",
    downtime_none: "ทำงานปกติ (ไม่มีหยุดเครื่อง)",
    notes_placeholder: "กรอกหมายเหตุหรือบันทึกเพิ่มเติม",
    btn_draft_save: "📁 บันทึกร่างรายงาน",
    btn_final_submit: "✅ ส่งรายงานฉบับสมบูรณ์",

    leader_form_title: "รายงานการทำงาน (หัวหน้า)",
    leader_writer: "ผู้เขียน",
    leader_approver: "ผู้อนุมัติ",
    leader_manager: "ผู้จัดการการผลิต",
    leader_year: "ปี",
    leader_month: "เดือน",
    leader_day: "วัน",
    leader_start_time: "เวลาเริ่ม:",
    leader_end_time: "~ เวลาสิ้นสุด:",
    leader_section1: "1. สถานะการผลิต",
    leader_seq: "ลำดับ",
    leader_item: "รายการ",
    leader_packed_qty: "จำนวนที่บรรจุเสร็จ",
    leader_rework: "งานแก้ไข/ย้าย",
    leader_scrap: "ชิ้นงานเสีย (แยกประเภท)",
    leader_center: "ตรงกลาง:",
    leader_side: "ด้านข้าง:",
    leader_section2: "2. สถานะการเข้างาน",
    leader_total: "จำนวนทั้งหมด",
    leader_present: "มาทำงาน",
    leader_absent: "ขาดงาน",
    leader_att_reason: "📋 สาเหตุการขาด/ลา:",
    leader_annual_leave: "ลาพักร้อน:",
    leader_sick_leave: "ลาป่วย:",
    leader_half_leave: "ลาครึ่งวัน:",
    leader_persons: "คน",

    // Extended Table Headers & Terms
    th_category: "ประเภท",
    th_position: "ตำแหน่ง",
    th_spec: "สเปค",
    th_act: "ค่าจริง",
    th_initial: "ชิ้นแรก",
    th_middle: "ชิ้นกลาง",
    th_final: "ชิ้นสุดท้าย",
    th_initial_short: "แรก",
    th_middle_short: "กลาง",
    th_final_short: "ท้าย",
    th_initial_paren: "(แรก)",
    th_middle_paren: "(กลาง)",
    th_final_paren: "(ท้าย)",
    th_work_qty: "จำนวนงาน",
    th_good_qty: "จำนวนงานดี",
    th_defect_qty: "จำนวนของเสีย",
    th_defect_total: "รวมของเสีย",
    sec_dim_check: "ตรวจสอบขนาด",
    sec_prod_results: "ผลการผลิต",
    sec_badness: "ของเสียในกระบวนการ",
    dim_length: "ความยาวตัด",
    dim_step: "การตัดเป็นขั้นตอน",
    dim_front: "ด้านหน้า",
    dim_rear: "ด้านหลัง",
    dim_full_len: "การวัดความยาวรวม",
    dim_site: "จุดตรวจสอบ",
    dim_unit_mm: "หน่วย: มม.",
    plan_prod_qty: "ยอดการผลิต",
    plan_qty: "แผน",
    act_qty: "ผลจริง",
    def_split: "หลุด/แยก",
    def_push: "เลื่อน/เบี้ยว",
    def_lack: "ปริมาณไม่พอ",
    def_over: "ล้น",
    def_bubble: "ฟองอากาศ",
    def_scrap: "เศษวัสดุ",
    def_insert: "ใส่ไม่ดี/ใส่ผิด",
    def_oth: "อื่นๆ",
    sec_defect_type: "ตามประเภทของเสีย",
    sec_ext: "ภายนอก",
    sec_joint: "ข้อต่อ (Joint)",
    sec_post: "หลังกระบวนการ",
    sec_lh_defect: "ของเสีย LH",
    sec_rh_defect: "ของเสีย RH",
    filter_start_date: "วันที่เริ่ม",
    filter_end_date: "วันที่สิ้นสุด",
    label_search: "ค้นหา",
    btn_reset: "รีเซ็ต",
    btn_bulk_approve: "อนุมัติชุด",
    btn_bulk_delete: "ลบชุด",
    filter_all_cars: "ทุกรุ่น",
    filter_draft_only: "ร่างเท่านั้น",
    filter_pending_only: "รออนุมัติเท่านั้น",
    filter_approved_only: "อนุมัติแล้วเท่านั้น",
    filter_rejected_only: "ปฏิเสธเท่านั้น",

    // Language Selector Label
    select_language: "🌐 เลือกภาษา",
    proc_clip: "เครื่องคลิป",
    proc_prep: "เตรียมวัสดุ",
    proc_prep_a: "เตรียมวัสดุ (A)",
    proc_prep_c: "เตรียมวัสดุ (C)",
    proc_prep_d: "เตรียมวัสดุ (D)",
    proc_join: "ข้อต่อ",
    proc_post: "การจัดการภายหลัง",
    proc_insp: "ตรวจสอบ/บรรจุภัณฑ์",
    lang_ko: "ภาษาเกาหลี",
    lang_en: "ภาษาอังกฤษ",
    lang_th: "ภาษาไทย",
    lang_tl: "ภาษาตากาล็อก",
    lang_vi: "ภาษาเวียดนาม",
    insp_trim_over: "ตัดแต่งเกิน",
    insp_trim_under: "ตัดแต่งไม่หมด",
    insp_bond_contam: "เปื้อนกาว",
    insp_ext_contam: "คราบสกปรกภายนอก",
    insp_clip_miss: "คลิปหล่น/ครึ่งคลิป",
    insp_clip_hole: "รูคลิปตกหล่น",
    insp_drain_hole: "รูระบายน้ำเสีย",
    insp_wrong_clip: "คลิปผิดรุ่น",
    insp_cut_miss: "ลืมตัด/ตัดไม่ครบ",
    insp_bond_miss: "ลืมทากาว/ติดไม่แน่น",
    insp_len_excess: "ความยาวเกิน",
    insp_clip_pitch: "ระยะห่างคลิปเสีย",
    insp_oth: "อื่นๆ",
    insp_post_spaced: "หลังกระบวนการ",
    insp_bad_spaced: "ของเสีย",
    insp_worker: "พนักงาน",
    insp_worker_sel: "เลือกพนักงาน",
    insp_auto_calc: "คำนวณอัตโนมัติ",
    insp_defect_qty_spaced: "จำนวนของเสีย",
    qty_plan: "แผน",
    qty_act: "ผลจริง",
    def_poor_joint: "ข้อต่อ",
    def_bad: "ของเสีย",
    def_poor_joint_eng: "(Poor joint)",
    def_dropped: "หลุด/แยก",
    def_dropped_eng: "(Dropped)",
    def_lack_qty: "เนื้อยางไม่เต็ม",
    def_lack_qty_eng: "(lack of quantity)",
    def_step: "ต่างระดับ",
    def_step_eng: "(a step difference)",
    def_bubble_kor: "ฟองอากาศ",
    def_bubble_eng: "(Air bubbles)",
    def_chewing_kor: "รอยขบ",
    def_chewing_eng2: "(Chewing)",
    def_worthless_kor: "เศษยาง",
    def_worthless_eng: "(worthless)",
    def_etc_kor: "อื่นๆ (etc)",
    def_sum: "รวมของเสีย",
    def_post: "หลังกระบวนการ",
    def_bad_post1: "(Bad post-",
    def_bad_post2: "processing)",
    def_trimming: "ตกแต่งขอบเสีย",
    def_trimming_eng: "(trimming N.G)",
    def_pollution: "การปนเปื้อน",
    def_pollution_eng: "(Pollution)",
    qty_prod1: "ยอดการผลิต",
    qty_prod2: "(the amount of",
    qty_prod3: "production)",
    car_genesis: "Genesis (เจเนซิส)",
    car_hyundai: "Hyundai (HMC)",
    car_kia: "Kia (KMC)",
    car_stellantis: "Stellantis (สเตลแลนทิส)",
    car_gm: "GM (จีเอ็ม)",
    car_renault: "Renault (เรโนลต์)",
    car_common: "ทั่วไป (Common)",
    car_common_short: "ทั่วไป",
    step_part_sel: "[เลือกชิ้นส่วนตามขั้นตอน]",
    step_part_sel_sub: "เลือกชิ้นส่วนย่อย",
    step2_part: "[ขั้นตอนที่ 3] เลือกชิ้นส่วนย่อย",
    proc_leader: "รายงานหัวหน้า",
    proc_forklift: "งานรถโฟร์คลิฟท์",
    proc_support: "งานสนับสนุนจัดส่ง",
    proc_fmb: "ห้องจัดเก็บ FMB",
    form_variant_id: "รหัสแบบฟอร์ม:",
    joint_lot_hint: "กรุณากรอกหมายเลข LOT ของยางข้อต่อ",
    lot_format_hint: "ปปดดววชม.นาที (เช่น 2507251330)",
    part_angle_type: "ส่วน (มุมฉาก/มุมป้าน/เส้นตรง/ปลาย)",
    vulc_temp_topbot: "อุณหภูมิวัลคาไนซ์ [บน/ล่าง, ℃]",
    vulc_top: "บน",
    vulc_bot: "ล่าง",
    lh_r_right: "LH R [มุมฉาก]",
    lh_s_obtuse: "LH S [มุมป้าน]",
    lh_t_straight: "LH T [เส้นตรง]",
    rh_r_right: "RH R [มุมฉาก]",
    rh_s_obtuse: "RH S [มุมป้าน]",
    rh_t_straight: "RH T [เส้นตรง]",
    status_draft: "ร่าง",
    select_process_guide: "กรุณาเลือกกระบวนการผลิตด้านบน",
    dim_meas_mm: "วัดจริง (มม.)",
    form_variant_badge: "รหัสแบบฟอร์ม",
    sec_downtime: "กรอกอุณหภูมิและเวลาวัลคาไนซ์"
  },

  tl: {
    dim_spec_cutt: "(Spec Cutt,g )",
    dim_step_cutt: "(Step cutt,g)",
    dim_first_mid_last: "(U/G/H)",
    defect_scortch: "Pagkakasunog",
    defect_scratch: "Gasgas",
    defect_flock: "Balahibo",
    defect_contam: "Kontaminasyon",
    defect_cutting: "Pagputol",
    defect_length: "Haba",
    dim_check_title: "Suriin ang Sukat",
    picker_base_date: "Batayang Petsa ng Trabaho",
    picker_base_day: "Batayang Araw",
    picker_lot_title: "Pumili ng Numero ng LOT (YYMMDDHHMM)",
    picker_time_title: "Pumili ng Oras",
    picker_number_title: "Ilagay ang Sukat",
    // Header & Sidebar
    company_name: "(Kompanya) Joyoung Ind.",
    system_title: "Sistema ng Produksyon ng Joyoung",
    system_subtitle: "Pinag-isang Pamamahala ng Produksyon at Depekto",
    dept_name: "Divisyon ng Produksyon | v0.7b",
    unauthenticated: "👤 Bisita",
    role_switch: "🔄 Palitan ang Mode",
    nav_dashboard: "Pangkalahatang Dashboard",
    nav_form: "Bagong Report ng Trabaho",
    nav_drafts: "Mga Draft na Report",
    nav_reports: "Talaan at Pag-apruba",
    nav_analytics: "Pagsusuri ng Output at Depekto",
    nav_tpm: "TPM Logs",
    nav_equipment: "Pamamahala ng Kagamitan",
    nav_mold: "Pamamahala ng Hulma",
    nav_master: "Pamamahala ng Manggagawa",
    quick_report: "Gumawa ng Report",

    // Titles & Subtitles
    title_dashboard: "Pangkalahatang Dashboard",
    subtitle_dashboard: "Real-time na estado ng linya at pangunahing KPI ng produksyon",
    title_form: "Bagong Report ng Trabaho",
    subtitle_form: "I-log ang produksyon, depekto, LOT ng materyal at paghinto",
    title_drafts: "Draft na Report ng Trabaho",
    subtitle_drafts: "Tingnan ang draft na report, i-edit at i-submit agad",
    title_reports: "Report ng Trabaho at Pag-apruba",
    subtitle_reports: "Subaybayan ang mga report, i-filter at i-manage ang apruba",
    title_analytics: "Pagsusuri ng Output at Depekto",
    subtitle_analytics: "Target na rate, Pareto na pagsusuri at buwanang kabuuan",
    title_master: "Manggagawa at Master ng Proseso",
    subtitle_master: "Pamahalaan ang talaan ng empleyado at impormasyon ng item",

    // Login Modal
    modal_title: "Joyoung Industry MES Login",
    modal_subtitle: "Pumili ng mode para magpatuloy.",
    mode_worker: "Mode ng Manggagawa",
    mode_worker_desc: "Pagpapatunay ng manggagawa sa site",
    mode_admin: "Mode ng Admin / Pamamahala",
    mode_admin_desc: "Estadistika, pag-apruba at setting",
    label_worker_name: "Pangalan ng Manggagawa",
    placeholder_worker_name: "Ipasok ang pangalan (hal. Jang Su-mi)",
    label_password: "Password",
    placeholder_password: "Ipasok ang password",
    btn_login: "🔑 Mag-login sa Sistema",
    badge_worker: "👷 Manggagawa",
    badge_admin: "👨‍💼 Admin",

    // Dashboard Cards & Widgets
    kpi_total_prod: "Kabuuang Produksyon",
    kpi_target_rate: "Target Rate",
    kpi_defect_rate: "Rate ng Depekto",
    kpi_operating_rate: "Rate ng Paggana",
    section_line_status: "⚡ Real-time na Estado ng Linya",
    section_defect_chart: "📊 Pareto ng mga Depekto sa Proseso",
    section_recent_reports: "📋 Huling Na-submit na Report",
    status_operating: "Gumagana",
    status_maintenance: "Nakatigil / Maintenance",
    unit_pcs: "piraso",
    unit_min: "min",
    unit_percent: "%",

    // Work Report Form
    form_basic_info: "1. Pangunahing Impormasyon",
    form_work_date: "Petsa ng Trabaho",
    form_shift: "Shift ng Trabaho",
    shift_day: "Pangaraw (Day)",
    shift_night: "Pang-gabi (Night)",
    form_line: "Linya ng Produksyon",
    form_process: "Proseso",
    form_vehicle: "Modelo ng Kotse",
    form_lot: "Numero ng LOT",
    form_lot_frt: "LOT ng Materyal na FRT",
    form_lot_rr: "LOT ng Materyal na RR",

    form_prod_info: "2. Produksyon at Depekto",
    form_target_qty: "Target na Dami",
    form_good_qty: "Magandang Dami",
    form_defect_qty: "Dami ng Depekto",
    form_defect_reasons: "Detatye ng Depekto",
    form_downtime_info: "3. Oras ng Paghinto",
    form_downtime_time: "Paghinto (min)",
    form_downtime_reason: "Dahilan ng Paghinto",
    form_remarks: "Karagdagang Note",

    btn_save_draft: "💾 I-save ang Draft",
    btn_submit_report: "🚀 I-submit ang Report",
    btn_leader_approve: "🎖️ Kumpirmahin ng Lider",
    btn_cancel: "Kanselahin",
    btn_edit: "I-edit",
    btn_delete: "I-delete",

    // Drafts
    draft_empty: "Walang draft na report.",
    draft_continue: "Ipagpatuloy",

    // Reports Table
    report_filter_all: "Lahat ng Proseso",
    report_filter_status: "Lahat ng Estado",
    status_pending: "Naghihintay ng Apruba",
    status_approved: "Inaprubahan",
    status_rejected: "Tinanggihan",
    th_date: "Petsa",
    th_shift: "Shift",
    th_worker: "Manggagawa",
    th_process: "Proseso/Linya",
    th_vehicle: "Modelo",
    th_good: "Maganda",
    th_defect: "Depekto",
    th_status: "Estado",
    th_action: "Pamamahala",
    btn_approve: "I-approve",
    btn_reject: "Tanggihan",

    // Toast & Alerts
    toast_auth_success: "Matagumpay na pagpapatunay.",
    toast_auth_failed: "Maling password.",
    toast_saved_draft: "Na-save ang draft na report.",
    toast_submitted: "Na-submit ang report.",
    toast_approved: "Inaprubahan ang report.",
    toast_rejected: "Tinanggihan ang report.",
    toast_deleted: "Na-delete ang item.",

    // Work Report Detailed Form Translations
    form_select_label: "📋 Pumili ng Uri ng Form:",
    form_standard_title: "📱 Form sa Mobile",
    form_leader_title: "📋 Report ng Trabaho (Lider)",

    step1_date_time: "📅 Petsa at Oras ng Trabaho (Simula ~ Katapusan)",
    start_time: "Oras ng Simula",
    end_time: "Oras ng Katapusan",
    step2_vehicle: "🚘 Pumili ng Modelo ng Kotse (Button)",
    step2_maker: "[Hakbang 1] Pumili ng Tagagawa",
    step2_subcar: "[Hakbang 2] Pumili ng Sub-Model",
    step3_process: "🏭 Pumili ng Proseso ng Produksyon",
    step4_worker_item: "👷 Pangalan ng Manggagawa at Item",
    label_worker_name_req: "Pangalan ng Manggagawa *",
    label_item_select: "Pumili ng Item",
    step4_1_lot: "🧪 Ipasok ang LOT ng Materyal (FRT & RR)",
    lot_help: "I-type ang numero (hal. 2607251330) para maging '26-07-25 13:30'.",
    frt_material: "🔹 Materyal na FRT",
    rr_material: "🔹 Materyal na RR",
    lot_first: "Unang LOT (Initial)",
    lot_mid: "Gitnang LOT (Middle)",
    lot_last: "Huling LOT (Final)",
    placeholder_datetime: "I-type ang TaonBuwanArawOrasMinuto",
    step5_qty: "🔢 Dami ng Produksyon (Touch Stepper)",
    target_qty_label: "Target na Dami (pcs)",
    actual_qty_label: "Nabuong Dami (pcs)",
    defect_qty_label: "Kabuuang Depekto (pcs)",
    step6_downtime: "📝 Oras ng Paghinto at Note",
    downtime_min_label: "Paghinto (min)",
    downtime_cause_label: "Pangunahing Dahilan ng Paghinto",
    downtime_none: "Normal na Paggana (Walang Paghinto)",
    notes_placeholder: "Ipasok ang karagdagang note",
    btn_draft_save: "📁 I-save ang Draft Report",
    btn_final_submit: "✅ I-submit ang Report",

    leader_form_title: "REPORT NG TRABAHO (LIDER)",
    leader_writer: "Isinulat ni",
    leader_approver: "Inaprubahan ni",
    leader_manager: "Tagapamahala ng Produksyon",
    leader_year: "Taon",
    leader_month: "Buwan",
    leader_day: "Araw",
    leader_start_time: "Oras ng Simula:",
    leader_end_time: "~ Oras ng Katapusan:",
    leader_section1: "1. Estado ng Produksyon",
    leader_seq: "Sunod",
    leader_item: "Item",
    leader_packed_qty: "Na-impak na Dami",
    leader_rework: "Rework/Transfer",
    leader_scrap: "Scrap (Kategorya ng Depekto)",
    leader_center: "Gitna:",
    leader_side: "Tabi:",
    leader_section2: "2. Estado ng Attendance",
    leader_total: "Kabuuang Tao",
    leader_present: "Dumating",
    leader_absent: "Hindi Dumating",
    leader_att_reason: "📋 Dahilan ng Attendance:",
    leader_annual_leave: "Taunang Bakasyon:",
    leader_sick_leave: "Laking-sakit (Sick):",
    leader_half_leave: "Kalahating Araw:",
    leader_persons: "tao",

    // Extended Table Headers & Terms
    th_category: "Kategorya",
    th_position: "Posisyon",
    th_spec: "Spec",
    th_act: "Aktwal",
    th_initial: "Simula",
    th_middle: "Gitna",
    th_final: "Wakas",
    th_initial_short: "Simula",
    th_middle_short: "Gitna",
    th_final_short: "Wakas",
    th_initial_paren: "(Simula)",
    th_middle_paren: "(Gitna)",
    th_final_paren: "(Wakas)",
    th_work_qty: "Dami ng Trabaho",
    th_good_qty: "Dami ng Maganda",
    th_defect_qty: "Dami ng Depekto",
    th_defect_total: "Kabuuan ng Depekto",
    sec_dim_check: "Pagsusuri ng Sukat",
    sec_prod_results: "Resulta ng Produksyon",
    sec_badness: "Depekto sa Proseso",
    dim_length: "Haba ng Gupit",
    dim_step: "Step Cutting",
    dim_front: "Harap",
    dim_rear: "Likod",
    dim_full_len: "Pagsusuri ng Kabuuang Haba",
    dim_site: "Lugar ng Pagsusuri",
    dim_unit_mm: "Yunit: mm",
    plan_prod_qty: "Dami ng Produksyon",
    plan_qty: "Plano",
    act_qty: "Aktwal",
    def_split: "Hiwalay",
    def_push: "Naipon",
    def_lack: "Kulang sa Dami",
    def_over: "Sobra",
    def_bubble: "Bula ng Hangin",
    def_scrap: "Scrap / Tira",
    def_insert: "Mali ang Baon",
    def_oth: "Iba pa",
    sec_defect_type: "Ayon sa Uri ng Depekto",
    sec_ext: "Panglabas",
    sec_joint: "Joint",
    sec_post: "Post-Process",
    sec_lh_defect: "Depekto sa LH",
    sec_rh_defect: "Depekto sa RH",
    filter_start_date: "Petsa ng Simula",
    filter_end_date: "Petsa ng Wakas",
    label_search: "Maghanap",
    btn_reset: "I-reset",
    btn_bulk_approve: "I-approve ang Pinili",
    btn_bulk_delete: "I-delete ang Pinili",
    filter_all_cars: "Lahat ng Modelo",
    filter_draft_only: "Draft Lang",
    filter_pending_only: "Pending Lang",
    filter_approved_only: "Approved Lang",
    filter_rejected_only: "Rejected Lang",

    // Language Selector Label
    select_language: "🌐 Pumili ng Wika",
    proc_clip: "Clip Machine",
    proc_prep: "Paghanda ng Materyal",
    proc_prep_a: "Paghanda ng Materyal (A)",
    proc_prep_c: "Paghanda ng Materyal (C)",
    proc_prep_d: "Paghanda ng Materyal (D)",
    proc_join: "Joint",
    proc_post: "Post-Processing",
    proc_insp: "Inspeksyon/Pag-iimpake",
    insp_trim_over: "Sobra Gupit",
    insp_trim_under: "Kulang Gupit",
    insp_bond_contam: "Dumi ng Pandikit",
    insp_ext_contam: "Dumi sa Labas",
    insp_clip_miss: "Kulang Clip",
    insp_clip_hole: "Kulang Butas ng Clip",
    insp_drain_hole: "Sira Butas",
    insp_wrong_clip: "Maling Clip",
    insp_cut_miss: "Kulang Gupit",
    insp_bond_miss: "Kulang Pandikit",
    insp_len_excess: "Sobra Haba",
    insp_clip_pitch: "Sira Agwat Clip",
    insp_oth: "Iba pa",
    insp_post_spaced: "Post Process",
    insp_bad_spaced: "Sira",
    insp_worker: "Manggagawa",
    insp_worker_sel: "Pumili ng Manggagawa",
    insp_auto_calc: "Auto Calc",
    insp_defect_qty_spaced: "Dami ng Sira",

    qty_plan: "Plano",
    qty_act: "Aktwal",
    def_poor_joint: "Dugtong",
    def_bad: "Sira",
    def_poor_joint_eng: "(Poor joint)",
    def_dropped: "Nahulog",
    def_dropped_eng: "(Dropped)",
    def_lack_qty: "Kulang",
    def_lack_qty_eng: "(lack of quantity)",
    def_step: "Hakbang",
    def_step_eng: "(a step difference)",
    def_bubble_kor: "Bula",
    def_bubble_eng: "(Air bubbles)",
    def_chewing_kor: "Ngatngat",
    def_chewing_eng2: "(Chewing)",
    def_worthless_kor: "Walang halaga",
    def_worthless_eng: "(worthless)",
    def_etc_kor: "Iba pa(etc)",
    def_sum: "Kabuuan ng Sira",
    def_post: "Post-proc",
    def_bad_post1: "(Bad post-",
    def_bad_post2: "processing)",
    def_trimming: "Trimming NG",
    def_trimming_eng: "(trimming N.G)",
    def_pollution: "Polusyon",
    def_pollution_eng: "(Pollution)",
    qty_prod1: "Produksyon",
    qty_prod2: "(the amount of",
    qty_prod3: "production)",

    car_genesis: "Genesis",
    car_hyundai: "Hyundai(HMC)",
    car_kia: "Kia(KMC)",
    car_stellantis: "Stellantis",
    car_gm: "GM",
    car_renault: "Renault",
    car_common: "Pangkalahatan(Common)",
    car_common_short: "Pangkalahatan",
    step_part_sel: "[Pumili ng Bahagi bawat Hakbang]",
    step_part_sel_sub: "Piliin ang Sub Bahagi",
    proc_leader: "Ulat ng Lider Araw-araw",
    proc_forklift: "Trabaho sa Forklift",
    proc_support: "Suporta sa Pagpapadala",
    form_variant_id: "ID ng Form:",
    joint_lot_hint: "Pakipasok ang LOT number para sa Joint Rubber.",
    lot_format_hint: "YYMMDDHHMM (halimbawa: 2507251330)",
    part_angle_type: "Bahagi (Tamang/Obtuse/Diretso/Dulo)",
    vulc_temp_topbot: "Vulcanization Temp [Taas/Baba, ℃]",
    vulc_top: "Taas",
    vulc_bot: "Baba",
    lh_r_right: "LH R[Tamang]",
    lh_s_obtuse: "LH S[Obtuse]",
    lh_t_straight: "LH T[Diretso]",
    rh_r_right: "RH R[Tamang]",
    rh_s_obtuse: "RH S[Obtuse]",
    rh_t_straight: "RH T[Diretso]",

  }
};

export const STRING_TO_KEY_MAP = {
  '과 사 상': 'insp_trim_over',
  '미 사 상': 'insp_trim_under',
  '본 드 오 염': 'insp_bond_contam',
  '외 면 오 염': 'insp_ext_contam',
  '클립누락/반클': 'insp_clip_miss',
  '클립홀누락': 'insp_clip_hole',
  '드레인홀불량': 'insp_drain_hole',
  '클립이종': 'insp_wrong_clip',
  '절 단 누 락': 'insp_cut_miss',
  '본드누락/접착불량': 'insp_bond_miss',
  '길 이 초 과': 'insp_len_excess',
  '클립간격불량': 'insp_clip_pitch',
  '기 타': 'insp_oth',
  '후 가 공': 'insp_post_spaced',
  '불 량': 'insp_bad_spaced',
  '작업자 선택': 'insp_worker_sel',
  '자동계산': 'insp_auto_calc',

  '불량': 'def_bad',
  '(Poor joint)': 'def_poor_joint_eng',
  '(Dropped)': 'def_dropped_eng',
  '(lack of quantity)': 'def_lack_qty_eng',
  '단차': 'def_step',
  '(a step difference)': 'def_step_eng',
  '(Air bubbles)': 'def_bubble_eng',
  '씹힘': 'def_chewing_kor',
  '(Chewing)': 'def_chewing_eng2',
  '(worthless)': 'def_worthless_eng',
  '기타(etc)': 'def_etc_kor',
  '불량 합계(Sum Defects)': 'def_sum',
  '(Bad post-': 'def_bad_post1',
  'processing)': 'def_bad_post2',
  '사상불량': 'def_trimming',
  '(trimming N.G)': 'def_trimming_eng',
  '오염': 'def_pollution',
  '(Pollution)': 'def_pollution_eng',
  '(the amount of': 'qty_prod2',
  'production)': 'qty_prod3',

  '제네시스(Genesis)': 'car_genesis',
  '현대(HMC)': 'car_hyundai',
  '기아(KMC)': 'car_kia',
  '스텔란티스(Stellantis)': 'car_stellantis',
  '지엠(GM)': 'car_gm',
  '르노(Renault)': 'car_renault',
  '공통(Common)': 'car_common',
  '공통': 'car_common_short',
  '[단계별 부품 선택]': 'step_part_sel',
  '세부 부품 선택': 'step_part_sel_sub',
  '반장 작업일보': 'proc_leader',
  '지게차작업': 'proc_forklift',
  '출하지원': 'proc_support',
  'FMB보관실': 'proc_fmb',
  '양식 고유번호:': 'form_variant_id',
  '조인트 고무 소재의 LOT 번호를 입력하세요.': 'joint_lot_hint',
  '년월일시분 (예 : 2507251330)': 'lot_format_hint',
  '부위 (직각/둔각/직선/엔드)': 'part_angle_type',
  '가류 온도 [ 상/하, ℃ ]': 'vulc_temp_topbot',
  '상': 'vulc_top',
  '하': 'vulc_bot',
  'LH R[직각]': 'lh_r_right',
  'LH S[둔각]': 'lh_s_obtuse',
  'LH T[직선]': 'lh_t_straight',
  'RH R[직각]': 'rh_r_right',
  'RH S[둔각]': 'rh_s_obtuse',
  'RH T[직선]': 'rh_t_straight',
  '일보 중간 저장': 'btn_draft_save',
  '일보 등록 완료': 'btn_final_submit',

  '(Spec Cutt,g )': 'dim_spec_cutt',
  '(Step cutt,g)': 'dim_step_cutt',
  '(초/중/종)': 'dim_first_mid_last',
  '스코치(Scortch)': 'defect_scortch',
  '외면흠 (Scratch)': 'defect_scratch',
  '후로킹 (Flock,g)': 'defect_flock',
  '오염 (Contamination)': 'defect_contam',
  '컷팅 (Cutting)': 'defect_cutting',
  '길이 (Length)': 'defect_length',
  '작업일자 기준': 'picker_base_date',
  '기준일': 'picker_base_day',
  'LOT 번호 선택 (년월일시분)': 'picker_lot_title',
  '시간 선택': 'picker_time_title',
  '치수 입력': 'picker_number_title',
  '클립머신': 'proc_clip',
  '소재준비': 'proc_prep',
  '소재준비(A)': 'proc_prep_a',
  '소재준비(C)': 'proc_prep_c',
  '소재준비(D)': 'proc_prep_d',
  '조인트': 'proc_join',
  '후가공': 'proc_post',
  '검사포장': 'proc_insp',
  '입력창 양식 고유번호': 'form_variant_badge',
  '소재 LOT 번호 입력': 'step4_1_lot',
  '생산실적 및 폐기 불량현황 입력': 'sec_prod_results',
  '생산실적 및 불량 현황': 'sec_prod_results',
  '비가동 시간 & 원터치 특이사항 작성': 'step6_downtime',
  '검사실적': 'sec_prod_results',
  '조인트 고무 LOT 번호 입력': 'step4_1_lot',
  '설비 가류온도 & 가류시간 입력': 'sec_downtime',
  '비가동 시간 & 특이사항': 'step6_downtime',
  '수량 실적 입력': 'sec_prod_results',

  // Common Table Headers
  '구분': 'th_category',
  '구 분': 'th_category',
  '구 분(Division)': 'th_category',
  '구분 (Division)': 'th_category',
  '구분(Division)': 'th_category',
  '구분 (FRT)': 'th_category',
  '구분 (RR)': 'th_category',
  '구 분 (FRT)': 'th_category',
  '구 분 (RR)': 'th_category',
  '위치': 'th_position',
  '스펙': 'th_spec',
  '스펙(mm)': 'th_spec',
  '규격': 'th_spec',
  '규격 (Spec)': 'th_spec',
  '규격(Spec)': 'th_spec',
  '실측': 'th_act',
  '실측(Act)': 'th_act',
  '초물': 'th_initial',
  '중물': 'th_middle',
  '종물': 'th_final',
  '초': 'th_initial_short',
  '중': 'th_middle_short',
  '종': 'th_final_short',
  '(초)': 'th_initial_paren',
  '(중)': 'th_middle_paren',
  '(종)': 'th_final_paren',
  '작업수': 'th_work_qty',
  '작 업 수': 'th_work_qty',
  '작업수량': 'th_work_qty',
  '정품수': 'th_good_qty',
  '정 품 수': 'th_good_qty',
  '정품수량': 'th_good_qty',
  '불량수': 'th_defect_qty',
  '불 량 수': 'th_defect_qty',
  '불량수량': 'th_defect_qty',
  '불량합계': 'th_defect_total',
  '불량합계(Total)': 'th_defect_total',

  // Dimensions & Inspection
  '치수확인': 'sec_dim_check',
  '5. 치수확인': 'sec_dim_check',
  '📐 5. 치수확인': 'sec_dim_check',
  '📏 5. 치수확인': 'sec_dim_check',
  '정치절단길이': 'dim_length',
  '단컷팅': 'dim_step',
  '전방': 'dim_front',
  '후방': 'dim_rear',
  '전장 길이 측정': 'dim_full_len',
  '전장 길이 측정 /': 'dim_full_len',
  '전장 길이 측정 / 단위 : mm': 'dim_full_len',
  '전장 길이 측정 (FRT) 단위 : mm': 'dim_full_len',
  '전장 길이 측정 (RR) 단위 : mm': 'dim_full_len',
  '검사부위': 'dim_site',
  '단위 : mm': 'dim_unit_mm',
  '단위 : mm (unit)': 'dim_unit_mm',
  '측정(mm)': 'dim_meas_mm',
  '생산량': 'plan_prod_qty',
  '생산량(Q,TY)': 'plan_prod_qty',
  '생산실적': 'sec_prod_results',
  '6. 생산실적': 'sec_prod_results',
  '📊 6. 생산실적': 'sec_prod_results',
  '📊 7. 생산실적': 'sec_prod_results',
  '계획': 'plan_qty',
  '계획(P)': 'plan_qty',
  '실적': 'act_qty',
  '실적(O)': 'act_qty',
  '공정간불량': 'sec_badness',
  '공정간불량 (Process Badness)': 'sec_badness',

  // Defects
  '떨어짐': 'def_split',
  '떨어짐(Split)': 'def_split',
  '밀림': 'def_push',
  '밀림(Push)': 'def_push',
  '양부족': 'def_lack',
  '양부족 (lack of quantity)': 'def_lack',
  '넘침': 'def_over',
  '넘침(overflowing)': 'def_over',
  '기포': 'def_bubble',
  '기포 (Air bubbles)': 'def_bubble',
  '찌꺼기': 'def_scrap',
  '찌꺼기(worthless)': 'def_scrap',
  '삽입불량': 'def_insert',
  '삽입불량(Bad insert)': 'def_insert',
  '기타': 'def_oth',
  '기타(The others)': 'def_oth',

  // Leader Form
  '순번': 'leader_seq',
  '아이템': 'leader_item',
  '포장완료 수량': 'leader_packed_qty',
  '수정이동': 'leader_rework',
  '수량이동': 'leader_rework',
  '스크랩 (불량 구분)': 'leader_scrap',
  '센터:': 'leader_center',
  '센터': 'leader_center',
  '사이드:': 'leader_side',
  '사이드': 'leader_side',
  '근태현황': 'leader_section2',
  '2. 근태현황': 'leader_section2',
  '총원': 'leader_total',
  '출근': 'leader_present',
  '결근': 'leader_absent',
  '연차': 'leader_annual_leave',
  '연차:': 'leader_annual_leave',
  '연차 :': 'leader_annual_leave',
  '병가': 'leader_sick_leave',
  '병가:': 'leader_sick_leave',
  '병가 :': 'leader_sick_leave',
  '반차': 'leader_half_leave',
  '반차:': 'leader_half_leave',
  '반차 :': 'leader_half_leave',
  '근태 사유:': 'leader_att_reason',
  '근태 사유': 'leader_att_reason',
  '명': 'leader_persons',
  '작성': 'leader_writer',
  '승인': 'leader_approver',
  '생산부장': 'leader_manager',
  '작성일': 'form_work_date',
  '년': 'leader_year',
  '월': 'leader_month',
  '일': 'leader_day',
  '1. 생산현황': 'leader_section1',
  '작 업 일 보 (반장)': 'leader_form_title',

  // Form Headers & UI
  '작성 일자': 'form_work_date',
  '작성일자': 'form_work_date',
  '시작시간': 'start_time',
  '시작시간 :': 'start_time',
  '종료시간': 'end_time',
  '~ 종료시간 :': 'end_time',
  '근무 조': 'form_shift',
  '근무조': 'form_shift',
  '주간 (Day)': 'shift_day',
  '야간 (Night)': 'shift_night',
  '주간': 'shift_day',
  '야간': 'shift_night',
  '1차 차종': 'form_vehicle',
  '2차 공정': 'form_process',
  '차종': 'th_vehicle',
  '공정': 'form_process',
  '라인': 'form_line',
  '공정명': 'form_process',
  '작업자': 'th_worker',
  '작업자 성함': 'label_worker_name',
  '품목': 'label_item_select',
  '생산 품목': 'label_item_select',
  '생산완료': 'actual_qty_label',
  '달성률': 'kpi_target_rate',
  '상태': 'th_status',
  '승인 상태': 'report_filter_status',
  '관리': 'th_action',
  '통합 검색': 'label_search',
  '초기화': 'btn_reset',
  '신규 일보 작성': 'nav_form',
  '일보 작성': 'quick_report',
  '선택 항목 일괄 승인': 'btn_bulk_approve',
  '선택 항목 일괄 삭제': 'btn_bulk_delete',
  '임시저장': 'status_draft',
  '승인 대기': 'status_pending',
  '승인 완료': 'status_approved',
  '반려': 'status_rejected',
  '반려됨': 'status_rejected',
  '가동중': 'status_operating',
  '비가동/점검': 'status_maintenance',
  '수정': 'btn_edit',
  '삭제': 'btn_delete',
  '취소': 'btn_cancel',
  '이어서 작성': 'draft_continue',
  '작업일보 중간 저장': 'btn_draft_save',
  '작업일보 등록 완료': 'btn_final_submit',
  '📁 작업일보 중간 저장': 'btn_draft_save',
  '✅ 작업일보 등록 완료': 'btn_final_submit',
  '📋 입력 양식 선택:': 'form_select_label',
  '📱 공정 모바일 원터치 양식': 'form_standard_title',
  '📋 작업일보(반장)': 'form_leader_title',

  '불량유형별': 'sec_defect_type',
  '외관부': 'sec_ext',
  '조인트부': 'sec_joint',
  '후가공부': 'sec_post',
  'LH 불량수': 'sec_lh_defect',
  'RH 불량수': 'sec_rh_defect',
  '시작일': 'filter_start_date',
  '종료일': 'filter_end_date',

  '1. 기본 정보 입력': 'form_basic_info',
  '2. 생산 및 불량 실적': 'form_prod_info',
  '3. 비가동 시간 및 사유': 'form_downtime_info',
  '목표 수량': 'form_target_qty',
  '양품 수량': 'form_good_qty',
  '불량 수량': 'form_defect_qty',
  '비가동 시간 (분)': 'form_downtime_time',
  '비가동 사유': 'form_downtime_reason',
  '특이사항 / 작업 메모': 'form_remarks'
};

// Merge PHRASE_TUPLES into TRANSLATIONS & STRING_TO_KEY_MAP
PHRASE_TUPLES.forEach(([kr, en, th, vi], idx) => {
  const existingKey = STRING_TO_KEY_MAP[kr];
  const key = existingKey || `_p${idx}`;
  if (!existingKey) {
    TRANSLATIONS.ko[key] = kr;
    TRANSLATIONS.en[key] = en;
    TRANSLATIONS.th[key] = th;
    TRANSLATIONS.vi[key] = vi;
    STRING_TO_KEY_MAP[kr] = key;
  } else {
    if (!TRANSLATIONS.ko[key]) TRANSLATIONS.ko[key] = kr;
    if (!TRANSLATIONS.en[key]) TRANSLATIONS.en[key] = en;
    if (!TRANSLATIONS.th[key]) TRANSLATIONS.th[key] = th;
    if (!TRANSLATIONS.vi[key]) TRANSLATIONS.vi[key] = vi;
  }
});

function collapseHangulSpaces(str) {
  return str.replace(/\s+/g, ' ').replace(/([가-힣])\s+(?=[가-힣])/g, '$1');
}

const COLLAPSED_STRING_TO_KEY_MAP = {};
Object.entries(STRING_TO_KEY_MAP).forEach(([kr, key]) => {
  const c = collapseHangulSpaces(kr.trim());
  if (!COLLAPSED_STRING_TO_KEY_MAP[c]) {
    COLLAPSED_STRING_TO_KEY_MAP[c] = key;
  }
});

// Pre-sorted multi-character phrases (>= 2 chars) for safe bounded replacement
const SORTED_PHRASE_KEYS = Object.keys(STRING_TO_KEY_MAP)
  .filter(k => k.length >= 2 && /[가-힣]/.test(k))
  .sort((a, b) => b.length - a.length);

function isHangulCode(c) {
  return (c >= 0xAC00 && c <= 0xD7A3) || (c >= 0x3131 && c <= 0x318E);
}

/**
 * Replaces `phrase` with `replacement` inside `text` ONLY when Hangul syllable
 * boundaries are respected (prevents corrupting words like '초과', '오상민', '제품명').
 */
function replaceBoundedPhrase(text, phrase, replacement) {
  let idx = text.indexOf(phrase);
  if (idx === -1) return text;
  const pLen = phrase.length;
  const startsHangul = isHangulCode(phrase.charCodeAt(0));
  const endsHangul = isHangulCode(phrase.charCodeAt(pLen - 1));

  let result = '';
  let lastIdx = 0;
  while (idx !== -1) {
    const prevOk = !startsHangul || idx === 0 || !isHangulCode(text.charCodeAt(idx - 1));
    const nextOk = !endsHangul || (idx + pLen >= text.length) || !isHangulCode(text.charCodeAt(idx + pLen));
    if (prevOk && nextOk) {
      result += text.slice(lastIdx, idx) + replacement;
      lastIdx = idx + pLen;
      idx = text.indexOf(phrase, lastIdx);
    } else {
      idx = text.indexOf(phrase, idx + 1);
    }
  }
  if (lastIdx === 0) return text;
  return result + text.slice(lastIdx);
}

function isWorkerOptionElement(elem) {
  if (!elem || elem.tagName !== 'OPTION') return false;
  const val = elem.getAttribute('value');
  if (!val) return false; // empty value placeholder like '작업자 선택' should be translated
  const sel = elem.parentElement;
  if (!sel || sel.tagName !== 'SELECT') return false;
  const id = sel.id || '';
  return (
    id === 'workerSelect' ||
    id.startsWith('insp_worker') ||
    sel.classList.contains('worker-select')
  );
}

class I18nManager {
  constructor() {
    const saved = typeof localStorage !== 'undefined'
      ? (localStorage.getItem('mfg_lang_v12') || localStorage.getItem('mes_lang') || 'ko')
      : 'ko';
    this.currentLang = TRANSLATIONS[saved] ? saved : 'ko';
    this.origTextMap = new WeakMap();
    this.origPlaceholderMap = new WeakMap();
    this.origTitleMap = new WeakMap();
    this.autoValuedOptions = new WeakSet();
    this._observer = null;
  }

  registerObserver(obs) {
    this._observer = obs;
  }

  getLang() {
    return this.currentLang;
  }

  setLang(lang, applyNow = false) {
    if (TRANSLATIONS[lang]) {
      this.currentLang = lang;
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('mfg_lang_v12', lang);
        localStorage.setItem('mes_lang', lang);
      }
      if (applyNow) {
        this.applyTranslations();
      }
      return true;
    }
    return false;
  }

  t(key, fallback = '') {
    const langDict = TRANSLATIONS[this.currentLang] || TRANSLATIONS['ko'];
    return langDict[key] || TRANSLATIONS['ko'][key] || fallback || key;
  }

  /**
   * Pure string translator for dynamic UI labels (status, processName, criteria, etc.).
   * Does not mutate data; returns original string when currentLang === 'ko'.
   */
  translateDisplay(rawStr) {
    if (rawStr === null || rawStr === undefined) return '';
    const str = String(rawStr);
    if (this.currentLang === 'ko' || !str.trim()) return str;
    return this.translateString(str);
  }

  translateString(rawText) {
    if (!rawText || this.currentLang === 'ko') return rawText;
    const trimmed = rawText.trim();
    if (!trimmed) return rawText;

    const leadMatch = rawText.match(/^\s*/);
    const trailMatch = rawText.match(/\s*$/);
    const leading = leadMatch ? leadMatch[0] : '';
    const trailing = trailMatch ? trailMatch[0] : '';

    // 1. Direct match
    if (STRING_TO_KEY_MAP[trimmed]) {
      return leading + this.t(STRING_TO_KEY_MAP[trimmed]) + trailing;
    }

    // 2. Normalized space match
    const normalized = trimmed.replace(/\s+/g, ' ');
    if (STRING_TO_KEY_MAP[normalized]) {
      return leading + this.t(STRING_TO_KEY_MAP[normalized]) + trailing;
    }

    // 3. Collapsed Hangul inter-character space match (e.g. '스 코 치' -> '스코치')
    const collapsed = collapseHangulSpaces(normalized);
    if (COLLAPSED_STRING_TO_KEY_MAP[collapsed]) {
      return leading + this.t(COLLAPSED_STRING_TO_KEY_MAP[collapsed]) + trailing;
    }

    // Fast exit if there is no Korean Hangul in the string
    if (!/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(trimmed)) {
      return rawText;
    }

    // 4. Structured dynamic patterns (dates, step counters, units, etc.)
    for (let i = 0; i < DYNAMIC_PATTERNS.length; i++) {
      const pat = DYNAMIC_PATTERNS[i];
      const m = normalized.match(pat.regex);
      if (m) {
        return leading + pat.format(m, this.currentLang, (sub) => this.translateString(sub)) + trailing;
      }
    }

    // 5. Safe bounded phrase replacement (never splits Hangul words or worker names)
    let work = rawText;
    for (let i = 0; i < SORTED_PHRASE_KEYS.length; i++) {
      const krStr = SORTED_PHRASE_KEYS[i];
      if (!work.includes(krStr)) continue;
      const translated = this.t(STRING_TO_KEY_MAP[krStr]);
      if (!translated || translated === krStr || /[가-힣]/.test(translated)) continue;
      work = replaceBoundedPhrase(work, krStr, translated);
      if (!/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(work)) break;
    }

    // 6. Safe inline unit & part-code token replacement (e.g. "1호기", "3호", "V부(L/R)", "150분")
    if (/[가-힣]/.test(work)) {
      work = this._replaceInlineTokens(work);
    }
    return work;
  }

  _replaceInlineTokens(str) {
    const L = this.currentLang;
    let out = str;
    // "1호기" -> Unit #1 / เครื่อง #1 / Máy #1
    out = out.replace(/(\d+)\s*호기(?![가-힣])/g, (_, n) =>
      L === 'en' ? `Unit #${n}` : L === 'th' ? `เครื่อง #${n}` : `Máy #${n}`
    );
    // "3호" -> #3 / เครื่อง 3 / Số 3
    out = out.replace(/(\d+)\s*호(?![가-힣])/g, (_, n) =>
      L === 'en' ? `#${n}` : L === 'th' ? `เครื่อง ${n}` : `Số ${n}`
    );
    // "V부(L/R)", "Q부", "S부/R부" -> V-Part(L/R) / จุด V(L/R) / Vị trí V(L/R)
    out = out.replace(/\b([A-Z])부(?![가-힣])/g, (_, ch) =>
      L === 'en' ? `${ch}-Part` : L === 'th' ? `จุด ${ch}` : `Vị trí ${ch}`
    );
    // Numeric counters & time units when preceded by digits and not followed by Hangul
    out = out.replace(/(\d+)\s*개사(?![가-힣])/g, (_, n) =>
      L === 'en' ? `${n} makers` : L === 'th' ? `${n} บริษัท` : `${n} hãng`
    );
    out = out.replace(/(\d+)\s*차종(?![가-힣])/g, (_, n) =>
      L === 'en' ? `${n} models` : L === 'th' ? `${n} รุ่น` : `${n} dòng xe`
    );
    out = out.replace(/(\d+)\s*대(?![가-힣])/g, (_, n) =>
      L === 'en' ? `${n} units` : L === 'th' ? `${n} เครื่อง` : `${n} máy`
    );
    out = out.replace(/(\d+)\s*건(?![가-힣])/g, (_, n) =>
      L === 'en' ? `${n} cases` : L === 'th' ? `${n} รายการ` : `${n} mục`
    );
    out = out.replace(/(\d+)\s*명(?![가-힣])/g, (_, n) =>
      L === 'en' ? `${n} staff` : L === 'th' ? `${n} คน` : `${n} người`
    );
    out = out.replace(/(\d+)\s*개(?![가-힣])/g, (_, n) =>
      L === 'en' ? `${n} pcs` : L === 'th' ? `${n} รายการ` : `${n} mục`
    );
    out = out.replace(/(\d{1,2})\s*월(?![가-힣])/g, (_, n) =>
      L === 'en' ? `M${n}` : L === 'th' ? `เดือน ${n}` : `Tháng ${n}`
    );
    out = out.replace(/(\d{1,2})\s*일(?![가-힣])/g, (_, n) =>
      L === 'en' ? `D${n}` : L === 'th' ? `วันที่ ${n}` : `Ngày ${n}`
    );
    out = out.replace(/(\d+)\s*분(?![가-힣])/g, (_, n) =>
      L === 'en' ? `${n}m` : L === 'th' ? `${n} นาที` : `${n}p`
    );
    return out;
  }

  _applyDataI18nElement(elem) {
    const key = elem.getAttribute('data-i18n');
    if (!key) return;
    const secNumSpan = elem.querySelector('.sec-num');
    const translatedText = this.t(key);
    if (secNumSpan) {
      let textSpan = elem.querySelector('[data-i18n-label="1"]');
      if (!textSpan) {
        Array.from(elem.childNodes).forEach(ch => {
          if (ch !== secNumSpan) elem.removeChild(ch);
        });
        const doc = elem.ownerDocument || document;
        textSpan = doc.createElement('span');
        textSpan.setAttribute('data-i18n-label', '1');
        elem.appendChild(textSpan);
      }
      const nextLabel = ' ' + translatedText;
      if (textSpan.textContent !== nextLabel) {
        textSpan.textContent = nextLabel;
      }
    } else if (elem.textContent !== translatedText) {
      elem.textContent = translatedText;
    }
  }

  applyTranslations(container = typeof document !== 'undefined' ? document : null) {
    if (!container) return;

    // 1. Explicit data-i18n attributes
    if (container.nodeType === 1 && container.hasAttribute('data-i18n')) {
      this._applyDataI18nElement(container);
    }
    if (container.querySelectorAll) {
      const elements = container.querySelectorAll('[data-i18n]');
      elements.forEach(elem => this._applyDataI18nElement(elem));

      // 2. Explicit data-i18n-placeholder attributes
      const placeholderElements = container.querySelectorAll('[data-i18n-placeholder]');
      placeholderElements.forEach(elem => {
        const key = elem.getAttribute('data-i18n-placeholder');
        if (key) {
          const nextPh = this.t(key, elem.getAttribute('placeholder') || '');
          if (elem.getAttribute('placeholder') !== nextPh) {
            elem.setAttribute('placeholder', nextPh);
          }
        }
      });
    }

    // 3. Reversible recursive DOM text & attribute translation (restores Korean when lang === 'ko')
    this.translateNode(container);

    // Update html lang attribute
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = this.currentLang;
    }

    // Flush self-caused mutation records so MutationObserver does not re-fire
    if (this._observer) {
      this._observer.takeRecords();
    }
  }

  _translateAttr(elem, attrName, weakMap) {
    if (!elem.hasAttribute(attrName)) return;
    if (attrName === 'placeholder' && elem.hasAttribute('data-i18n-placeholder')) return;
    const cur = elem.getAttribute(attrName) || '';
    if (!cur.trim()) return;

    const rec = weakMap.get(elem);
    const orig = (rec && cur === rec.last) ? rec.orig : cur;

    if (this.currentLang === 'ko') {
      if (cur !== orig) elem.setAttribute(attrName, orig);
      if (rec) weakMap.set(elem, { orig, last: orig });
      return;
    }

    const next = this.translateString(orig);
    if (next !== cur) {
      elem.setAttribute(attrName, next);
    }
    if (next !== orig || rec) {
      weakMap.set(elem, { orig, last: next });
    }
  }

  _handleSplitBrHeaderCell(cell) {
    // Handles vertical split headers such as '조인<br>트<br>불량' and '후가<br>공<br>불량'
    const textNodes = [];
    for (let i = 0; i < cell.childNodes.length; i++) {
      const ch = cell.childNodes[i];
      if (ch.nodeType === 3 && (ch.nodeValue.trim() || this.origTextMap.has(ch))) {
        textNodes.push(ch);
      } else if (ch.nodeType === 1 && ch.tagName !== 'BR' && ch.tagName !== 'WBR') {
        return false;
      }
    }
    if (textNodes.length < 2) return false;

    const getOrig = (tn) => {
      const r = this.origTextMap.get(tn);
      return (r && tn.nodeValue === r.last) ? r.orig : tn.nodeValue;
    };

    const o0 = getOrig(textNodes[0]);
    const o1 = getOrig(textNodes[1]);
    const t0 = o0.trim();
    const t1 = o1.trim();

    let combinedKey = null;
    if (t0 === '조인' && t1 === '트') combinedKey = 'proc_join';
    else if (t0 === '후가' && t1 === '공') combinedKey = 'proc_post';
    if (!combinedKey) return false;

    if (this.currentLang === 'ko') {
      textNodes.forEach(tn => {
        const orig = getOrig(tn);
        if (tn.nodeValue !== orig) tn.nodeValue = orig;
        this.origTextMap.set(tn, { orig, last: orig });
      });
      return true;
    }

    const firstWord = this.t(combinedKey);
    textNodes[0].nodeValue = firstWord;
    this.origTextMap.set(textNodes[0], { orig: o0, last: firstWord });

    textNodes[1].nodeValue = '';
    this.origTextMap.set(textNodes[1], { orig: o1, last: '' });

    for (let i = 2; i < textNodes.length; i++) {
      this.translateNode(textNodes[i]);
    }
    return true;
  }

  translateNode(node) {
    if (!node) return;

    if (node.nodeType === 3) { // Node.TEXT_NODE
      const cur = node.nodeValue;
      const rec = this.origTextMap.get(node);
      if ((!cur || !cur.trim()) && !rec) return;

      const orig = (rec && cur === rec.last) ? rec.orig : cur;

      if (this.currentLang === 'ko') {
        if (cur !== orig) {
          node.nodeValue = orig;
        }
        if (rec) {
          this.origTextMap.set(node, { orig, last: orig });
        }
        return;
      }

      const translated = this.translateString(orig);
      if (translated !== cur) {
        node.nodeValue = translated;
      }
      if (translated !== orig || rec) {
        this.origTextMap.set(node, { orig, last: translated });
      }
      return;
    }

    if (node.nodeType === 9 || node.nodeType === 11) { // Document or DocumentFragment
      const children = node.childNodes;
      for (let i = 0; i < children.length; i++) {
        this.translateNode(children[i]);
      }
      return;
    }

    if (node.nodeType === 1) { // Node.ELEMENT_NODE
      const tagName = node.tagName ? node.tagName.toLowerCase() : '';
      if (
        tagName === 'script' ||
        tagName === 'style' ||
        tagName === 'noscript' ||
        tagName === 'code' ||
        tagName === 'svg'
      ) {
        return;
      }

      // Skip language selector dropdown options so native language names remain clear
      if (node.classList && node.classList.contains('lang-select')) {
        return;
      }

      // Skip worker human name <option> entries
      if (tagName === 'option') {
        if (isWorkerOptionElement(node)) {
          return;
        }
        // Preserve original Korean option value if an <option> lacks an explicit value attribute
        if (!node.hasAttribute('value') && this.currentLang !== 'ko') {
          node.setAttribute('value', (node.textContent || '').trim());
          this.autoValuedOptions.add(node);
        } else if (this.currentLang === 'ko' && this.autoValuedOptions.has(node)) {
          node.removeAttribute('value');
          this.autoValuedOptions.delete(node);
        }
      }

      // Translate title tooltip if present
      if (node.hasAttribute('title')) {
        this._translateAttr(node, 'title', this.origTitleMap);
      }

      // Translate placeholder on <input> and <textarea>; never touch textarea value/children
      if (tagName === 'input' || tagName === 'textarea') {
        if (node.hasAttribute('placeholder')) {
          this._translateAttr(node, 'placeholder', this.origPlaceholderMap);
        }
        return;
      }

      // Skip elements already managed by explicit data-i18n
      if (
        node.hasAttribute('data-i18n') ||
        node.hasAttribute('data-i18n-label') ||
        (node.classList && node.classList.contains('sec-num'))
      ) {
        return;
      }

      // Special handling for split <br> vertical table headers
      if ((tagName === 'td' || tagName === 'th') && this._handleSplitBrHeaderCell(node)) {
        return;
      }

      const children = node.childNodes;
      for (let i = 0; i < children.length; i++) {
        this.translateNode(children[i]);
      }
    }
  }
}

export const i18n = new I18nManager();
if (typeof window !== 'undefined') {
  window.i18n = i18n;
}
