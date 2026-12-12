export const firstRunFigures = {
  system: { src: "/images/firstrun/systems-map.png", width: 2594, height: 1697 },
  maintainer: { src: "/images/firstrun/maintainer-review.png", width: 1600, height: 751 },
  startBefore: { src: "/images/firstrun/start-before.png", width: 1600, height: 941 },
  startAfter: { src: "/images/firstrun/start-after.png", width: 1600, height: 1041 },
  errorBefore: { src: "/images/firstrun/error-before.png", width: 1600, height: 726 },
  errorAfter: { src: "/images/firstrun/error-after.png", width: 1600, height: 983 },
};

export const firstRunCaseStudy = {
  en: {
    projectType: "Design case study",
    term: "Fall 2026",
    headline: "Why setup docs go stale",
    lead: "FirstRun is a design prototype for onboarding developers. It shows the requirements a project already declares and links to the exact configuration behind them.",
    research: {
      heading: "Two interviews, one recurring mismatch",
      paragraphs: [
        "A software engineer followed a README that still listed Java 17 after the build and CI had switched to Java 21. A computer science student ran npm install at the repository root after the app had moved into client/. Both followed reasonable instructions and ended up investigating discrepancies they hadn't caused.",
        "I used a systems map and the Five Whys to trace both failures back to the same dependency. The project configuration and its written setup instructions were maintained separately. A single change to the project could leave the instructions stale.",
      ],
      figure: {
        caption: "The current setup process",
        alt: "Hand-drawn systems map showing a project configuration updated to MySQL 8.0 while its README still lists MySQL 5.7.",
      },
    },
    design: {
      heading: "Generate the starting point from configuration",
      intro: "I compared six approaches, including a README template, one-command setup, and a chatbot. The configuration-driven start page addressed the duplicate version list directly. I paired it with a prompt for maintainers to revisit handwritten notes when the underlying settings change.",
      steps: [
        { title: "Start page", text: "Show required tools and versions alongside the configuration files and checks that support them." },
        { title: "Guided first run", text: "Put setup commands in order. When a step fails, identify the service it reached and show a concrete next action." },
        { title: "Maintainer view", text: "Preview the updated guide in the pull request and flag any handwritten note attached to the changed setting." },
      ],
      figure: {
        caption: "The maintainer reviews the updated guide in the pull request.",
        alt: "Wireframe of a pull request updating MySQL to 8.0, with an updated FirstRun preview and a warning to review a stale note.",
      },
    },
    test: {
      heading: "Could newcomers pick the right MySQL version?",
      intro: "Two participants reviewed the same sample README and then walked through the FirstRun wireframes. The README listed MySQL 5.7 and the project required 8.0.",
      outcomes: [
        { label: "README", result: "0 / 2" },
        { label: "FirstRun", result: "2 / 2" },
      ],
      limitation: "Both participants identified MySQL 8.0 with FirstRun. The sample was small, and both saw the README first. The walkthrough measured version selection. Setup time and the revised screens still need testing.",
    },
    iteration: {
      heading: "What changed after the walkthroughs",
      comparisons: [
        {
          title: "Tell newcomers who installs MySQL",
          text: "The original status made participants wonder whether they needed to install MySQL manually. The revised start page explains that Docker starts MySQL in step two and links each status to the check that produced it.",
          before: { caption: "Before · An unexplained status", alt: "Original start page marks MySQL as not installed." },
          after: { caption: "After · Docker handles MySQL", alt: "Revised start page identifies Docker as the setup path for MySQL 8.0 and lists the source behind each status." },
        },
        {
          title: "Name the database the command reached",
          text: "Participants wanted to know which server the script had reached and what the suggested version command would check. The revised error card names the local MySQL 5.7 server, distinguishes it from the Docker 8.0 service, and offers a command for the relevant container.",
          before: { caption: "Before · A generic version check", alt: "Original failed-step card recommends mysql --version without identifying the database connection." },
          after: { caption: "After · A specific server and next action", alt: "Revised failed-step card distinguishes local MySQL 5.7 from the Docker MySQL 8.0 service and gives a targeted command." },
        },
      ],
    },
    next: {
      heading: "What I would test next",
      text: "I would build a repository prototype and measure time to first successful run. I would also test the pull-request workflow with maintainers and explore onboarding steps that depend on account access, environment variables, or sample data.",
    },
  },
  ko: {
    projectType: "디자인 사례 연구",
    term: "2026년 가을학기",
    headline: "설치 문서는 왜 실제 설정과 어긋날까?",
    lead: "FirstRun은 개발자 온보딩을 위한 디자인 프로토타입입니다. 프로젝트 설정에 명시된 요구사항을 모아 보여주고, 각 항목의 근거가 되는 설정 파일로 연결합니다.",
    research: {
      heading: "두 번의 인터뷰에서 발견한 공통점",
      paragraphs: [
        "한 소프트웨어 엔지니어는 빌드와 CI가 Java 21로 바뀐 뒤에도 README에 적힌 Java 17로 설치를 시도했습니다. 한 컴퓨터과학 전공 학생은 앱이 client/로 옮겨진 뒤에도 README를 따라 저장소 최상위 폴더에서 npm install을 실행했습니다. 두 사람 모두 안내를 그대로 따랐고, 실제 설정과 달라진 이유를 직접 찾아야 했습니다.",
        "시스템 맵과 다섯 번의 ‘왜’를 활용해 공통 원인을 찾았습니다. 프로젝트 설정과 설치 문서를 따로 관리하다 보니 프로젝트가 바뀔 때 안내에 이전 정보가 남을 수 있었습니다.",
      ],
      figure: {
        caption: "기존 설치 과정",
        alt: "프로젝트 설정은 MySQL 8.0으로 바뀌었지만 README에는 5.7이 남아 있는 과정을 그린 시스템 맵.",
      },
    },
    design: {
      heading: "프로젝트 설정에서 시작 안내 만들기",
      intro: "README 템플릿, 한 번에 설치하는 명령어, 챗봇 등 여섯 가지 방안을 비교했습니다. 시작 페이지가 설정에서 버전 정보를 가져오면 별도의 버전 목록을 관리할 필요가 줄어듭니다. 설정이 바뀌었을 때는 관리자가 직접 작성한 안내도 함께 검토하도록 설계했습니다.",
      steps: [
        { title: "시작 페이지", text: "필요한 도구와 버전을 표시하고 각 항목의 근거가 되는 설정 파일이나 확인 방법을 함께 안내합니다." },
        { title: "설치 단계 안내", text: "명령어를 실행 순서대로 보여줍니다. 오류가 나면 어느 서비스에 연결됐는지와 다음에 할 일을 알려줍니다." },
        { title: "관리자 화면", text: "풀 리퀘스트에서 변경된 설치 안내를 미리 보고, 바뀐 설정과 관련된 설명을 검토할 수 있습니다." },
      ],
      figure: {
        caption: "풀 리퀘스트에서 바뀐 설치 안내를 검토합니다.",
        alt: "MySQL 8.0으로 바꾸는 풀 리퀘스트에서 갱신된 FirstRun 미리보기와 기존 설명을 확인하라는 메시지가 표시됩니다.",
      },
    },
    test: {
      heading: "처음 보는 프로젝트에서 맞는 MySQL 버전을 찾을 수 있을까?",
      intro: "참가자 두 명에게 같은 예시 README를 먼저 보여준 뒤 FirstRun 와이어프레임을 확인하게 했습니다. README에는 MySQL 5.7이 적혀 있었고 실제 프로젝트가 요구한 버전은 8.0이었습니다.",
      outcomes: [
        { label: "README", result: "0 / 2명" },
        { label: "FirstRun", result: "2 / 2명" },
      ],
      limitation: "FirstRun에서는 두 참가자 모두 MySQL 8.0을 골랐습니다. 참가자가 두 명이고 모두 README를 먼저 봤기 때문에 결과를 일반화하기는 어렵습니다. 이 테스트는 버전 선택을 비교했으며, 실제 설치 시간과 수정 화면은 후속 검증이 필요합니다.",
    },
    iteration: {
      heading: "사용자 테스트 이후 바꾼 두 가지",
      comparisons: [
        {
          title: "MySQL을 누가 설치하는지 명확하게 안내",
          text: "처음 화면의 ‘설치되지 않음’ 표시를 본 참가자들은 MySQL을 직접 설치해야 하는지 궁금해했습니다. 수정 화면은 두 번째 단계에서 Docker가 MySQL을 시작한다고 설명하고, 각 상태의 확인 방법을 보여줍니다.",
          before: { caption: "수정 전 · 설명 없는 상태 표시", alt: "기존 시작 페이지에서 MySQL이 설치되지 않았다고 표시합니다." },
          after: { caption: "수정 후 · Docker가 MySQL을 실행", alt: "수정된 시작 페이지는 Docker가 MySQL 8.0을 실행한다고 명시하고 각 상태의 출처를 표시합니다." },
        },
        {
          title: "명령어가 참조한 데이터베이스 표시",
          text: "참가자들은 스크립트가 어느 서버에 연결됐는지와 버전 확인 명령어가 무엇을 확인하는지 알고 싶어 했습니다. 수정된 오류 안내는 로컬 MySQL 5.7과 Docker의 MySQL 8.0을 구분하고, 해당 컨테이너에서 실행할 명령어를 제공합니다.",
          before: { caption: "수정 전 · 일반적인 버전 확인", alt: "기존 오류 안내는 어떤 서버에 연결됐는지 밝히지 않고 mysql --version을 권장합니다." },
          after: { caption: "수정 후 · 연결된 서버와 다음 단계", alt: "수정된 오류 안내는 로컬 MySQL 5.7과 Docker MySQL 8.0을 구분하고 해당 컨테이너를 확인하는 명령어를 제공합니다." },
        },
      ],
    },
    next: {
      heading: "다음에 검증하고 싶은 것",
      text: "실제 저장소에 연결하는 프로토타입을 만들어 처음 실행에 성공하기까지 걸리는 시간을 측정하고 싶습니다. 관리자가 풀 리퀘스트 안에서 설명을 검토하는 과정과, 계정 권한·환경 변수·샘플 데이터가 필요한 설치 단계도 살펴볼 계획입니다.",
    },
  },
};
