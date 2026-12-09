# MinseokPark 포트폴리오

MinseokPark의 관심 분야와 GitHub 공개 저장소를 소개하는 반응형 포트폴리오입니다. AI와 함께 아이디어를 구현하는 데 관심이 있으며, Python을 AI 음성 합성(TTS) 서빙에 사용한 경험을 소개합니다.

## 시작하기

저장소를 VS Code에서 열고 권장 확장인 **Live Server**를 설치합니다. `index.html`을 우클릭한 뒤 **Open with Live Server**를 선택합니다.

## 기술과 동작

- HTML, CSS, JavaScript로 구성했습니다. HTML의 `header`, `nav`, `main`, `section`, `article`, `footer`는 문서와 탐색의 각 영역을 나타냅니다.
- 탐색 영역은 한 줄 또는 한 열로 정렬하기 위해 Flexbox를 사용합니다. 프로젝트 목록은 너비에 맞춰 열 수를 조정하기 위해 CSS Grid의 `auto-fit`과 `minmax()`를 사용합니다. 반응형 기준 너비는 768px과 1024px입니다.
- JavaScript에서 `querySelector`와 `querySelectorAll`로 요소를 찾고 `addEventListener`로 이벤트를 연결합니다. 프로젝트 응답을 구조분해 할당으로 꺼내고 `map`과 템플릿 리터럴로 카드를 구성합니다.
- 스크롤이 60px에 도달하면 헤더 배경과 그림자가 바뀌고, 300px에서 맨 위로 버튼이 표시됩니다. Intersection Observer는 요소의 20%가 화면에 들어오면 스크롤 애니메이션을 시작합니다.
- 첫 화면의 제목이 보이면 이름과 마침표가 한 글자씩 나타납니다. 메뉴의 **홈**을 눌러 다시 재생할 수 있습니다. 기기에서 모션 줄이기를 켜면 이름 전체가 바로 표시됩니다.

| 이벤트 | 상태 | 화면 |
| --- | --- | --- |
| 테마 버튼 클릭 | 밝은 테마 또는 어두운 테마를 `localStorage`에 저장 | `data-theme`에 맞는 색상 적용 |
| 프로젝트 요청 또는 재시도 | `fetch` 결과에 따라 로딩, 성공, 오류, 빈 목록 결정 | 상태 안내, 카드 또는 재시도 버튼 표시 |
| 문의 폼 입력 또는 제출 | 필수 입력과 이메일 형식 검사 | 항목별 오류 또는 입력 확인 메시지 표시 |

`fetch`와 `async/await`로 [GitHub REST API](https://api.github.com/users/javapv1887/repos)의 응답을 기다리는 동안 로딩 문구를 표시합니다. 목록이 비어 있으면 그 상태를 안내하고, 오류는 `try/catch`에서 처리합니다. 요청 제한 응답(403·429)을 받거나 10초 안에 응답을 받지 못하면 재시도할 수 있습니다. 문의 폼은 브라우저에서 입력 검증을 시연합니다.

## 배포

GitHub Pages는 공개 저장소 `javapv1887/1-1`의 `main` 브랜치 루트에서 사이트를 배포합니다.

- [저장소 주소](https://github.com/javapv1887/1-1)
- [GitHub Pages 배포 주소](https://javapv1887.github.io/1-1/)

## 스크린샷

공개 배포 주소에서 Chrome으로 촬영했습니다.

| 데스크톱 | 모바일 | 다크 모드 |
| --- | --- | --- |
| ![1440px 데스크톱 화면](images/screenshots/desktop.png) | ![390px 모바일 화면](images/screenshots/mobile.png) | ![1440px 다크 모드 화면](images/screenshots/dark-mode.png) |
