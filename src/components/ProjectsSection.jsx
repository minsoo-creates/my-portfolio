import { Code2 } from "lucide-react";
import { Link } from "react-router-dom";
import { ghostDieDieNote } from "../data/ghostDieDieNote";
import { useLocale } from "../lib/locale";

const projects = [
  {
    id: "ghostdiedie",
    title: "GhostDieDie",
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

export const ProjectsSection = () => {
  const { copy: { projects: copy }, locale } = useLocale();
  return (
    <section id="projects" className="panel projects-panel" aria-labelledby="projects-title">
      <div className="panel-heading">
        <h2 id="projects-title" className="panel-title">{copy.heading}</h2>
        <Code2 className="widget-icon" aria-hidden="true" />
      </div>
      <div className="project-grid">
        {projects.map((project) => {
          const { id, image, tags, demoUrl, videoUrl, githubUrl, notePath } = project;
          const { title, description } = locale === "ko" ? project.ko : project;
          return (
            <article className="panel project-card" id={`project-${id}`} key={id}>
              <div className={`project-art project-art-${id}`}>
                <img src={image} alt="" loading="lazy" />
              </div>
              <div className="project-body">
                <h3>{title}</h3>
                {(demoUrl || videoUrl || githubUrl || notePath) && (
                  <div className="project-links">
                    {demoUrl && <a href={demoUrl} target="_blank" rel="noreferrer" aria-label={`${title} — ${copy.play}`}>{copy.play}</a>}
                    {videoUrl && <a href={videoUrl} target="_blank" rel="noreferrer" aria-label={`${title} — ${copy.video}`}>{copy.video}</a>}
                    {notePath && <Link to={notePath} aria-label={`${title} — ${copy.note}`}>{copy.note}</Link>}
                    {githubUrl && <a href={githubUrl} target="_blank" rel="noreferrer" aria-label={`${title} — ${copy.source}`}>{copy.source}</a>}
                  </div>
                )}
                <details className="project-details">
                  <summary className="widget-summary" aria-label={`${title} — ${copy.details}`}>{copy.details}</summary>
                  <p>{description}</p>
                  <ul className="project-tags" aria-label={copy.technologies}>
                    {tags.map((tag) => <li key={tag}>{tag}</li>)}
                  </ul>
                </details>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
