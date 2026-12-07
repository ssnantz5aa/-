const fs = require('fs');
const d = require('docx');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, BorderStyle, HeadingLevel, VerticalAlign } = d;

const FONT = 'Malgun Gothic';
const W = [600, 1800, 4238, 1200, 1800]; // sum 9638
const TW = W.reduce((a, b) => a + b, 0);
const border = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const borders = { top: border, bottom: border, left: border, right: border };

const t = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 19, bold: o.bold, color: o.color });
const p = (text, o = {}) => new Paragraph({ alignment: o.align, spacing: { before: o.before || 0, after: o.after || 0 }, children: Array.isArray(text) ? text : [t(text, o)] });

function cell(content, i, o = {}) {
  const lines = Array.isArray(content) ? content : [content];
  return new TableCell({
    width: { size: W[i], type: WidthType.DXA },
    borders,
    verticalAlign: VerticalAlign.CENTER,
    shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined,
    margins: { top: 60, bottom: 60, left: 90, right: 90 },
    children: lines.map(l => p(l, { bold: o.bold, align: o.align, color: o.color, size: o.size })),
  });
}

const HEAD = ['확인', '항목', '세부 내용', '담당', '비고'];
function section(rows) {
  return new Table({
    width: { size: TW, type: WidthType.DXA },
    columnWidths: W,
    rows: [
      new TableRow({ tableHeader: true, children: HEAD.map((h, i) => cell(h, i, { fill: 'D9D9D9', bold: true, color: '000000', align: AlignmentType.CENTER })) }),
      ...rows.map(r => new TableRow({ cantSplit: true, children: [
        cell('☐', 0, { align: AlignmentType.CENTER, size: 22 }),
        cell(r[0], 1, { bold: true }),
        cell(r[1], 2),
        cell(r[2] || '', 3, { align: AlignmentType.CENTER }),
        cell(r[3] || '', 4, {}),
      ] })),
    ],
  });
}

const h1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [t(text, { size: 24, bold: true, color: '000000' })] });

// ---------- content ----------
const info = [
  ['일시', '신 43(2026). 12. 10.(목) 10:30 ~ 16:30'],
  ['장소', '요한지파 평택교회'],
  ['대상', '지파 해외선교부장, 총무, 서무, 목회자선교과장, 통번역과장 (지교회 해당 없음)'],
  ['평택교회 담당', '평택교회 총무'],
  ['셋팅', '평택교회 전담 (총회는 요청·점검)'],
  ['소통 창구', '단톡방 개설 완료'],
  ['참석 인원', '11/24(화) 참석·불참자 확정 예정'],
  ['촬영', '총회 스텝 (송나예, 김선림)'],
  ['식대·교통비', '지파 자체 해결'],
];
const infoTable = new Table({
  width: { size: TW, type: WidthType.DXA },
  columnWidths: [2000, 7638],
  rows: info.map(([k, v]) => new TableRow({ children: [
    new TableCell({ width: { size: 2000, type: WidthType.DXA }, borders, shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'D9D9D9' }, margins: { top: 60, bottom: 60, left: 90, right: 90 }, children: [p(k, { bold: true })] }),
    new TableCell({ width: { size: 7638, type: WidthType.DXA }, borders, margins: { top: 60, bottom: 60, left: 90, right: 90 }, children: [p(v)] }),
  ] })),
});

// [항목, 세부, 담당, 비고, 미결여부]
const s1 = [
  ['전체 모임 장소', ['강의식 배치 (테이블 없음)', '지파별 앉을 구역 구분', '수용 인원 확인'], '평택', '인원은 11/24 이후 전달', false],
  ['과별 모임 장소 4곳', ['① 부장·총무', '② 서무', '③ 목회자선교과', '④ 통번역과'], '평택', '', false],
  ['과별 모임 장소 위치 공유', ['각 과별 모임 장소가 어느 층, 어느 방인지 위치 공유 요청'], '평택', '', false],
  ['짐 보관 장소', ['외투, 짐 보관 공간'], '평택', '', false],
];
const s2 = [
  ['마이크·음향 (방마다)', ['전체 모임 장소 + 과별 모임 장소 4곳, 방마다 음향 시설', '마이크 2개씩: 진행용 1, 질의응답용 1', '여분 건전지'], '평택', '', false],
  ['음향 담당자', ['당일 상주 가능 여부', '상주가 어려우면 총회가 직접 조작 가능한지 (사용법 공유)'], '평택', '', false],
  ['노트북 소리', ['노트북 소리(영상)를 스피커로 출력 가능한지'], '평택', '', false],
  ['화면 (전체 모임 장소)', ['프로젝터 또는 TV, 스크린', 'HDMI 연결 단자 (맥북은 C타입 젠더)', '무선 프레젠터'], '평택', '', false],
  ['화면 (과별 모임 장소)', ['과별 모임 장소마다 화면이 필요한지'], '총회', '파악 중', true],
  ['와이파이·전원', ['와이파이 이름과 비밀번호', '멀티탭'], '평택', '', false],
];
const s3 = [
  ['칠판', ['칠판 또는 화이트보드, 마커, 지우개 (전체 모임 장소 + 과별 모임 장소)'], '평택', '', false],
  ['명패 또는 이름표', ['명패와 이름표 중 무엇을 쓸지 결정'], '총회', '결정 필요', true],
  ['접수 테이블', ['이름표(목걸이)를 사용하기로 하면 접수 테이블이 필요'], '총회/평택', '이름표 결정 후', true],
  ['문서 작업 (참고)', ['당일 쓸 일은 없지만 프린터, 복사기 위치는 알아두기'], '평택', '참고용', false],
];
const s4 = [
  ['주차 (현재 정보만)', ['주차 가능 대수', '주차장이 모자랄 때 대체 주차장이 있는지', '정확한 대수는 인원 확정(11/24) 후 다시 협의'], '평택', '', false],
  ['위치 안내', ['주소, 네비 검색어', '대중교통으로 오는 방법 (평택역 기준)'], '평택', '', false],
];
const s5 = [
  ['식사 장소', ['교회 안에서 먹는지, 외부 식당인지 확인'], '평택', '확인 필요', true],
  ['외부일 경우', ['1인당 지참 금액', '식당 위치와 이동 방법'], '평택', '', false],
  ['식대', ['지파 자체 해결 (지파별 정산)'], '각 지파', '', false],
  ['다과', ['생수, 커피와 차, 간식', '비용은 참석 지파가 N분의 1로 공동 부담'], '참석 지파 공동', '분담 금액 산정', false],
];
const s6 = [
  ['촬영', ['행사 사진과 단체 사진'], '총회 스텝', '송나예, 김선림', false],
  ['난방', ['12월이므로 09:00 전에 난방 가동 요청'], '평택', '', false],
  ['일정표', ['세부 시간표는 추후 확정 후 공유'], '총회', '추후', true],
];
const s8 = [
  ['발표 자료 (PPT)', ['전체 모임 및 과별 발표 자료 준비'], '총회 해외선교부', '12/3(목)까지', false],
  ['분과별 회의 내용·목표', ['분과별 회의 내용 정리 및 목표 설정'], '총회 해외선교부', '12/3(목)까지', false],
  ['부서 운영 계획', ['부서 운영 계획 수립', '(회의록 및 추가 필요 사항 포함)'], '총회 해외선교부', '12/3(목)까지', false],
  ['회의록 양식', ['공통 회의록 양식 공유'], '총회', '', false],
  ['전체 모임 기록', ['전체 모임 회의록 작성'], '서무', '', false],
  ['과별 모임 기록', ['과별 서기 지정 후 회의록 작성'], '과별 서기', '', false],
  ['부총서 안건', ['교회 운영 평가지표 공유'], '총회', '추가 안건 추후', false],
];
const s7 = [
  ['11/20 (금)', ['단톡방에 요청 사항 전달 (1~5번 항목)'], '총회', '', false],
  ['11/24 (화)', ['참석자·불참자 확정', '평택교회에 인원 전달 → 주차, 식사, 다과 분담 금액 재확인'], '총회', '', false],
  ['11/26 (목)', ['평택교회 회신 확인: 식사 장소, 음향 담당, 과별 모임 장소 위치, 주차', '명패·이름표, 과별 모임 장소 화면 여부 결정'], '총회', '', false],
  ['12/3 (목)', ['총회 해외선교부 준비 완료: 발표 자료, 분과별 회의 내용·목표, 부서 운영 계획'], '총회', '', false],
  ['12/3 (목) 전후', ['마이크·화면·노트북 소리 테스트, 와이파이, 주차장'], '총회', '', false],
  ['일정표 확정 후', ['일정표 평택교회에 공유'], '총회', '', false],
  ['12/9 (수)', ['셋팅 완료 사진 받기 (전체 모임 장소, 과별 모임 장소, 짐 보관 장소)', '난방, 담당 출근 시각'], '총회', '', false],
  ['12/10 (목)', ['현장 최종 점검 (이 체크리스트 기준)'], '총회', '', false],
  ['행사 후', ['평택교회 감사 인사, 다과비 정산, 분실물 확인'], '총회', '', false],
];

const pending = [
  '참석 인원 (11/24 확정)',
  '식사 장소: 교회 안 / 외부 (외부면 1인당 지참 금액)',
  '과별 모임 장소 화면 필요 여부',
  '명패 또는 이름표 (이름표면 접수 테이블 필요)',
  '음향: 담당자 상주 / 총회 직접 조작',
  '일정표',
];

const children = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [t('12지파 해외선교부 모임 준비 체크리스트', { size: 34, bold: true, color: '000000' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: '000000', space: 6 } }, children: [t('총회 해외선교부 · 평택교회 협조', { size: 20, color: '000000' })] }),
  h1('기본 정보'), infoTable,
  h1('결정이 필요한 사항'),
  ...pending.map(x => new Paragraph({ spacing: { after: 40 }, children: [t('☐  ' + x, { size: 20 })] })),
  h1('1. 공간'), section(s1),
  h1('2. 음향·영상'), section(s2),
  h1('3. 비품·접수'), section(s3),
  h1('4. 주차·교통'), section(s4),
  h1('5. 식사·다과'), section(s5),
  h1('6. 기타'), section(s6),
  h1('7. 총회 준비 사항'), section(s8),
  h1('8. 점검 일정'), section(s7),
];

const doc = new Document({
  styles: {
    default: { document: { run: { font: FONT, size: 19 } } },
    paragraphStyles: [{ id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
      run: { font: FONT, size: 24, bold: true, color: '000000' }, paragraph: { spacing: { before: 280, after: 100 }, keepNext: true, outlineLevel: 0 } }],
  },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children }],
});

Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log('done'); });
