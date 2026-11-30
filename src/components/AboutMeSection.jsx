import { Handshake, Laptop, Users } from "lucide-react";

export const AboutMeSection = () => {
  const skills = [
    {
      icon: <Laptop className="h-8 w-8 text-primary" />,
      title: "Backend & Application Development",
      description:
        "Built a FastAPI backend for a real-time multiplayer game and designed PostgreSQL data models for a Flutter app with event RSVPs and chat.",
    },
    {
      icon: <Users className="h-8 w-8 text-primary" />,
      title: "Technical Support",
      description:
        "At Terrapin Tech, I help students troubleshoot software and development environments and document fixes for recurring issues.",
    },
    {
      icon: <Handshake className="h-8 w-8 text-primary" />,
      title: "Leadership & Communication",
      description:
        "I serve as president of UMD’s Korean Undergraduate Student Association and previously worked as a Korean–English interpreter during UN peacekeeping operations.",
    },
  ];

  return (
    <section id="about" className="py-24 px-4 relative">
      <div className="container mx-auto max-w-5xl text-center mb-8">
        <h2 className="text-3xl md:text-4xl font-bold">
          About <span className="text-primary">Me</span>
        </h2> 
      </div>

      <div className="container mx-auto max-w-5xl flex flex-col gap-10">
        {/* Subheading and Text */}
        <div className="space-y-6 text-center">
          <h3 className="text-2xl md:text-3xl font-semibold">
            Software Engineering at UMD
          </h3>
          <p className="text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            I’m pursuing a B.S. in Computer Science in College Park. My work
            spans web APIs, real-time systems, and mobile apps. At Sociable AI,
            I helped build a service that automated Instagram direct messages.
          </p>
          <div className="flex justify-center pt-4">
            <a href="#contact" className="button-design">
              Get In Touch
            </a>
          </div>
        </div>

        {/* Skills/Icons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {skills.map((skill, idx) => (
            <div
              key={idx}
              className="relative bg-card/70 backdrop-blur-sm rounded-2xl p-6 border border-border/30 hover:shadow-xl transition-shadow duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur-xl opacity-20 pointer-events-none"></div>
              <div className="relative flex flex-col gap-4">
                <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 w-max mx-auto">
                  {skill.icon}
                </div>
                <h4 className="font-bold text-lg text-center">{skill.title}</h4>
                <p className="text-muted-foreground text-sm leading-relaxed text-center">
                  {skill.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
