// 문제 데이터: 카테고리별 20문제 x 4카테고리 = 총 80문제
const QUESTIONS = [
  // ===== 한국사 (20) =====
  { id: 1, category: "한국사", difficulty: "easy", question: "조선을 건국한 왕은?", options: ["이성계", "왕건", "이방원", "세종"], correctAnswer: 0, explanation: "이성계는 1392년 조선을 건국했습니다." },
  { id: 2, category: "한국사", difficulty: "easy", question: "고려를 건국한 인물은?", options: ["왕건", "이성계", "궁예", "견훤"], correctAnswer: 0, explanation: "왕건은 918년 고려를 건국했습니다." },
  { id: 3, category: "한국사", difficulty: "easy", question: "훈민정음을 창제한 왕은?", options: ["세종대왕", "태종", "정조", "영조"], correctAnswer: 0, explanation: "세종대왕은 1443년 훈민정음을 창제했습니다." },
  { id: 4, category: "한국사", difficulty: "medium", question: "임진왜란이 발발한 연도는?", options: ["1592년", "1598년", "1636년", "1876년"], correctAnswer: 0, explanation: "임진왜란은 1592년 일본의 침략으로 시작되었습니다." },
  { id: 5, category: "한국사", difficulty: "medium", question: "1919년 대한민국 임시정부가 수립된 도시는?", options: ["상하이", "베이징", "도쿄", "충칭"], correctAnswer: 0, explanation: "대한민국 임시정부는 1919년 중국 상하이에서 수립되었습니다." },
  { id: 6, category: "한국사", difficulty: "medium", question: "신라의 삼국 통일을 완성한 왕은?", options: ["문무왕", "태종무열왕", "진흥왕", "선덕여왕"], correctAnswer: 0, explanation: "문무왕은 676년 삼국 통일을 완성했습니다." },
  { id: 7, category: "한국사", difficulty: "easy", question: "임진왜란 당시 거북선으로 왜군을 물리친 조선의 장군은?", options: ["이순신", "권율", "김시민", "곽재우"], correctAnswer: 0, explanation: "이순신 장군은 거북선을 활용해 여러 해전에서 승리했습니다." },
  { id: 8, category: "한국사", difficulty: "medium", question: "1948년 수립된 대한민국 정부의 초대 대통령은?", options: ["이승만", "김구", "여운형", "박정희"], correctAnswer: 0, explanation: "이승만은 1948년 대한민국 초대 대통령으로 취임했습니다." },
  { id: 9, category: "한국사", difficulty: "easy", question: "고구려를 세운 인물은?", options: ["주몽", "온조", "박혁거세", "김수로"], correctAnswer: 0, explanation: "주몽(동명성왕)은 고구려를 건국했습니다." },
  { id: 10, category: "한국사", difficulty: "hard", question: "1637년 병자호란 당시 조선 왕이 항복한 장소는?", options: ["남한산성", "강화도", "한양", "평양"], correctAnswer: 0, explanation: "인조는 남한산성에서 항전하다 청에 항복했습니다." },
  { id: 41, category: "한국사", difficulty: "medium", question: "고종이 대한제국의 수립을 선포한 연도는?", options: ["1897년", "1905년", "1910년", "1919년"], correctAnswer: 0, explanation: "고종은 1897년 대한제국을 선포하고 황제로 즉위했습니다." },
  { id: 43, category: "한국사", difficulty: "easy", question: "백제를 건국한 인물은?", options: ["온조", "주몽", "박혁거세", "김수로"], correctAnswer: 0, explanation: "『삼국사기』에 따르면 온조는 기원전 18년 백제를 건국했습니다." },
  { id: 44, category: "한국사", difficulty: "medium", question: "조선 후기 붕당 간의 갈등을 완화하기 위해 탕평책을 처음 실시한 왕은?", options: ["영조", "정조", "숙종", "순조"], correctAnswer: 0, explanation: "영조는 1725년경 탕평책을 처음 실시했으며, 이후 정조가 이를 계승·발전시켰습니다." },
  { id: 45, category: "한국사", difficulty: "medium", question: "동학농민운동을 계기로 조선 정부가 추진한 근대적 개혁의 이름은?", options: ["갑오개혁", "을미개혁", "갑신정변", "임오군란"], correctAnswer: 0, explanation: "갑오개혁은 1894년 동학농민운동을 배경으로 시작된 근대적 제도 개혁입니다." },
  { id: 46, category: "한국사", difficulty: "easy", question: "일제강점기에 전국적으로 일어난 3·1운동이 시작된 연도는?", options: ["1919년", "1910년", "1926년", "1945년"], correctAnswer: 0, explanation: "3·1운동은 1919년 3월 1일 전국적인 만세 시위로 시작되었습니다." },
  { id: 47, category: "한국사", difficulty: "easy", question: "일제강점기가 끝나고 우리나라가 광복을 맞이한 연도는?", options: ["1945년", "1948년", "1950년", "1919년"], correctAnswer: 0, explanation: "1945년 8월 15일 일본의 항복으로 광복을 맞이했습니다." },
  { id: 48, category: "한국사", difficulty: "easy", question: "북한의 남침으로 6·25전쟁이 발발한 연도는?", options: ["1950년", "1953년", "1945년", "1961년"], correctAnswer: 0, explanation: "6·25전쟁은 1950년 6월 25일 북한의 남침으로 시작되었습니다." },
  { id: 49, category: "한국사", difficulty: "medium", question: "698년 고구려 유민과 말갈족을 이끌고 발해를 건국한 인물은?", options: ["대조영", "대문예", "무왕", "선왕"], correctAnswer: 0, explanation: "대조영(고왕)은 698년 동모산 지역에서 발해를 건국했습니다." },
  { id: 50, category: "한국사", difficulty: "hard", question: "통일신라 경덕왕 때 불국사와 석굴암 축조를 주도한 재상으로 전해지는 인물은?", options: ["김대성", "김유신", "장보고", "최치원"], correctAnswer: 0, explanation: "『삼국유사』에 따르면 김대성이 불국사와 석굴암 축조를 발원·주도했다고 전해집니다." },
  { id: 51, category: "한국사", difficulty: "medium", question: "농촌 근대화를 목표로 1970년 대한민국 정부가 시작한 지역사회 개발 운동은?", options: ["새마을운동", "국채보상운동", "물산장려운동", "브나로드운동"], correctAnswer: 0, explanation: "새마을운동은 1970년부터 정부 주도로 시작된 농촌 근대화 운동입니다." },

  // ===== 과학 (20) =====
  { id: 11, category: "과학", difficulty: "easy", question: "물의 화학식은?", options: ["H2O", "CO2", "O2", "NaCl"], correctAnswer: 0, explanation: "물은 수소 원자 2개와 산소 원자 1개로 이루어진 H2O입니다." },
  { id: 12, category: "과학", difficulty: "easy", question: "태양계에서 질량이 가장 큰 행성은?", options: ["목성", "토성", "지구", "화성"], correctAnswer: 0, explanation: "목성은 태양계 행성 중 질량과 부피가 가장 큽니다." },
  { id: 13, category: "과학", difficulty: "medium", question: "인체에서 산소를 운반하는 혈액 성분은?", options: ["적혈구", "백혈구", "혈소판", "혈장"], correctAnswer: 0, explanation: "적혈구의 헤모글로빈이 산소를 운반합니다." },
  { id: 14, category: "과학", difficulty: "medium", question: "빛의 속도는 진공 중에서 초당 약 몇 km인가?", options: ["30만 km", "3만 km", "300만 km", "3천 km"], correctAnswer: 0, explanation: "빛의 속도는 진공에서 약 초속 29만 9,792km입니다." },
  { id: 15, category: "과학", difficulty: "medium", question: "1953년 DNA의 이중나선 구조를 공동으로 발표한 과학자는?", options: ["왓슨과 크릭", "다윈", "멘델", "아인슈타인"], correctAnswer: 0, explanation: "제임스 왓슨과 프랜시스 크릭은 1953년 DNA 이중나선 구조를 발표했습니다." },
  { id: 16, category: "과학", difficulty: "easy", question: "지구에서 가장 가까운 항성은?", options: ["태양", "시리우스", "프록시마 센타우리", "북극성"], correctAnswer: 0, explanation: "태양은 지구에서 가장 가까운 항성입니다." },
  { id: 17, category: "과학", difficulty: "medium", question: "원자핵을 구성하는 입자는? (전자 제외)", options: ["양성자와 중성자", "전자와 양성자", "중성미자", "광자"], correctAnswer: 0, explanation: "원자핵은 양성자와 중성자로 이루어져 있습니다." },
  { id: 18, category: "과학", difficulty: "easy", question: "식물 세포에서 광합성이 주로 일어나는 소기관은?", options: ["엽록체", "미토콘드리아", "리보솜", "핵"], correctAnswer: 0, explanation: "엽록체 안의 엽록소가 빛을 흡수해 광합성을 수행합니다." },
  { id: 19, category: "과학", difficulty: "easy", question: "주기율표에서 원소기호 'Fe'는 어떤 원소인가?", options: ["철", "불소", "프랑슘", "페르뮴"], correctAnswer: 0, explanation: "Fe는 라틴어 'Ferrum'에서 유래한 철의 원소기호입니다." },
  { id: 20, category: "과학", difficulty: "medium", question: "뉴턴의 운동 법칙 중 '관성의 법칙'은 몇 번째 법칙인가?", options: ["제1법칙", "제2법칙", "제3법칙", "제4법칙"], correctAnswer: 0, explanation: "관성의 법칙은 뉴턴의 운동 제1법칙입니다." },
  { id: 42, category: "과학", difficulty: "easy", question: "곤충의 다리는 일반적으로 몇 개인가?", options: ["6개", "4개", "8개", "10개"], correctAnswer: 0, explanation: "곤충은 머리·가슴·배로 이루어지며, 가슴에 다리 3쌍(총 6개)이 달려 있습니다." },
  { id: 52, category: "과학", difficulty: "easy", question: "원소기호 'Na'가 나타내는 원소는?", options: ["나트륨", "질소", "니켈", "네온"], correctAnswer: 0, explanation: "Na는 라틴어 'Natrium'에서 유래한 나트륨(소듐)의 원소기호입니다." },
  { id: 53, category: "과학", difficulty: "medium", question: "1905~1915년에 걸쳐 특수상대성이론과 일반상대성이론을 발표한 과학자는?", options: ["아인슈타인", "뉴턴", "보어", "플랑크"], correctAnswer: 0, explanation: "아인슈타인은 1905년 특수상대성이론, 1915년 일반상대성이론을 발표했습니다." },
  { id: 54, category: "과학", difficulty: "easy", question: "자연선택에 의한 진화론을 제창한 생물학자는?", options: ["다윈", "멘델", "파스퇴르", "라마르크"], correctAnswer: 0, explanation: "찰스 다윈은 1859년 『종의 기원』에서 자연선택에 의한 진화론을 제창했습니다." },
  { id: 55, category: "과학", difficulty: "medium", question: "1869년 원소를 원자량 순으로 배열해 최초의 근대적 주기율표를 고안한 화학자는?", options: ["멘델레예프", "라부아지에", "돌턴", "보일"], correctAnswer: 0, explanation: "드미트리 멘델레예프는 1869년 원자량 순으로 원소를 배열한 주기율표를 최초로 발표했습니다." },
  { id: 56, category: "과학", difficulty: "easy", question: "혈액을 온몸으로 순환시키는 인체 기관은?", options: ["심장", "간", "폐", "신장"], correctAnswer: 0, explanation: "심장은 규칙적인 수축과 이완을 통해 혈액을 온몸으로 순환시킵니다." },
  { id: 57, category: "과학", difficulty: "medium", question: "두 원자가 전자쌍을 공유하여 형성하는 화학결합은?", options: ["공유결합", "이온결합", "금속결합", "수소결합"], correctAnswer: 0, explanation: "공유결합은 원자들이 전자쌍을 공유해 형성하는 화학결합입니다." },
  { id: 58, category: "과학", difficulty: "hard", question: "1831년 자기장의 변화가 전류를 유도하는 전자기유도 현상을 발견한 과학자는?", options: ["패러데이", "맥스웰", "테슬라", "에디슨"], correctAnswer: 0, explanation: "마이클 패러데이는 1831년 전자기유도 현상을 실험으로 발견했습니다." },
  { id: 59, category: "과학", difficulty: "medium", question: "지진이 방출한 에너지 크기를 나타내는 데 흔히 쓰이는 척도는?", options: ["리히터 규모", "데시벨", "헤르츠", "파스칼"], correctAnswer: 0, explanation: "리히터 규모는 지진이 방출하는 에너지의 크기를 나타내는 대표적인 척도입니다." },
  { id: 60, category: "과학", difficulty: "easy", question: "완두콩 교배 실험을 통해 유전의 기본 법칙을 정립한 사람은?", options: ["멘델", "다윈", "왓슨", "크릭"], correctAnswer: 0, explanation: "그레고어 멘델은 완두콩 교배 실험으로 분리의 법칙 등 유전의 기본 법칙을 정립했습니다." },

  // ===== 세계사 (20) =====
  { id: 21, category: "세계사", difficulty: "easy", question: "제2차 세계대전이 종전된 연도는?", options: ["1945년", "1939년", "1918년", "1950년"], correctAnswer: 0, explanation: "제2차 세계대전은 1945년 일본의 항복으로 종전되었습니다." },
  { id: 22, category: "세계사", difficulty: "medium", question: "프랑스 혁명이 시작된 연도는?", options: ["1789년", "1776년", "1804년", "1871년"], correctAnswer: 0, explanation: "프랑스 혁명은 1789년 바스티유 습격으로 시작되었습니다." },
  { id: 23, category: "세계사", difficulty: "hard", question: "로마 제국의 초대 황제는?", options: ["아우구스투스", "율리우스 카이사르", "네로", "콘스탄티누스"], correctAnswer: 0, explanation: "아우구스투스(옥타비아누스)는 로마 제국 최초의 황제입니다. 카이사르는 황제 칭호를 받지 않았습니다." },
  { id: 24, category: "세계사", difficulty: "easy", question: "1492년 신대륙(아메리카)에 도착한 탐험가는?", options: ["콜럼버스", "마젤란", "바스코 다 가마", "코르테스"], correctAnswer: 0, explanation: "콜럼버스는 1492년 아메리카 대륙에 도착했습니다." },
  { id: 25, category: "세계사", difficulty: "medium", question: "만리장성을 대규모로 축조/연결한 중국 최초의 통일 왕조는?", options: ["진나라", "한나라", "당나라", "명나라"], correctAnswer: 0, explanation: "진시황이 통일한 진나라 때 만리장성이 대대적으로 연결·축조되었습니다." },
  { id: 26, category: "세계사", difficulty: "medium", question: "산업혁명이 최초로 시작된 나라는?", options: ["영국", "프랑스", "독일", "미국"], correctAnswer: 0, explanation: "산업혁명은 18세기 후반 영국에서 시작되었습니다." },
  { id: 27, category: "세계사", difficulty: "easy", question: "베를린 장벽이 붕괴된 연도는?", options: ["1989년", "1991년", "1961년", "1985년"], correctAnswer: 0, explanation: "베를린 장벽은 1989년 11월에 붕괴되었습니다." },
  { id: 28, category: "세계사", difficulty: "easy", question: "고대 이집트 문명이 발달한 강은?", options: ["나일강", "유프라테스강", "갠지스강", "황하강"], correctAnswer: 0, explanation: "고대 이집트 문명은 나일강 유역에서 발달했습니다." },
  { id: 29, category: "세계사", difficulty: "hard", question: "제1차 십자군 원정이 시작된 세기는?", options: ["11세기", "9세기", "13세기", "15세기"], correctAnswer: 0, explanation: "제1차 십자군은 1096년, 11세기에 시작되었습니다." },
  { id: 30, category: "세계사", difficulty: "medium", question: "미국 독립선언이 발표된 연도는?", options: ["1776년", "1789년", "1804년", "1812년"], correctAnswer: 0, explanation: "미국은 1776년 독립선언문을 발표했습니다." },
  { id: 61, category: "세계사", difficulty: "easy", question: "20세기 후반 냉전 시기 세계를 양분해 대립한 두 초강대국은?", options: ["미국과 소련", "미국과 중국", "영국과 프랑스", "독일과 일본"], correctAnswer: 0, explanation: "냉전은 제2차 세계대전 이후 미국과 소련을 중심으로 한 이념 대립 체제였습니다." },
  { id: 62, category: "세계사", difficulty: "medium", question: "레닌이 이끄는 볼셰비키가 제정 러시아를 무너뜨린 러시아 혁명이 일어난 연도는?", options: ["1917년", "1905년", "1922년", "1789년"], correctAnswer: 0, explanation: "러시아 혁명은 1917년 레닌이 이끄는 볼셰비키 세력에 의해 일어났습니다." },
  { id: 63, category: "세계사", difficulty: "medium", question: "포르투갈 출신으로, 그가 이끈 함대가 인류 최초로 세계일주 항해를 완수한 탐험가는?", options: ["마젤란", "콜럼버스", "바스코 다 가마", "쿡 선장"], correctAnswer: 0, explanation: "마젤란은 1519년 항해를 시작해 도중 사망했지만, 그의 함대는 1522년 세계 최초로 지구 일주를 완수했습니다." },
  { id: 64, category: "세계사", difficulty: "easy", question: "14~16세기 문예 부흥 운동인 르네상스가 최초로 시작된 나라는?", options: ["이탈리아", "프랑스", "스페인", "영국"], correctAnswer: 0, explanation: "르네상스는 14세기 이탈리아 도시국가들에서 시작되어 유럽 전역으로 퍼졌습니다." },
  { id: 65, category: "세계사", difficulty: "medium", question: "1517년 '95개조 반박문'을 발표해 종교개혁을 촉발한 인물은?", options: ["마르틴 루터", "장 칼뱅", "츠빙글리", "에라스뮈스"], correctAnswer: 0, explanation: "마르틴 루터는 1517년 95개조 반박문을 발표해 종교개혁의 시발점이 되었습니다." },
  { id: 66, category: "세계사", difficulty: "medium", question: "프랑스 혁명 이후 쿠데타로 권력을 잡고 1804년 황제로 즉위한 인물은?", options: ["나폴레옹", "루이 16세", "로베스피에르", "샤를 10세"], correctAnswer: 0, explanation: "나폴레옹 보나파르트는 1804년 프랑스 황제로 즉위했습니다." },
  { id: 67, category: "세계사", difficulty: "easy", question: "13세기 유라시아 대륙에 걸친 몽골 제국을 건설한 인물은?", options: ["칭기즈 칸", "쿠빌라이 칸", "티무르", "누르하치"], correctAnswer: 0, explanation: "칭기즈 칸은 13세기 초 몽골 부족을 통일하고 대제국을 건설했습니다." },
  { id: 68, category: "세계사", difficulty: "easy", question: "15~17세기 유럽 국가들이 신항로 개척과 해외 진출에 나섰던 시기를 가리키는 용어는?", options: ["대항해시대", "르네상스", "계몽주의시대", "산업혁명시대"], correctAnswer: 0, explanation: "대항해시대는 15세기부터 17세기까지 유럽인들이 신항로를 개척하며 해외로 진출한 시기를 말합니다." },
  { id: 69, category: "세계사", difficulty: "hard", question: "1840년 영국과 청나라 사이에 발생해 청의 개항을 초래한 전쟁은?", options: ["아편전쟁", "청일전쟁", "의화단운동", "태평천국운동"], correctAnswer: 0, explanation: "아편전쟁은 1840년 영국과 청나라 사이에 벌어져 청의 개항으로 이어졌습니다." },
  { id: 70, category: "세계사", difficulty: "medium", question: "노예제 폐지를 둘러싼 갈등으로 미국 남북전쟁이 시작된 연도는?", options: ["1861년", "1865년", "1776년", "1898년"], correctAnswer: 0, explanation: "미국 남북전쟁은 1861년에 시작되어 1865년 북부의 승리로 끝났습니다." },

  // ===== 상식 (20) =====
  { id: 31, category: "상식", difficulty: "easy", question: "대한민국의 수도는?", options: ["서울", "부산", "인천", "대전"], correctAnswer: 0, explanation: "대한민국의 수도는 서울입니다." },
  { id: 32, category: "상식", difficulty: "medium", question: "전통적으로 세계에서 가장 긴 강으로 알려진 강은?", options: ["나일강", "아마존강", "양쯔강", "미시시피강"], correctAnswer: 0, explanation: "전통적으로 나일강이 가장 긴 강으로 꼽히며, 최근 일부 연구에서는 아마존강이 더 길다는 주장도 있습니다." },
  { id: 33, category: "상식", difficulty: "easy", question: "평년 기준 1년은 며칠인가?", options: ["365일", "366일", "364일", "360일"], correctAnswer: 0, explanation: "평년은 365일이며, 윤년은 366일입니다." },
  { id: 34, category: "상식", difficulty: "medium", question: "표준 피아노 건반의 총 개수는?", options: ["88개", "84개", "76개", "100개"], correctAnswer: 0, explanation: "표준 피아노는 88개의 건반을 가지고 있습니다." },
  { id: 35, category: "상식", difficulty: "easy", question: "하계 올림픽과 동계 올림픽은 각각 몇 년마다 개최되는가?", options: ["4년", "2년", "3년", "5년"], correctAnswer: 0, explanation: "하계 올림픽과 동계 올림픽은 각각 4년마다 개최되며, 1994년 이후 서로 2년씩 번갈아 열립니다." },
  { id: 36, category: "상식", difficulty: "medium", question: "2023년 기준 세계에서 인구가 가장 많은 나라는?", options: ["인도", "중국", "미국", "인도네시아"], correctAnswer: 0, explanation: "2023년 인도는 UN 발표 기준 중국을 넘어 인구 1위 국가가 되었습니다." },
  { id: 37, category: "상식", difficulty: "easy", question: "전통적으로 무지개는 몇 가지 색으로 구분하는가?", options: ["7가지", "5가지", "6가지", "8가지"], correctAnswer: 0, explanation: "전통적으로 빨주노초파남보 7가지 색으로 구분합니다." },
  { id: 38, category: "상식", difficulty: "easy", question: "축구 경기에서 필드 위 한 팀의 선수는 몇 명인가? (골키퍼 포함)", options: ["11명", "10명", "9명", "12명"], correctAnswer: 0, explanation: "축구는 한 팀당 골키퍼를 포함해 11명이 경기에 참여합니다." },
  { id: 39, category: "상식", difficulty: "medium", question: "해발고도 기준 세계에서 가장 높은 산은?", options: ["에베레스트산", "K2", "킬리만자로", "몽블랑"], correctAnswer: 0, explanation: "에베레스트산은 해발 약 8,849m로 세계에서 가장 높습니다." },
  { id: 40, category: "상식", difficulty: "easy", question: "표준 대기압 기준 물이 어는 온도는 섭씨 몇 도인가?", options: ["0도", "100도", "-10도", "32도"], correctAnswer: 0, explanation: "표준 대기압에서 물은 섭씨 0도에서 얼기 시작합니다." },
  { id: 71, category: "상식", difficulty: "easy", question: "일본의 공식 화폐 단위는?", options: ["엔", "위안", "바트", "링깃"], correctAnswer: 0, explanation: "일본의 공식 화폐 단위는 엔(円)입니다." },
  { id: 72, category: "상식", difficulty: "medium", question: "극지방을 제외한 열대·온대 사막 중 면적이 가장 넓은 사막은?", options: ["사하라 사막", "고비 사막", "칼라하리 사막", "아타카마 사막"], correctAnswer: 0, explanation: "사하라 사막은 극지방 사막을 제외하면 면적 기준으로 세계에서 가장 넓은 사막입니다." },
  { id: 73, category: "상식", difficulty: "medium", question: "노벨 경제학상을 포함해 노벨상은 총 몇 개 부문에서 수여되는가?", options: ["6개", "5개", "7개", "4개"], correctAnswer: 0, explanation: "물리학·화학·생리의학·문학·평화 5개 부문에 1968년 신설된 경제학상을 더해 총 6개 부문입니다." },
  { id: 74, category: "상식", difficulty: "medium", question: "국제연합(UN) 안전보장이사회의 상임이사국은 총 몇 개국인가?", options: ["5개국", "10개국", "15개국", "3개국"], correctAnswer: 0, explanation: "안전보장이사회 상임이사국은 미국, 영국, 프랑스, 러시아, 중국 5개국입니다." },
  { id: 75, category: "상식", difficulty: "medium", question: "유엔이 공인한 나라 중 면적이 가장 작은 나라는?", options: ["바티칸시국", "모나코", "산마리노", "나우루"], correctAnswer: 0, explanation: "바티칸시국은 면적 약 0.44㎢로 유엔이 공인한 나라 중 가장 작습니다." },
  { id: 76, category: "상식", difficulty: "easy", question: "세계 표준시의 기준이 되는 본초자오선이 지나는 곳은?", options: ["그리니치 천문대", "에펠탑", "스톤헨지", "빅벤"], correctAnswer: 0, explanation: "본초자오선은 영국 런던의 그리니치 천문대를 지나도록 정해져 있습니다." },
  { id: 77, category: "상식", difficulty: "easy", question: "야구의 정규 경기는 몇 회(이닝)로 구성되는가?", options: ["9회", "7회", "10회", "12회"], correctAnswer: 0, explanation: "야구 정규 경기는 9회까지 진행하는 것이 원칙입니다." },
  { id: 78, category: "상식", difficulty: "easy", question: "농구 경기에서 한 팀이 코트 위에 내보내는 선수는 몇 명인가?", options: ["5명", "6명", "7명", "4명"], correctAnswer: 0, explanation: "농구는 한 팀당 코트 위에 5명의 선수가 경기에 참여합니다." },
  { id: 79, category: "상식", difficulty: "medium", question: "국제수로기구(IHO) 구분 기준으로 지구의 대양은 몇 개로 나뉘는가?", options: ["5개", "4개", "3개", "6개"], correctAnswer: 0, explanation: "국제수로기구는 태평양, 대서양, 인도양, 남극해, 북극해로 대양을 5개로 구분합니다." },
  { id: 80, category: "상식", difficulty: "easy", question: "국제적으로 종주국으로 공인된 태권도의 발상지는?", options: ["대한민국", "중국", "일본", "베트남"], correctAnswer: 0, explanation: "태권도는 대한민국에서 발전한 무술로, 대한민국이 종주국으로 공인되어 있습니다." }
];

// 카테고리별 문제 필터링 기능
function getQuestionsByCategory(category) {
  return QUESTIONS.filter(q => q.category === category);
}

function getAllCategories() {
  return [...new Set(QUESTIONS.map(q => q.category))];
}
