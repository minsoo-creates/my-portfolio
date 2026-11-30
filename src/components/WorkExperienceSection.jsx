const experiences = [
  {
    id: "terrapin-tech",
    role: "General Support Technician",
    company: "Terrapin Tech, University of Maryland Division of IT",
    period: "Aug 2026 – Present",
    description:
      "Help students resolve software setup and coding issues by troubleshooting dependencies, interpreter settings, and command-line errors. Document installation steps and common fixes for recurring issues.",
    logo: "/images/umd logo.svg",
  },
  {
    id: "kusa-president",
    role: "President",
    company: "Korean Undergraduate Student Association (KUSA)",
    period: "Aug 2026 – Present",
    description:
      "Lead campus programming and fundraising. Increased student attendance by approximately 30% and coordinated joint events and fundraising with the Korean-American Scientists and Engineers Association.",
    logo: "/images/umd kusa logo.png",
  },
  {
    id: "unifil",
    role: "Interpreter & Operations Sergeant, Republic of Korea Army",
    company: "United Nations Interim Force in Lebanon (UNIFIL)",
    period: "Sep 2024 – May 2025",
    description:
      "Interpreted for the battalion commander and translated operational documents for coordination with multinational partners. Received the United Nations Medal and a formal commendation from the Korean Ambassador to Lebanon.",
    logo: "/images/unifil logo.jpeg",
  },
  {
    id: "kusa-treasurer",
    role: "Treasurer",
    company: "Korean Undergraduate Student Association (KUSA)",
    period: "Jul 2023 – Dec 2023",
    description:
      "Managed a $5,000+ annual budget across 10+ campus events and produced monthly financial reports for the executive board.",
    logo: "/images/umd kusa logo.png",
  },
  {
    id: "sociable-ai",
    role: "Software Engineering Intern",
    company: "Sociable AI",
    period: "Jan 2023 – Aug 2023",
    description:
      "Helped build automated Instagram replies with FastAPI, Meta Webhooks, and the Meta Send API. Configured health checks and automatic restarts on AWS EC2, contributing to a 25% reduction in application downtime.",
    logo: "/images/sociable_ai_logo.jpeg",
  },
  {
    id: "umd-teaching",
    role: "Teaching Assistant, Korean Language",
    company: "University of Maryland",
    period: "Jan 2023 – May 2023",
    description:
      "Taught Korean language and culture to 20+ students and worked with faculty to revise course materials.",
    logo: "/images/umd logo.svg",
  },
];

export const WorkExperienceSection = () => (
  <section id="experience" className="panel experience-panel" aria-labelledby="experience-title">
    <div className="panel-heading">
      <h2 id="experience-title" className="panel-title">Experience &amp; Leadership</h2>
      <a href="/minsoo-ku-resume.pdf" target="_blank" rel="noreferrer" className="quiet-link">Résumé</a>
    </div>
    <ul className="experience-list">
      {experiences.map(({ id, role, company, period, description, logo }) => (
        <li key={id}>
          <details className="experience-item">
            <summary>
              <img src={logo} alt="" width="40" height="40" loading="lazy" />
              <span className="experience-label">
                <span className="experience-role">{role}</span>
                <span className="experience-company">{company}</span>
                <span className="experience-period">{period}</span>
              </span>
              <span aria-hidden="true" className="experience-chevron" />
            </summary>
            <p className="experience-description">{description}</p>
          </details>
        </li>
      ))}
    </ul>
  </section>
);
