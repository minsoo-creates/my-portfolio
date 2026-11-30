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
    <section id="skills" className="py-24 px-4 relative bg-secondary/30">
      <div className="container mx-auto max-w-5xl">
        <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">
          My <span className="text-primary"> Skills</span>
        </h2>

        {/* Category buttons */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              className={ClassName(
                "px-3 md:px-5 py-2 rounded-full transition-colors duration-300",
                activeCategory === category
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/70 text-foreground hover:bg-secondary/50"
              )}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Skills grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map(({ name, description, icon, monochrome, Glyph }) => (
            <div
              key={name}
              className="bg-card p-6 rounded-lg shadow-xs card-hover flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                {Glyph ? (
                  <Glyph aria-hidden="true" className="h-6 w-6 shrink-0 text-primary" />
                ) : (
                  <img
                    src={icon}
                    alt=""
                    className={ClassName("h-6 w-6 shrink-0 object-contain", monochrome && "[.dark_&]:invert")}
                  />
                )}
                <h3 className="font-semibold text-lg">{name}</h3>
              </div>

              <p className="text-right text-sm text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
