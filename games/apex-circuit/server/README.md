# 에이펙스 서킷 공개 랭킹

Realtime Database의 `apexCircuitV1/{course}/{total|lap}/{anonymousUid}`에 닉네임·차량·완주 시간·최고 랩·서버 등록 시각을 저장합니다. 순위표는 코스별 상위 100개를 조회합니다. 참가자가 완주 뒤 등록 버튼을 누르면 해당 코스의 최고 완주 기록과 최고 랩을 각각 갱신합니다.

코스 ID는 `sunset`, `summit`, `metro`, `frost`, `redrock`, `windway`, `foundry`입니다. 새 코스는 기존 기록 경로를 유지한 채 허용 목록에 추가합니다.

해상·제철소 슬라럼 개편 이후 기록은 `windway-slalom`, `foundry-slalom`에 저장합니다. 기존 `windway`, `foundry` 기록과 로컬 최고 랩은 보존하며 순위표의 `이전 배치` 항목에서 조회할 수 있습니다. 나머지 다섯 코스의 저장 키는 동일합니다.

장거리 도심·해상 연결교 개편 기록은 `metro-marina`, `windway-offshore`에 저장합니다. 기존 `metro`, `windway-slalom`, `windway` 기록은 별도 항목으로 보존하며 새 배치 기록과 합산하지 않습니다.

지름길 입구와 다리 폭을 넓히고 질주 발판을 놓은 뒤의 기록은 `metro-bridge`, `windway-bridge`에 저장합니다. 그 전 비 오는 날 기록 `metro-rain`, `windway-rain`은 `이전 지름길` 항목에서 조회할 수 있습니다.

Firebase 앱 이름은 `apex-circuit-v1`입니다. 기록은 익명 UID 소유자만 개선·삭제할 수 있습니다. 조건부 요청으로 동시에 제출한 최고 기록의 손실을 방지합니다. 브라우저의 주행 결과를 제출하며 서버는 소유권·필드·시간 범위를 검사합니다. 주행 진위 검증은 브라우저의 제출 기록에 의존합니다.

`ranking.rules.fragment.json`은 부분 규칙입니다. 운영 규칙 최신본에 `apexCircuitV1`을 병합한 뒤 기존 분기와 게시 후 readback을 비교합니다. 조회 상한과 조건부 쓰기는 Firebase 문서를 참고했습니다. [조회 조건](https://firebase.google.com/docs/database/security/rules-conditions), [조건부 쓰기](https://firebase.google.com/docs/database/rest/save-data#section-conditional-requests)

Model S 주간 공식전은 `apexCircuitRankedWeeklyV3/weeks/{week}/board/{anonymousUid}`에 기록합니다. 기존 Model 3 기록은 이전 경로인 `apexCircuitRankedWeeklyV2`에 보존합니다. 2026년 12월 2일을 시작으로 매주 수요일 00:00(한국 시간)에 일반 코스 일곱 개를 차고 목록 순서대로 순환합니다. Model S로 중앙 복귀 보정과 코너 자동 감속을 끄고 2랩을 달립니다. 주차가 바뀌면 새 순위표와 개인 최고 기록이 열리고, 지난 주에 시작한 주행이나 제출 대기 기록은 마감됩니다.

`official-ranking.rules.fragment.json`의 주차 기준 시각과 간격은 `official-event.js`와 일치해야 합니다. 서버 규칙은 서버 시각으로 현재 주차의 공개 조회와 제출만 허용하고, 익명 UID 소유권과 최고 기록 갱신, 고정 차량 및 구간 합계를 검사합니다.
