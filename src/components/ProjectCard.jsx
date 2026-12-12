import { Maximize2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { firstRunCaseStudy } from "../data/firstRunCaseStudy";
import { ghostDieDieNote } from "../data/ghostDieDieNote";
import { GLASS_PRESS_HOLD_MS } from "../lib/glassPress";
import { useLocale } from "../lib/locale";
import { DetailDialog } from "./DetailDialog";
import { FirstRunCaseStudy } from "./FirstRunCaseStudy";

const projects = [
  {
    id: "ghostdiedie",
    title: "GhostDieDie",
    award: "BITCAMP 2026 Winner",
    highlights: [
      "Led backend and computer vision development for a two-player webcam fighting game that won Best Razzle Dazzle Hack at Bitcamp 2026.",
      "Built FastAPI room and match services with Supabase storage. Checked for duplicate room codes and cleared expired waiting rooms while preserving active matches.",
      "Validated attack range and timing on the server, which also calculated damage and managed rounds.",
      "Used MediaPipe landmarks, wrist speed, and per-hand cooldowns to filter ambiguous or repeated punches, then sent motion inputs over WebSocket.",
    ],
    ko: {
      title: "GhostDieDie",
      highlights: [
        "웹캠으로 조작하는 2인용 격투 게임의 백엔드와 컴퓨터 비전 개발을 주도했습니다. Bitcamp 2026에서 Best Razzle Dazzle Hack을 수상했습니다.",
        "FastAPI와 Supabase로 대전방과 경기 서비스를 구현했습니다. 방 코드 중복을 검사하고 진행 중인 경기는 유지하면서 만료된 대기방을 정리했습니다.",
        "서버에서 공격 거리와 타이밍을 판정하고, 피해량 계산과 라운드 진행을 처리했습니다.",
        "MediaPipe 관절 좌표, 손목 속도, 손별 입력 대기 시간을 활용해 불명확하거나 반복되는 펀치를 걸러내고, 동작 입력은 WebSocket으로 전송했습니다.",
      ],
    },
    image: "/images/GhostDieDie.png",
    tags: ["Python", "FastAPI", "Supabase", "MediaPipe", "WebSocket", "React Three Fiber"],
    demoUrl: "https://ghostdiedie.surf/",
    videoUrl: "https://youtu.be/Ay273uz5BpE",
    notePath: ghostDieDieNote.path,
  },
  {
    id: "firstrun",
    title: "FirstRun",
    ko: { title: "FirstRun" },
    image: "/images/umd logo.svg",
  },
  {
    id: "routen",
    title: "RouteN",
    highlights: [
      "Built a Flutter and Firebase travel app with destination search and personalized recommendations.",
      "Integrated Google Maps so travelers can explore destinations and added review and photo sharing.",
    ],
    ko: {
      title: "RouteN",
      highlights: [
        "Flutter와 Firebase로 여행지 검색과 맞춤 추천 기능을 구현했습니다.",
        "Google Maps로 여행지를 둘러볼 수 있게 하고 후기와 사진 공유 기능을 추가했습니다.",
      ],
    },
    image: "/images/routen logo.jpg",
    tags: ["Flutter", "Firebase", "Google Maps"],
    githubUrl: "https://github.com/minsoo-creates/RouteN",
  },
  {
    id: "portfolio",
    title: "Personal Portfolio Website",
    highlights: [
      "Built and deployed a bilingual React portfolio with project details, coursework, and experience.",
      "Connected the contact form with EmailJS and used Netlify Functions for data-backed widgets.",
    ],
    ko: {
      title: "개인 포트폴리오",
      highlights: [
        "React로 프로젝트 상세 정보, 수강 과목, 경력을 소개하는 한영 포트폴리오를 제작하고 배포했습니다.",
        "문의 양식은 EmailJS로 연결하고, Netlify Functions로 위젯에 표시할 데이터를 불러옵니다.",
      ],
    },
    image: "/images/minsoo-memoji.png",
    tags: ["React", "Vite", "Tailwind CSS", "Netlify"],
    githubUrl: "https://github.com/minsoo-creates/my-portfolio",
  },
];

/** @param {{ projectId: "ghostdiedie" | "firstrun" | "routen" | "portfolio" }} props */
// eslint-disable-next-line react/prop-types -- The project ID is typed above.
export const ProjectCard = ({ projectId }) => {
  const { copy: { projects: copy }, locale } = useLocale();
  const [open, setOpen] = useState(false);
  const openTimer = useRef();
  const project = projects.find(({ id }) => id === projectId);
  const { id, image, award, tags, demoUrl, videoUrl, githubUrl, notePath } = project;
  const { title, highlights } = locale === "ko" ? project.ko : project;
  const isFirstRun = id === "firstrun";
  const hasCover = id === "ghostdiedie" || isFirstRun;
  const projectType = isFirstRun ? firstRunCaseStudy[locale].projectType : null;
  const subtitle = projectType ? `INST 104 · ${projectType}` : award;
  const tileVariant = hasCover ? "project-tile-cover" : `project-tile-${id}`;

  useEffect(() => () => window.clearTimeout(openTimer.current), []);

  function openProject(event) {
    event.currentTarget.focus({ preventScroll: true });
    if (!isFirstRun || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpen(true);
      return;
    }

    window.clearTimeout(openTimer.current);
    openTimer.current = window.setTimeout(() => setOpen(true), GLASS_PRESS_HOLD_MS);
  }

  return (
    <>
      <button
        type="button"
        className={`panel project-tile ${tileVariant}${isFirstRun ? " project-tile-firstrun" : ""}`}
        id={`project-${id}`}
        aria-haspopup="dialog"
        onClick={openProject}
      >
        {hasCover ? (
          <>
            <span className="panel-heading">
              <span id={isFirstRun ? undefined : "projects"} className="panel-title">{title}</span>
            </span>
            {subtitle && (
              <span className="project-award">
                {projectType ? <>INST 104<span className="firstrun-cover-type"> · {projectType}</span></> : subtitle}
              </span>
            )}
            <span
              className="project-cover-art"
              style={isFirstRun ? undefined : { "--project-image": `url("${image}")` }}
              aria-hidden="true"
            >
              <img className={isFirstRun ? "firstrun-cover-logo" : "project-cover-logo"} src={image} alt="" loading="lazy" />
            </span>
          </>
        ) : (
          <>
            <span className="project-tile-caption">
              <span className="panel-heading">
                <span className="panel-title">{title}</span>
                <Maximize2 className="widget-icon" aria-hidden="true" />
              </span>
              {subtitle && <span className="project-award">{subtitle}</span>}
            </span>
            <img className="project-art" src={image} alt="" loading="lazy" />
          </>
        )}
      </button>
      {open && (
        <DetailDialog
          title={title}
          closeLabel={copy.close}
          onClose={() => setOpen(false)}
          subtitle={subtitle && <p className="project-award">{subtitle}</p>}
        >
          {isFirstRun ? <FirstRunCaseStudy /> : (
            <>
              <ul className="detail-description detail-highlights">
                {highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
              </ul>
              <img className="detail-media project-art" src={image} alt="" />
              <ul className="project-tags" aria-label={copy.technologies}>
                {tags.map((tag) => <li key={tag}>{tag}</li>)}
              </ul>
              <div className="project-links">
                {demoUrl && <a href={demoUrl} target="_blank" rel="noreferrer">{copy.play}</a>}
                {videoUrl && <a href={videoUrl} target="_blank" rel="noreferrer">{copy.video}</a>}
                {notePath && <Link to={notePath}>{copy.note}</Link>}
                {githubUrl && <a href={githubUrl} target="_blank" rel="noreferrer">{copy.source}</a>}
              </div>
            </>
          )}
        </DetailDialog>
      )}
    </>
  );
};
