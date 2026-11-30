import { Cable, Database, Network } from "lucide-react";
import { useState } from "react";
import { ClassName } from "@/lib/utils";

const skillsByCategory = {
  Languages: [
    { name: "Python", description: "Programming Language", icon: "/coding logos/python logo.svg" },
    { name: "Java", description: "Programming Language", icon: "/coding logos/java logo.svg" },
    { name: "C", description: "Systems Programming", icon: "/coding logos/c logo.svg" },
    { name: "JavaScript", description: "Programming Language", icon: "/coding logos/javascript logo.svg" },
    { name: "TypeScript", description: "Programming Language", icon: "/coding logos/typescript logo.svg" },
    { name: "SQL", description: "Query Language", Glyph: Database },
  ],
  Backend: [
    { name: "FastAPI", description: "Python Web Framework", icon: "/coding logos/fastapi logo.svg" },
    { name: "PostgreSQL", description: "Relational Database", icon: "/coding logos/postgresql logo.svg" },
    { name: "Supabase", description: "Backend Platform", icon: "/coding logos/supabase logo.svg" },
    { name: "Firebase", description: "Backend Platform", icon: "/coding logos/firebase logo.svg" },
    { name: "REST APIs", description: "Web APIs", Glyph: Network },
    { name: "WebSocket", description: "Real-Time Messaging", Glyph: Cable },
    { name: "WebRTC", description: "Real-Time Media", icon: "/coding logos/webrtc logo.svg", monochrome: true },
  ],
  Frontend: [
    { name: "React", description: "UI Library", icon: "/coding logos/react logo.svg" },
    { name: "Flutter", description: "App Framework", icon: "/coding logos/flutter logo.svg" },
    { name: "Tailwind CSS", description: "CSS Framework", icon: "/coding logos/tailwind logo.svg" },
    { name: "HTML", description: "Web Markup", icon: "/coding logos/html logo.svg" },
    { name: "CSS", description: "Web Styling", icon: "/coding logos/css logo.svg" },
  ],
  Tools: [
    { name: "MediaPipe", description: "Motion Tracking", icon: "/coding logos/mediapipe logo.svg" },
    { name: "OpenCV", description: "Computer Vision", icon: "/coding logos/opencv logo.svg" },
    { name: "AWS EC2", description: "Cloud Infrastructure", icon: "/coding logos/aws ec2 logo.svg" },
    { name: "Railway", description: "Cloud Deployment", icon: "/coding logos/railway logo.svg", monochrome: true },
    { name: "Docker", description: "Containers", icon: "/coding logos/docker logo.svg" },
    { name: "Git", description: "Version Control", icon: "/coding logos/git logo.svg" },
  ],
};

const categories = ["All Skills", ...Object.keys(skillsByCategory)];
const skills = Object.entries(skillsByCategory).flatMap(([category, entries]) =>
  entries.map((skill) => ({ ...skill, category }))
);

export const SkillsSection = () => {
  const [activeCategory, setActiveCategory] = useState("All Skills");

  const filteredSkills = skills.filter(
    (skill) => activeCategory === "All Skills" || skill.category === activeCategory
  );

  return (
    <section id="skills" className="portfolio-section skills-section">
      <div className="panel skills-panel">
        <h2 className="section-title">Technical skills</h2>
        <div className="skill-filters">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              className={ClassName(
                "skill-filter",
                activeCategory === category && "skill-filter-active"
              )}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="skill-grid">
          {filteredSkills.map(({ name, description, icon, monochrome, Glyph }) => (
            <div
              key={name}
              className="skill-card"
            >
              <div className="flex items-center gap-2">
                {Glyph ? (
                  <Glyph aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
                ) : (
                  <img
                    src={icon}
                    alt=""
                    className={ClassName("h-5 w-5 shrink-0 object-contain", monochrome && "[.dark_&]:invert")}
                  />
                )}
                <h3 className="skill-name">{name}</h3>
              </div>

              <p className="skill-description">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
