const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, BorderStyle, VerticalAlign } = require('docx');
const FONT = '맑은 고딕', TW = 9638;
const bd = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const borders = { top: bd, bottom: bd, left: bd, right: bd };
const t = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 19, bold: o.bold });
const p = (text, o = {}) => new Paragraph({ keepNext: o.keepNext, alignment: o.align, indent: o.indent ? { left: o.indent, hanging: o.hanging || 0 } : undefined, spacing: { before: o.before || 0, after: o.after || 0 }, children: [t(text, o)] });
const cell = (text, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER,
  shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined, margins: { top: 40, bottom: 40, left: 80, right: 80 },
  children: (Array.isArray(text) ? text : [text]).map(l => p(l, o)) });
const table = (widths, head, rows, o = {}) => new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: widths, rows: [
  new TableRow({ tableHeader: true, cantSplit: true, children: head.map((h, i) => cell(h, widths[i], { fill: 'D9D9D9', bold: true, align: AlignmentType.CENTER })) }),
  ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], { align: (o.center || []).includes(i) ? AlignmentType.CENTER : undefined, bold: (o.bold || []).includes(i) })) })) ] });
const h = s => p(s, { bold: true, size: 22, before: 220, after: 80, keepNext: true });
const li = s => p('- ' + s, { indent: 220, hanging: 160, after: 20 });

const children = [
  p('12지파 해외선교부 워크숍 인수인계', { size: 30, bold: true, align: AlignmentType.CENTER, after: 40 }),
  p('작성일: 2026. 12. 7.(월)', { size: 18, align: AlignmentType.CENTER, after: 200 }),

  h('1. 행사 개요'),
  table([1800, 7838], ['구분', '내용'], [
    ['행사명', '12지파 해외선교부 워크숍 (현수막: 신 44년 도약을 위한 12지파 해외선교부 연말 결산 워크숍)'],
    ['일시', '신 43(2026). 12. 10.(목) 10:30 ~ 16:30'],
    ['장소', '요한지파 평택교회 (전체 모임·공간 1: 소성전)'],
    ['대상', '지파 해외선교부장, 총무, 서무, 목회자선교과장, 통번역과장'],
    ['인원', '55명 (전체 모임 54명, 과별 모임 54명) · 복장 세미정장'],
    ['식대·교통비', '지파 자체 해결'],
    ['역할', '세팅은 요한지파(평택교회)가 모두 하고, 총회는 요청·점검'],
  ], { bold: [0] }),

  h('2. 담당자·소통 창구'),
  table([2400, 2400, 4838], ['소속', '이름', '역할'], [
    ['총회 해외선교부', '박근영 부장', '최종 결정, 공문 문의처'],
    ['총회 해외선교부', '송나예 기획과장', '요한지파와 단톡방 소통 담당, 당일 총회 스텝'],
    ['요한지파 해외선교부', '김선림 재정과장', '요한 측 실무 담당 (평택교회와 소통), 당일 스텝'],
    ['요한지파 해외선교부', '홍혜정 부장(대리)', '요한 측 책임'],
  ], { center: [0, 1] }),
  p('※ 소통은 단톡방에서 진행. 참석자 연락처·차량은 「참석자 차량 파악」 엑셀 참고', { size: 17, before: 60 }),

  h('3. 일정'),
  table([1900, 2600, 5138], ['시간', '내용', '장소·비고'], [
    ['09:30 ~', '대기실 오픈', '총회 부장 + 12지파 부장 13명, 다과 없음 (박근영 부장 30분 먼저 도착)'],
    ['10:30 ~ 12:00', '전체 모임', '소성전 54명, 좌식책상 교육형 7×8, 녹화'],
    ['12:00 ~ 13:00', '단체 사진 → 점심', '사진 1회 후 도시락, 그동안 소성전 ㄷ자로 재배치'],
    ['13:00 ~ 14:30', '과별 모임 1부', '공간 1 31명(부장·총무·서무), 공간 3 12명(목선), 공간 4 10명(통번역)'],
    ['14:30 ~ 16:20', '과별 모임 2부', '공간 1 18명(부장·총무), 공간 2 13명(서무), 공간 3 13명, 공간 4 10명'],
    ['16:20 ~ 16:30', '마무리', '소성전 54명'],
  ], { center: [0] }),
  p('※ 김범현(시몬 목선과장) 15:00 도착, 홍서연(요한 통번역과장) 점심 후 조퇴', { size: 17, before: 60 }),

  h('4. 확정된 사항'),
  li('참석: 55명. 추가 인원 최대한(요한 목선과장), 김범현(시몬 목선과장). 요한 홍혜정은 부장 대리로 부장 자리, 전윤정은 총무'),
  li('총무가 목선 모임으로 가는 지파: 안드레, 빌립, 마태, 맛디아, 서울야고보, 도마 (6명)'),
  li('공간 1 명단: 부장·총무 18명 (총회 박근영·송나예, 요한 김선림 포함) + 1부 서무 13명'),
  li('공간별 장비: 공간 1·2는 마이크와 노트북 음향 필요, 목선과는 마이크 있으면 좋음, 통번역과는 노트북 음향 있으면 좋음. 화면은 전체 모임·공간 1·공간 2 전자칠판, 공간 3·4 TV'),
  li('현수막 문구 확정 (날짜·장소 포함, 깔끔한 디자인)'),
  li('전자칠판: 시작 전 대기화면은 요한이 준비, 발표 PPT는 총회가 미리 전달'),
  li('이름표: 참석자 전원, 지파·직책·이름, 지파 색깔별 구분. 공간 1은 명패'),
  li('촬영: 전체 모임 녹화, 1부 직후 단체 사진 1회'),
  li('의전·사회자·찬양인도 없음'),
  li('점심: 도시락 (외부 식당은 연락이 닿지 않아 도시락으로 결정)'),
  li('차량 12대 (대형 스타리아 2, 카니발 3). 차량 없음: 안드레, 시몬, 바돌로매, 마태 3명'),

  h('5. 남은 일'),
  table([600, 4400, 1600, 3038], ['확인', '할 일', '담당', '비고'], [
    ['☐', '현수막 설치 위치 회신 (요한 추천: 천장 중간)', '총회', '부장님 확인 후 단톡방 회신'],
    ['☐', '현수막 시안 받으면 부장님께 확인', '송나예', ''],
    ['☐', '전체 모임 발표 PPT를 요한에 미리 전달', '총회', '12/9 구동 확인용'],
    ['☐', '부장·총무·서무 모임 안건: 교회 운영 평가지표(대외 평가지표) 발표 자료', '총회', ''],
    ['☐', '분과별 회의 내용·목표, 부서 운영 계획 (기한 12/3) 완료 여부 확인', '총회', ''],
    ['☐', '공통 회의록 양식 공유, 과별 서기 지정', '총회', '전체 모임 기록은 서무'],
    ['☐', '다과비 산출, 지파별 분담금 안내', '총회', '요한에 예상 비용 요청'],
    ['☐', '12/9(수) 세팅 사진 보고 받기 (모든 공간, PPT 구동 포함)', '송나예', ''],
    ['☐', '전체 모임 노트북 음향 필요 여부 확인', '총회', '문서에는 필요로 표시'],
    ['☐', '브리핑·슬라이드 링크 공유 설정 후 요한에 전달', '송나예', '현재 비공개'],
  ], { center: [0, 2] }),

  h('6. 파일'),
  table([3800, 5838], ['파일', '내용'], [
    ['요한지파_해외선교부_준비사항.docx', '요한 전달용 최신본 (참석 현황, 일정, 공간별 준비, 정해진 사항, 차량, 배치도)'],
    ['요한지파_브리핑.pdf', '요한 브리핑 PDF (HTML과 같은 내용)'],
    ['요한 브리핑 HTML', 'claude.ai/artifact/UJWAwofSAWMffHAKTWVezd'],
    ['모션 슬라이드 HTML', 'claude.ai/artifact/LEfo7LTXSGQpbV9EfNa2gE'],
    ['참석자 차량 파악 엑셀', '참석자 55명 연락처·차량 (요한 작성)'],
    ['12지파_해외선교부모임_체크리스트.docx', '총회 내부 체크리스트 (초기본, 최신 내용 미반영)'],
    ['평택교회_협조요청_체크리스트.docx', '평택교회 질문지 (초기본, 최신 내용 미반영)'],
  ]),
  p('※ 체크리스트 2개는 초기 버전이라 인원·배치가 다름. 최신 기준은 준비사항 워드와 브리핑', { size: 17, before: 60 }),
];

const doc = new Document({ styles: { default: { document: { run: { font: FONT, size: 19 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1134, right: 1134 } } }, children }] });
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log('done'); });
