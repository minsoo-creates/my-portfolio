import { useState } from "react";
import { ClassName } from "@/lib/utils";

const skillsByCategory = {
  Languages: [
    { name: "Python", description: "Programming Language", icon: "/coding logos/python logo.svg" },
    { name: "Java", description: "Programming Language", icon: "/coding logos/java logo.svg" },
    { name: "C", description: "Systems Programming", icon: "/coding logos/c logo.svg" },
    { name: "JavaScript", description: "Programming Language" },
    { name: "TypeScript", description: "Programming Language" },
    { name: "SQL", description: "Query Language" },
  ],
  Backend: [
    { name: "FastAPI", description: "Python Web Framework" },
    { name: "PostgreSQL", description: "Relational Database" },
    { name: "Supabase", description: "Backend Platform" },
    { name: "Firebase", description: "Backend Platform" },
    { name: "REST APIs", description: "Web APIs" },
    { name: "WebSocket", description: "Real-Time Messaging" },
    { name: "WebRTC", description: "Real-Time Media" },
  ],
  Frontend: [
    { name: "React", description: "UI Library", icon: "/coding logos/react logo.svg" },
    { name: "Flutter", description: "App Framework", icon: "/coding logos/flutter logo.svg" },
    { name: "Tailwind CSS", description: "CSS Framework", icon: "/coding logos/tailwind logo.svg" },
    { name: "HTML", description: "Web Markup", icon: "/coding logos/html logo.svg" },
    { name: "CSS", description: "Web Styling", icon: "/coding logos/css logo.svg" },
  ],
  Tools: [
    { name: "MediaPipe", description: "Motion Tracking" },
    { name: "OpenCV", description: "Computer Vision" },
    { name: "AWS EC2", description: "Cloud Infrastructure" },
    { name: "Railway", description: "Cloud Deployment" },
    { name: "Docker", description: "Containers" },
    { name: "Git", description: "Version Control" },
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
          {filteredSkills.map((skill) => (
            <div
              key={skill.name}
              className="bg-card p-6 rounded-lg shadow-xs card-hover flex items-center justify-between"
            >
              {/* Left: Name + Icon */}
              <div className="flex items-center gap-2">
                {skill.icon && (
                  <img
                    src={skill.icon}
                    alt=""
                    className="h-6 w-6 object-contain"
                  />
                )}
                <h3 className="font-semibold text-lg">{skill.name}</h3>
              </div>

              {/* Right: Description */}
              <div className="text-right">
                <p className="text-sm text-muted-foreground">{skill.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
