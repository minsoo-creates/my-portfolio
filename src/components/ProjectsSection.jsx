import { CalendarDays } from "lucide-react";

const projects = [
  {
    id: "ghostdiedie",
    title: "GhostDieDie",
    description:
      "Led backend and computer vision development for a two-player, webcam-controlled fighting game. Built FastAPI room and match services and used MediaPipe and WebSocket to process motion input. Won Best Razzle Dazzle Hack at Bitcamp 2026.",
    image: "/images/GhostDieDie.png",
    tags: ["Python", "FastAPI", "MediaPipe", "WebSocket", "React Three Fiber"],
    demoUrl: "https://ghostdiedie.surf/",
    videoUrl: "https://youtu.be/Ay273uz5BpE",
  },
  {
    id: "pop",
    title: "Pop",
    description:
      "Led backend development for a Flutter app that helps people discover events and coordinate plans. Designed PostgreSQL access policies and built an RSVP workflow that joins attendees to one shared event chat with real-time updates.",
    tags: ["Flutter", "Supabase", "PostgreSQL", "Realtime"],
  },
  {
    id: "routen",
    title: "RouteN",
    description:
      "Built a Flutter travel app with Firebase for destination search, personalized recommendations, and Google Maps integration. Travelers can share reviews and photos.",
    image: "/images/routen logo.jpg",
    tags: ["Flutter", "Firebase", "Google Maps"],
    githubUrl: "https://github.com/minsoo-creates/RouteN",
  },
  {
    id: "portfolio",
    title: "Personal Portfolio Website",
    description:
      "Built this site to share my engineering projects and experience. It runs on Netlify and uses EmailJS for the contact form.",
    image: "/images/minsoo-memoji.png",
    tags: ["React", "Vite", "Tailwind CSS", "Netlify"],
    githubUrl: "https://github.com/minsoo-creates/my-portfolio",
  },
];

export const ProjectsSection = () => (
  <section id="projects" className="portfolio-section" aria-labelledby="projects-title">
    <h2 id="projects-title" className="section-title">Selected projects</h2>
    <div className="project-grid">
      {projects.map(({ id, title, image, description, tags, demoUrl, videoUrl, githubUrl }) => (
        <article className="panel project-card" key={id}>
          <div className={`project-art project-art-${id}`}>
            {image ? <img src={image} alt="" loading="lazy" /> : <CalendarDays size={50} strokeWidth={1.5} aria-hidden="true" />}
          </div>
          <div className="project-body">
            <h3>{title}</h3>
            <p>{description}</p>
            <ul className="project-tags" aria-label="Technologies">
              {tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
            {(demoUrl || videoUrl || githubUrl) && (
              <div className="project-links">
                {demoUrl && <a href={demoUrl} target="_blank" rel="noreferrer" aria-label={`Play ${title}`}>Play game</a>}
                {videoUrl && <a href={videoUrl} target="_blank" rel="noreferrer" aria-label={`Watch ${title} demo`}>Watch demo</a>}
                {githubUrl && <a href={githubUrl} target="_blank" rel="noreferrer" aria-label={`View ${title} source code`}>Source code</a>}
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  </section>
);
