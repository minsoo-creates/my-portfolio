import { CalendarDays, ExternalLink, Github, PlayCircle } from "lucide-react";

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

export const ProjectsSection = () => {
  return (
    <section id="projects" className="py-24 px-4 relative">
      <div className="container mx-auto max-w-5xl">
        <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">
          Featured <span className="text-primary">Projects</span>
        </h2>

        <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
          Selected work in real-time multiplayer games, mobile apps, and web development.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <div
              key={project.id}
              className="group bg-card rounded-lg overflow-hidden shadow-xs card-hover flex flex-col"
            >
              <div className="h-48 w-full overflow-hidden rounded-t-lg bg-primary/10 flex items-center justify-center">
                {project.image ? (
                  <img
                    src={project.image}
                    alt=""
                    loading="lazy"
                    className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <CalendarDays aria-hidden="true" className="h-16 w-16 text-primary" />
                )}
              </div>

              <div className="p-6 flex flex-col flex-1">
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 text-xs font-medium border rounded-full bg-secondary text-secondary-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <h3 className="text-xl font-semibold mb-1">{project.title}</h3>
                <p className="text-muted-foreground text-sm mb-4">{project.description}</p>

                {/* Buttons at the bottom-left */}
                <div className="flex space-x-3 mt-auto">
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      aria-label={`Open website for ${project.title}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground/80 hover:text-primary transition-colors duration-300"
                    >
                      <ExternalLink size={20} />
                    </a>
                  )}
                  {project.videoUrl && (
                    <a
                      href={project.videoUrl}
                      aria-label={`Watch demo for ${project.title}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground/80 hover:text-primary transition-colors duration-300"
                    >
                      <PlayCircle size={20} />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      aria-label={`View source code for ${project.title}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground/80 hover:text-primary transition-colors duration-300"
                    >
                      <Github size={20} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
