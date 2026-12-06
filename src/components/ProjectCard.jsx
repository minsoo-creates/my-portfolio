import { Maximize2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ghostDieDieNote } from "../data/ghostDieDieNote";
import { useLocale } from "../lib/locale";
import { DetailDialog } from "./DetailDialog";

const projects = [
  {
    id: "ghostdiedie",
    title: "GhostDieDie",
    award: "BITCAMP 2026 Winner",
    description:
      "Led backend and computer vision development for a two-player, webcam-controlled fighting game. Built FastAPI room and match services and used MediaPipe and WebSocket to process motion input. Won Best Razzle Dazzle Hack at Bitcamp 2026.",
    ko: {
      title: "GhostDieDie",
      description: "웹캠으로 조작하는 2인용 격투 게임에서 백엔드 개발을 주도하고 컴퓨터 비전 개발을 맡았습니다. FastAPI로 대전방과 경기 서비스를 만들고, MediaPipe와 WebSocket으로 동작 입력을 처리했습니다. Bitcamp 2026에서 Best Razzle Dazzle Hack을 수상했습니다.",
    },
    image: "/images/GhostDieDie.png",
    tags: ["Python", "FastAPI", "MediaPipe", "WebSocket", "React Three Fiber"],
    demoUrl: "https://ghostdiedie.surf/",
    videoUrl: "https://youtu.be/Ay273uz5BpE",
    notePath: ghostDieDieNote.path,
  },
  {
    id: "routen",
    title: "RouteN",
    description:
      "Built a Flutter travel app with Firebase for destination search, personalized recommendations, and Google Maps integration. Travelers can share reviews and photos.",
    ko: {
      title: "RouteN",
      description: "Flutter와 Firebase로 여행지 검색, 맞춤 추천, Google Maps 연동을 지원하는 여행 앱을 개발했습니다. 여행 후기를 남기고 사진을 공유할 수 있습니다.",
    },
    image: "/images/routen logo.jpg",
    tags: ["Flutter", "Firebase", "Google Maps"],
    githubUrl: "https://github.com/minsoo-creates/RouteN",
  },
  {
    id: "portfolio",
    title: "Personal Portfolio Website",
    description:
      "Built this site to share my engineering projects and experience. It runs on Netlify and uses EmailJS for the contact form.",
    ko: {
      title: "개인 포트폴리오",
      description: "개발 프로젝트와 경력을 소개하는 사이트를 만들었습니다. Netlify에 배포했고, 문의 양식은 EmailJS로 연결했습니다.",
    },
    image: "/images/minsoo-memoji.png",
    tags: ["React", "Vite", "Tailwind CSS", "Netlify"],
    githubUrl: "https://github.com/minsoo-creates/my-portfolio",
  },
];

/** @param {{ projectId: "ghostdiedie" | "routen" | "portfolio" }} props */
// eslint-disable-next-line react/prop-types -- The project ID is typed above.
export const ProjectCard = ({ projectId }) => {
  const { copy: { projects: copy }, locale } = useLocale();
  const [open, setOpen] = useState(false);
  const project = projects.find(({ id }) => id === projectId);
  const { id, image, award, tags, demoUrl, videoUrl, githubUrl, notePath } = project;
  const { title, description } = locale === "ko" ? project.ko : project;
  const hasCover = id === "ghostdiedie";

  return (
    <>
      <button
        type="button"
        className={hasCover ? "panel project-tile project-tile-cover" : "panel project-tile"}
        id={`project-${id}`}
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          setOpen(true);
        }}
      >
        {hasCover ? (
          <>
            <span className="panel-heading">
              <span id="projects" className="panel-title">{title}</span>
            </span>
            {award && <span className="project-award">{award}</span>}
            <span className="project-cover-art" style={{ "--project-image": `url("${image}")` }} aria-hidden="true">
              <img className="project-cover-logo" src={image} alt="" loading="lazy" />
            </span>
          </>
        ) : (
          <>
            <span className="project-tile-caption">
              <span className="panel-heading">
                <span className="panel-title">{title}</span>
                <Maximize2 className="widget-icon" aria-hidden="true" />
              </span>
              {award && <span className="project-award">{award}</span>}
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
          subtitle={award && <p className="project-award">{award}</p>}
        >
          <img className="detail-media project-art" src={image} alt="" />
          <p className="detail-description">{description}</p>
          <ul className="project-tags" aria-label={copy.technologies}>
            {tags.map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
          <div className="project-links">
            {demoUrl && <a href={demoUrl} target="_blank" rel="noreferrer">{copy.play}</a>}
            {videoUrl && <a href={videoUrl} target="_blank" rel="noreferrer">{copy.video}</a>}
            {notePath && <Link to={notePath}>{copy.note}</Link>}
            {githubUrl && <a href={githubUrl} target="_blank" rel="noreferrer">{copy.source}</a>}
          </div>
        </DetailDialog>
      )}
    </>
  );
};
