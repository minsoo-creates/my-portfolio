import { Code2, GraduationCap, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { DaysAliveSection } from "../components/DaysAliveSection";
import { InstagramSection } from "../components/InstagramSection";
import { MusicSection } from "../components/MusicSection";
import { PurchasesSection } from "../components/PurchasesSection";
import { useLocale } from "../lib/locale";

const activities = [
  { key: "school", Icon: GraduationCap, href: "/#education" },
  { key: "campus", Icon: Users, href: "/#experience" },
  { key: "build", Icon: Code2, href: "/#projects" },
];

export const Now = () => {
  const { copy: { now } } = useLocale();

  return (
    <>
      <div className="now-intro">
        <h1>{now.heading}</h1>
        <p>{now.intro}</p>
      </div>
      <InstagramSection />
      <div className="profile-layout now-layout">
        <div className="now-activities">
          {activities.map(({ key, Icon, href }) => {
            const activity = now[key];
            return (
              <section key={key} className="panel now-activity" aria-labelledby={`now-${key}`}>
                <div className="now-activity-icon"><Icon size={21} aria-hidden="true" /></div>
                <div className="now-activity-copy">
                  <h2 id={`now-${key}`} className="panel-title">{activity.heading}</h2>
                  <p>{activity.description}</p>
                  <Link to={href}>{activity.link}</Link>
                </div>
              </section>
            );
          })}
        </div>
        <div className="now-sidebar">
          <DaysAliveSection />
          <MusicSection />
          <PurchasesSection />
        </div>
      </div>
    </>
  );
};
