export const ghostDieDieNote = {
  path: "/notes/ghostdiedie",
  demo: "https://ghostdiedie.surf/",
  source: "https://devpost.com/software/ghostdiedie",
  en: {
    title: "Turning webcam motion into game input",
    description: "How we turned MediaPipe landmarks into playable controls for GhostDieDie, a two-player browser game built at Bitcamp 2026.",
    sections: [
      {
        title: "A pose is only a snapshot",
        paragraphs: [
          "At Bitcamp 2026, our team built GhostDieDie, a two-player fighting game you can control with a laptop webcam. I worked on the backend and the motion input pipeline. The webcam gives us a moving picture, but a game needs discrete actions that arrive at the right moment. Most of the design work happened in that gap.",
          "MediaPipe gives us landmarks such as shoulders, elbows, and wrists. In the punch detector, we check that the arm is visible and inside the frame, then look for the wrist entering a region near the torso with enough movement since the previous sample. A short cooldown limits rapid repeats on that side. Each check handles a different part of the input: what the camera can see, where the motion happens, and when to emit an event.",
        ],
      },
      {
        title: "Calibrate to the player",
        paragraphs: [
          "The lateral movement detector starts by measuring the player’s neutral position and apparent shoulder width. It then uses that width to set the left and right movement thresholds. A fixed number of pixels would mean different things several feet from the camera and right in front of it. The calibration overlay shows the two boundaries, so players can see where the game expects them to move.",
          "Several detectors can fire in the same sample. We gave them an explicit priority, so the game sends one action from that sample. A kick takes precedence over a walk, for example. That rule lives in the browser alongside the detectors, where changing it is a gameplay decision we can test.",
        ],
      },
      {
        title: "Keep detection and match rules separate",
        paragraphs: [
          "We prototyped the gesture rules in Python and moved the player-facing pose detection into the browser. That let people open the game without installing a separate vision runtime. The browser sends the interpreted action over WebSocket. FastAPI handles the match and determines combat results, while WebRTC carries the live opponent video.",
          "If I revisited the project, I’d build a small replay set of pose samples from different camera positions. I’d label when a player intended an action and compare missed inputs, accidental inputs, and time to detection before tuning thresholds. That would make it easier to tell whether a change improves the controls across setups.",
        ],
      },
    ],
    back: "Back to GhostDieDie",
    play: "Play GhostDieDie",
    details: "Bitcamp project on Devpost",
  },
  ko: {
    title: "웹캠 동작을 게임 입력으로 바꾸기",
    description: "Bitcamp 2026에서 만든 2인용 브라우저 게임 GhostDieDie에서 MediaPipe의 자세 좌표를 게임 조작으로 바꾼 과정입니다.",
    sections: [
      {
        title: "자세 좌표를 동작으로 해석하기",
        paragraphs: [
          "Bitcamp 2026에서 팀원들과 노트북 웹캠으로 조작하는 2인용 격투 게임 GhostDieDie를 만들었습니다. 저는 백엔드와 동작 입력 처리를 맡았습니다. 웹캠은 연속된 화면을 주고, 게임은 적절한 순간에 공격이나 이동 같은 입력을 받아야 합니다. 그 사이를 어떻게 연결할지가 가장 흥미로운 부분이었습니다.",
          "MediaPipe로 어깨, 팔꿈치, 손목 같은 신체 지점의 좌표를 얻었습니다. 펀치를 감지할 때는 먼저 팔이 화면 안에서 충분히 잘 보이는지 확인합니다. 손목이 몸통 근처의 판정 구역에 새로 들어오고, 직전 샘플보다 일정 거리 이상 움직였을 때 펀치 입력을 보냅니다. 같은 손에서 입력이 너무 빠르게 반복되지 않도록 짧은 대기 시간도 뒀습니다.",
        ],
      },
      {
        title: "플레이어마다 기준을 잡기",
        paragraphs: [
          "좌우 이동은 게임 시작 전에 플레이어의 기본 위치와 화면에 보이는 어깨 너비를 측정해서 기준을 잡았습니다. 카메라에서 멀리 서 있을 때와 가까이 서 있을 때는 같은 동작도 화면에서 움직이는 픽셀 수가 달라집니다. 그래서 어깨 너비를 기준으로 좌우 경계를 계산하고, 그 경계를 웹캠 화면에 표시했습니다.",
          "한 번의 감지에서 여러 동작이 동시에 잡힐 수도 있어서 우선순위를 정했습니다. 예를 들어 발차기와 이동이 동시에 감지되면 발차기를 보냅니다. 이런 규칙은 브라우저의 동작 감지 코드에 있어서, 조작감에 맞춰 바꿔보고 확인할 수 있습니다.",
        ],
      },
      {
        title: "동작 감지와 경기 판정을 나누기",
        paragraphs: [
          "처음에는 Python으로 동작 감지 규칙을 만들었고, 실제 플레이에 쓰는 자세 감지는 브라우저로 옮겼습니다. 덕분에 사용자는 별도 실행 환경을 설치할 필요 없이 게임을 열 수 있었습니다. 브라우저가 해석한 동작은 WebSocket으로 보내고, FastAPI 서버가 경기 진행과 공격 결과를 처리합니다. 상대방의 실시간 영상은 WebRTC로 전달합니다.",
          "다시 만든다면 카메라 위치를 바꿔가며 짧은 자세 좌표 샘플을 모으고, 플레이어가 어떤 동작을 의도했는지 표시해두고 싶습니다. 판정 기준을 조절하기 전후로 놓친 입력과 의도하지 않은 입력, 감지까지 걸린 시간을 비교하면 여러 환경에서 조작감이 나아졌는지 판단하기 쉬울 것 같습니다.",
        ],
      },
    ],
    back: "GhostDieDie 프로젝트로 돌아가기",
    play: "GhostDieDie 플레이",
    details: "Devpost에서 Bitcamp 프로젝트 보기",
  },
};
