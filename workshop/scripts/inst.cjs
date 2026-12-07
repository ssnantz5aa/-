const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, BorderStyle, VerticalAlign, ImageRun, PageBreak } = require('docx');

const FONT = '맑은 고딕';
const R = require('path').resolve(__dirname, '../..'); // repo root
const TW = 9638;
const bd = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const borders = { top: bd, bottom: bd, left: bd, right: bd };
const t = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 19, bold: o.bold });
const p = (text, o = {}) => new Paragraph({ keepNext: o.keepNext, alignment: o.align, indent: o.indent ? { left: o.indent, hanging: o.hanging || 0 } : undefined, spacing: { before: o.before || 0, after: o.after || 0 }, children: [t(text, o)] });
const cell = (text, w, o = {}) => new TableCell({
  width: { size: w, type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER,
  shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined,
  margins: { top: 40, bottom: 40, left: 70, right: 70 },
  children: (Array.isArray(text) ? text : [text]).map(l => p(l, o)),
});
function table(widths, head, rows, o = {}) {
  return new Table({
    width: { size: TW, type: WidthType.DXA }, columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: head.map((h, i) => cell(h, widths[i], { fill: 'D9D9D9', bold: true, align: AlignmentType.CENTER })) }),
      ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], {
        align: (o.center || []).includes(i) ? AlignmentType.CENTER : undefined,
        bold: (o.bold || []).includes(i),
        fill: (o.bold || []).includes(i) ? 'F2F2F2' : undefined,
      })) })),
    ],
  });
}
const img = (f, w, hh, maxW, lim0) => { const sc = Math.min(maxW / w, 1); const H = Math.round(hh * sc), W = Math.round(w * sc);
  const lim = lim0 || 380; const k = H > lim ? lim / H : 1;
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 100 }, children: [new ImageRun({ type: f.endsWith('png') ? 'png' : 'jpg', data: fs.readFileSync(f.startsWith('/') ? f : __dirname + '/' + f), transformation: { width: Math.round(W * k), height: Math.round(H * k) } })] }); };
const h = s => p(s, { bold: true, size: 21, before: 200, after: 70, keepNext: true });
const li = s => p('- ' + s, { indent: 220, hanging: 160, after: 20 });

const children = [
  p('12지파 해외선교부 모임 준비 사항', { size: 30, bold: true, align: AlignmentType.CENTER, after: 40 }),
  p('요한지파 해외선교부', { size: 20, align: AlignmentType.CENTER, after: 200 }),

  h('1. 개요'),
  li('일시: 신 43(2026). 12. 10.(목) 10:30 ~ 16:30'),
  li('장소: 요한지파 평택교회'),
  li('인원: 55명 (전체 모임 54명, 과별 모임 54명)'),
  li('복장: 세미정장'),

  h('2. 지파별 참석 현황 (총 55명)'),
  table([1205, 1205, 1205, 1205, 1205, 1205, 1204, 1204], ['지파', '부장', '총무', '서무', '목선과장', '통번역과장', '기타', '계'], [
    ['총회', '박근영', '', '이연희', '이수진', '김꽃별, 이연주(서기)', '송나예', '6'],
    ['요한', '홍혜정', '전윤정', '류기원', '최대한', '홍서연', '김선림', '6'],
    ['베드로', '민경', '김종대', '정혜련', '김경렬', '박선영', '', '5'],
    ['부산야고보', '김현지', '홍미란', '조석현', '김종훈', '강동균', '', '5'],
    ['안드레', '이재인', '목선 모임', '허보윤', '박선경(총무)', '불참', '', '3'],
    ['다대오', '오채린', '불참', '송현아', '홍진영', '박지수', '', '4'],
    ['빌립', '김경환', '목선 모임', '이세은', '이건호(총무)', '불참', '', '3'],
    ['시몬', '김민주', '불참', '김지원', '김범현', '김지현', '', '4'],
    ['바돌로매', '지도방문', '정효영', '유태현', '김다은', '박선하', '', '4'],
    ['마태', '이정미', '목선 모임', '이선아', '주예현(총무)', '김규리', '', '4'],
    ['맛디아', '박종열', '목선 모임', '김명옥', '최원석(총무)', '성예은', '', '4'],
    ['서울야고보', '김대중', '목선 모임', '박춘연', '김영희(총무)', '장춘화', '', '4'],
    ['도마', '이상대', '목선 모임', '강하니', '박재경(총무)', '불참', '', '3'],
    ['합계', '12', '4', '13', '13', '11', '2', '55'],
  ], { center: [0, 1, 2, 3, 4, 5, 6, 7] }),
  p('※ 특이사항', { bold: true, before: 80, after: 20, keepNext: true }),
  li('추가 인원: 요한 목선과장 최대한, 시몬 목선과장 김범현'),
  li('요한 통번역과장 홍서연: 전체 모임만 참석 (점심 후 조퇴)'),
  li('시몬 목선과장 김범현: 15:00 도착 (오전 전체 모임 불참, 2부 목선 모임부터 참석)'),
  li('요한 홍혜정: 부장 대리로 부장 자리 참석'),
  li('총회 기획과장 송나예, 요한 재정과장 김선림(스텝): 부장·총무 모임(공간 1) 참석'),
  li('빌립·마태·도마·안드레·맛디아·서울야고보 총무는 목선 모임 참석'),
  li('빌립 서무 이세은은 목선과장 겸직, 서무 모임 참석'),

  h('3. 일정'),
  table([2000, 3000, 4638], ['시간', '내용', '장소'], [
    ['09:30 ~', '대기실 오픈', '대기실 (총회 부장 + 12지파 부장 13명, 다과 없음)'],
    ['10:30 ~ 12:00', '전체 모임 (녹화)', '소성전 (54명), 좌식책상 교육형'],
    ['12:00 ~ 13:00', '단체 사진 → 점심', '도시락, 그동안 소성전 ㄷ자로 재배치'],
    ['13:00 ~ 14:30', '과별 모임 1부', '공간 1 (31명), 공간 3 (12명), 공간 4 (10명)'],
    ['14:30 ~ 16:20', '과별 모임 2부', '공간 1 (18명), 공간 2 (13명), 공간 3 (13명), 공간 4 (10명)'],
    ['16:20 ~ 16:30', '마무리', '소성전 (54명)'],
  ], { center: [0] }),

  h('4. 공간별 준비'),
  table([1638, 1600, 1600, 1600, 1600, 1600], ['구분', '전체 모임 (소성전)', '공간 1 (소성전)', '공간 2', '공간 3', '공간 4'], [
    ['용도', '전체 모임', '부장·총무 (1부 서무 포함)', '서무 (2부)', '목회자선교과', '통번역과'],
    ['최대 인원', '54명', '31명', '13명', '13명', '10명'],
    ['책상·의자', '좌식책상', '입식 ㄷ자', '○', '○', '○'],
    ['화면', '전자칠판', '전자칠판', '전자칠판', 'TV', 'TV'],
    ['마이크', '○', '○', '○', '△', ''],
    ['노트북 음향', '○', '○', '○', '', '△'],
    ['녹화', '○', '', '', '', ''],
    ['현수막', '○', '', '', '', ''],
    ['명패', '', '○', '', '', ''],
  ], { center: [1, 2, 3, 4, 5], bold: [0] }),
  p('※ ○ 필요, △ 있으면 좋음. 공간 1은 점심시간에 소성전을 ㄷ자로 재배치, 공간 2는 TV 대신 전자칠판', { size: 17, before: 60 }),

  h('5. 단톡방에서 정해진 사항'),
  li('대기실: 총회 부장 포함 12지파 부장 13명, 09:30(1시간 전)부터 오픈, 다과 없음'),
  li('현수막 문구: 신 44년 도약을 위한 12지파 해외선교부 연말 결산 워크숍 (날짜·장소 포함, 깔끔한 디자인, 시안 나오면 총회 확인)'),
  li('현수막 위치: 천장 중간 추천 (녹화 카메라를 가리지 않도록), 총회 확인 중'),
  li('전자칠판: 시작 전 대기화면 준비, 발표 PPT는 총회가 미리 전달, 12/9 구동 확인'),
  li('이름표: 참석자 전원, 지파·직책·이름, 지파 색깔별 구분'),
  li('촬영: 전체 모임 녹화, 1부 끝난 직후 단체 사진 1회'),
  li('의전·사회자·찬양인도: 모두 없음'),
  li('점심: 도시락 (본도시락 등), 먹는 동안 소성전 ㄷ자 재배치'),

  h('6. 공통 준비'),
  li('짐(외투) 보관 장소 마련'),
  li('음향: 당일 담당자 상주, 불가 시 총회 스텝에게 사용법 사전 안내'),
  li('노트북 연결 단자 확인, 노트북 소리 출력 확인'),
  li('와이파이 접속 정보, 멀티탭 준비'),
  li('당일 09:00 이전 난방 가동'),
  li('녹화 장비 및 담당자 지정'),
  li('공간 1 명패 준비'),

  li('점심 도시락 수량, 배식 장소, 1인당 금액 확인'),
  li('다과(생수, 커피·차, 간식) 예상 비용 산출 (분담금 책정에 사용)'),

  new Paragraph({ children: [new PageBreak()] }),
  h('7. 차량 (총 12대)'),
  table([1500, 1500, 1700, 1300, 3638], ['지파', '차종', '차량번호', '인원', '비고'], [
    ['총회', '스포티지', '159어8513', '1', '박근영'],
    ['총회', '티볼리에어', '21소2661', '2', '송나예, 김꽃별'],
    ['총회·요한', '스타리아', '711주6360', '8', '총회 3명, 요한 5명'],
    ['요한', 'K8', '163로7604', '1', '최대한'],
    ['베드로', '카니발', '04거3170', '5', ''],
    ['부산야고보', '스타리아', '183거7467', '5', '운전자 별도, 따로 대기'],
    ['다대오', 'K5', '42로6369', '4', ''],
    ['빌립', '팰리세이드', '341부9950', '3', ''],
    ['마태', '코나', '235로5919', '1', '이정미 (나머지 3명 차량 없음)'],
    ['맛디아', '카니발', '163구7154', '4', ''],
    ['서울야고보', '카니발', '110라7789', '4', ''],
    ['도마', '셀토스', '284두9444', '3', ''],
  ], { center: [0, 1, 2, 3] }),
  p('※ 차량 없음: 안드레(3명), 시몬(4명), 바돌로매(4명), 마태(3명)', { size: 17, before: 60 }),
  p('※ 대형 차량(스타리아 2대, 카니발 3대) 주차 공간 확인', { size: 17 }),

  h('8. 보고'),
  li('준비가 모두 끝나면 완료 보고'),
  li('12/9(수) 모든 공간 세팅 후 사진을 찍어 보고 (전자칠판 PPT 구동 확인 포함)'),

  new Paragraph({ children: [new PageBreak()] }),
  p('[별첨] 소성전 자리 배치도', { size: 26, bold: true, after: 120 }),
  h('① 전체 모임 · 54명'),
  li('좌식책상, 교육형 배치 (7 × 8), 지파 색깔별, 총회 부장 박근영은 맨 뒤 자리'),
  img(R + '/img/hall.jpg', 1280, 960, 560, 270),
  img(R + '/img/hall-seats.png', 1984, 1436, 640, 470),
  new Paragraph({ children: [new PageBreak()] }),
  h('② 과별 모임 1부 (공간 1) · 31명'),
  li('입식책상, 의자(플라스틱), ㄷ자형 배치'),
  img(R + '/img/room1-photo.jpg', 2000, 1333, 560, 260),
  img(R + '/img/room1-plan.png', 1984, 1224, 640, 420),
  new Paragraph({ children: [new PageBreak()] }),
  h('③ 과별 모임 2부 (공간 1) · 18명'),
  li('입식테이블, 의자(플라스틱), ㄷ자형 배치 (서무 13명 이동 후 남은 18명은 자리 그대로)'),
  img(R + '/img/room2-photo.jpg', 2000, 1333, 560, 260),
  img(R + '/img/room2-plan.png', 1984, 1224, 640, 420),
];

const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: 19 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1134, right: 1134 } } }, children }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log('done'); });
