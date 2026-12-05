import { Cable, Database, Network, Wrench } from "lucide-react";
import { useState } from "react";
import { ClassName } from "@/lib/utils";
import { useLocale } from "../lib/locale";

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

const koreanCategories = {
  "All Skills": "전체",
  "Languages": "프로그래밍 언어",
  "Backend": "백엔드",
  "Frontend": "프런트엔드",
  "Tools": "도구",
};

const koreanDescriptions = {
  "Programming Language": "프로그래밍 언어",
  "Systems Programming": "시스템 프로그래밍",
  "Query Language": "쿼리 언어",
  "Python Web Framework": "Python 웹 프레임워크",
  "Relational Database": "관계형 데이터베이스",
  "Backend Platform": "백엔드 플랫폼",
  "Web APIs": "웹 API",
  "Real-Time Messaging": "실시간 메시징",
  "Real-Time Media": "실시간 미디어",
  "UI Library": "UI 라이브러리",
  "App Framework": "앱 프레임워크",
  "CSS Framework": "CSS 프레임워크",
  "Web Markup": "웹 마크업",
  "Web Styling": "웹 스타일링",
  "Motion Tracking": "동작 인식",
  "Computer Vision": "컴퓨터 비전",
  "Cloud Infrastructure": "클라우드 인프라",
  "Cloud Deployment": "클라우드 배포",
  "Containers": "컨테이너",
  "Version Control": "버전 관리",
};

export const SkillsSection = () => {
  const { copy: { skills: copy }, locale } = useLocale();
  const [activeCategory, setActiveCategory] = useState("All Skills");

  const filteredSkills = skills.filter(
    (skill) => activeCategory === "All Skills" || skill.category === activeCategory
  );

  return (
    <section id="skills" className="panel skills-panel" aria-labelledby="skills-title">
      <div className="panel-heading">
        <h2 id="skills-title" className="panel-title">{copy.heading}</h2>
        <Wrench className="widget-icon" aria-hidden="true" />
      </div>
      <ul className="skill-preview">
        {["Python", "TypeScript", "FastAPI", "React", "PostgreSQL", "Docker"].map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
      <details className="skill-details">
        <summary className="widget-summary">{copy.all} ({skills.length})</summary>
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
              {locale === "ko" ? koreanCategories[category] : category}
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

              <p className="skill-description">{locale === "ko" ? koreanDescriptions[description] : description}</p>
            </div>
          ))}
        </div>
      </details>
    </section>
  );
};
