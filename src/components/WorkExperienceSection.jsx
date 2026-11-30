const experiences = [
  {
    id: "terrapin-tech",
    role: "General Support Technician",
    company: "Terrapin Tech, University of Maryland Division of IT",
    period: "Aug 2026 – Present",
    description:
      "Help students resolve software setup and coding issues by troubleshooting dependencies, interpreter settings, and command-line errors. Document installation steps and common fixes for recurring issues.",
    skills: ["Technical Support", "Troubleshooting", "Documentation"],
    logo: "/images/umd logo.svg",
  },
  {
    id: "kusa-president",
    role: "President",
    company: "Korean Undergraduate Student Association (KUSA)",
    period: "Aug 2026 – Present",
    description:
      "Lead campus programming and fundraising. Increased student attendance by approximately 30% and coordinated joint events and fundraising with the Korean-American Scientists and Engineers Association.",
    skills: ["Student Leadership", "Event Planning", "Fundraising"],
    logo: "/images/umd kusa logo.png",
  },
  {
    id: "unifil",
    role: "Interpreter & Operations Sergeant, Republic of Korea Army",
    company: "United Nations Interim Force in Lebanon (UNIFIL)",
    period: "Sep 2024 – May 2025",
    description:
      "Interpreted for the battalion commander and translated operational documents for coordination with multinational partners. Received the United Nations Medal and a formal commendation from the Korean Ambassador to Lebanon.",
    skills: ["Korean–English Interpretation", "Operational Planning"],
    logo: "/images/unifil logo.jpeg",
  },
  {
    id: "kusa-treasurer",
    role: "Treasurer",
    company: "Korean Undergraduate Student Association (KUSA)",
    period: "Jul 2023 – Dec 2023",
    description:
      "Managed a $5,000+ annual budget across 10+ campus events and produced monthly financial reports for the executive board.",
    skills: ["Budget Management", "Financial Reporting", "Event Planning"],
    logo: "/images/umd kusa logo.png",
  },
  {
    id: "sociable-ai",
    role: "Software Engineering Intern",
    company: "Sociable AI",
    period: "Jan 2023 – Aug 2023",
    description:
      "Helped build automated Instagram replies with FastAPI, Meta Webhooks, and the Meta Send API. Configured health checks and automatic restarts on AWS EC2, contributing to a 25% reduction in application downtime.",
    skills: ["Python", "FastAPI", "AWS EC2", "Meta APIs"],
    logo: "/images/sociable_ai_logo.jpeg",
  },
  {
    id: "umd-teaching",
    role: "Teaching Assistant, Korean Language",
    company: "University of Maryland",
    period: "Jan 2023 – May 2023",
    description:
      "Taught Korean language and culture to 20+ students and worked with faculty to revise course materials.",
    skills: ["Teaching", "Curriculum Design", "Korean Language"],
    logo: "/images/umd logo.svg",
  },
];

export const WorkExperienceSection = () => {
  return (
    <section id="experience" className="py-24 px-4 relative">
      <div className="container mx-auto max-w-5xl">
        <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">
          Experience <span className="text-primary">&amp; Leadership</span>
        </h2>

        <div className="grid grid-cols-1 gap-8">
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className="p-6 bg-card rounded-lg shadow hover:shadow-lg transition-all"
            >
              <div className="flex items-start gap-4">
                {/* Icons for experiences */}
                <div className="p-0 rounded-full bg-primary/10 flex-shrink-0 self-start w-12 h-12 overflow-hidden">
                  <img src={exp.logo} alt="" className="w-full h-full object-cover" />
                </div>

                {/* Text Content */}
                <div className="flex-1 text-left">
                  {/* Company Name and Period */}
                  <div className="flex flex-col md:flex-row justify-start md:justify-between items-start md:items-center mb-1 gap-1 md:gap-0">
                    <h3 className="text-lg md:text-xl font-bold text-primary">
                      {exp.company}
                    </h3>
                    <span className="text-sm text-muted-foreground">
                      {exp.period}
                    </span>
                  </div>

                  {/* Role / Job Title */}
                  <h4 className="text-sm italic text-muted-foreground mb-1">
                    {exp.role}
                  </h4>

                  {/* Description */}
                  <p className="text-sm text-muted-foreground mb-3">
                    {exp.description}
                  </p>

                  {/* Skills / Tags */}
                  <div className="flex flex-wrap gap-2">
                    {exp.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 text-xs font-medium border rounded-full bg-secondary text-secondary-foreground"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
