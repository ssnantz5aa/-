const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, BorderStyle, VerticalAlign } = require('docx');

const FONT = '맑은 고딕';
const W = [600, 1700, 4138, 1700, 1500];
const TW = 9638;
const bd = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const borders = { top: bd, bottom: bd, left: bd, right: bd };
const t = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 20, bold: o.bold });
const p = (text, o = {}) => new Paragraph({ keepNext: o.keepNext, alignment: o.align, spacing: { before: o.before || 0, after: o.after || 0 }, children: [t(text, o)] });
const mk = (text, w, o = {}) => new TableCell({
  width: { size: w, type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER,
  shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined,
  margins: { top: 50, bottom: 50, left: 80, right: 80 },
  children: (Array.isArray(text) ? text : [text]).map(l => p(l, o)),
});

const ANS = { yn: '□ 가능  □ 불가', have: '□ 있음  □ 없음', place: '□ 교회  □ 외부', w: '' };
let no = 0;
const table = rows => new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: W,
  rows: [
    new TableRow({ tableHeader: true, cantSplit: true, children: ['번호', '구분', '확인 내용', '회신', '비고'].map((h, i) => mk(h, W[i], { fill: 'D9D9D9', bold: true, align: AlignmentType.CENTER })) }),
    ...rows.map(([a, b, c, d]) => new TableRow({ cantSplit: true, children: [
      mk(String(++no), W[0], { align: AlignmentType.CENTER }),
      mk(a, W[1], { align: AlignmentType.CENTER }),
      mk(b, W[2]),
      mk(ANS[c], W[3], { align: AlignmentType.CENTER }),
      mk(d || '', W[4], { size: 18 }),
    ] })),
  ],
});

const S = [
  ['1. 공간', [
    ['전체 모임 장소', '강의식 배치 가능 여부', 'yn'],
    ['수용 인원', '전체 모임 장소 최대 수용 인원', 'w', '약 60~70명 예상'],
    ['과별 모임 장소', ['4곳 준비 가능 여부', '(부장·총무 / 서무 / 목회자선교과 / 통번역과)'], 'yn', '장소별 12~25명'],
    ['장소 위치', '과별 모임 장소 4곳 위치(층, 호실)', 'w'],
    ['짐 보관', '외투 및 짐 보관 장소 마련 가능 여부', 'yn'],
  ]],
  ['2. 음향·영상', [
    ['음향 시설', ['전체 모임 장소 및 과별 모임 장소 4곳 음향 시설 준비 가능 여부', '(장소별 마이크 2개: 진행용, 질의응답용)'], 'yn', '여분 건전지 포함'],
    ['음향 담당자', '당일 음향 담당자 상주 가능 여부', 'yn'],
    ['직접 조작', '상주 불가 시 총회 스텝 직접 조작 가능 여부 및 사용법 사전 안내', 'yn'],
    ['노트북 음향', '노트북 소리(영상) 스피커 출력 가능 여부', 'yn'],
    ['화면', '전체 모임 장소 프로젝터·스크린(또는 TV) 유무', 'have'],
    ['연결 단자', '노트북 연결 단자 종류(HDMI 등)', 'w', '맥북은 C타입 젠더 필요'],
    ['프레젠터', '무선 프레젠터 유무', 'have'],
    ['과별 화면', '과별 모임 장소 화면 설치 가능 여부', 'yn', '필요 여부 확인 중'],
    ['와이파이', '사용 가능 여부 및 접속 정보(이름, 비밀번호)', 'w'],
    ['멀티탭', '멀티탭 준비 가능 여부', 'yn'],
  ]],
  ['3. 비품·접수', [
    ['칠판', '전체 모임 장소 및 과별 모임 장소 칠판, 마커, 지우개 준비 가능 여부', 'yn'],
    ['명패·이름표', '사용 시 준비 가능 여부', 'yn', '사용 여부 추후 공유'],
    ['접수 테이블', '이름표(목걸이) 사용 시 접수 테이블 준비 가능 여부', 'yn', '이름표 결정 후 확정'],
    ['프린터·복사기', '사용 가능 여부 (참고)', 'yn'],
  ]],
  ['4. 주차·교통', [
    ['주차', '주차 가능 대수', 'w', '차량 대수 11/24 이후 전달'],
    ['대체 주차장', '주차 공간 부족 시 이용 가능한 주차장 유무', 'have'],
    ['주소', '교회 주소 및 내비게이션 검색어', 'w'],
    ['대중교통', '평택역에서 교회까지 이동 방법', 'w'],
  ]],
  ['5. 식사·다과', [
    ['식사 장소', '점심 식사 장소', 'place'],
    ['식대', '외부 식사 시 1인당 지참 금액', 'w', '식대 지파 자체 부담'],
    ['식당 위치', '외부 식사 시 식당 위치 및 이동 방법', 'w'],
    ['다과', '다과(생수, 커피·차, 간식) 준비 가능 여부', 'yn', '참석 지파 균등 분담'],
    ['다과 비용', '다과 예상 비용', 'w'],
  ]],
  ['6. 기타', [
    ['난방', '당일 09:00 이전 난방 가동 가능 여부', 'yn'],
    ['셋팅 확인', '12/9(수) 셋팅 완료 후 사진 공유 가능 여부', 'yn', '전체·과별 모임 장소, 짐 보관 장소'],
  ]],
];

const children = [p('12지파 해외선교부 모임 협조 요청 사항', { size: 30, bold: true, align: AlignmentType.CENTER, after: 300 })];
for (const [h, rows] of S) children.push(p(h, { bold: true, size: 22, before: 240, after: 80, keepNext: true }), table(rows));

const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: 20 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log('done'); });
