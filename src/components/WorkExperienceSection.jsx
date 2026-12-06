import { Briefcase, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useLocale } from "../lib/locale";
import { DetailDialog } from "./DetailDialog";

const experiences = [
  {
    id: "terrapin-tech",
    role: "General Support Technician",
    company: "Terrapin Tech, University of Maryland Division of IT",
    shortCompany: "Terrapin Tech",
    period: "Aug 2026 – Present",
    description:
      "Troubleshoot students’ dependencies, interpreter settings, and command-line errors. Document setup steps and fixes for recurring issues.",
    ko: {
      role: "IT 지원 담당",
      company: "Terrapin Tech, 메릴랜드대학교 IT 부서",
      shortCompany: "Terrapin Tech",
      period: "2026.08 – 현재",
      description: "학생들이 겪는 개발 환경 설정 오류와 코딩 문제를 함께 해결합니다. 자주 들어오는 문의를 바탕으로 설치 절차와 오류 해결 방법을 문서로 정리합니다.",
    },
    logo: "/images/umd logo.svg",
  },
  {
    id: "kusa-president",
    role: "President",
    company: "Korean Undergraduate Student Association (KUSA)",
    shortCompany: "KUSA",
    period: "Aug 2026 – Present",
    description:
      "Lead campus events and fundraising, including joint efforts with the Korean-American Scientists and Engineers Association. Increased student attendance by about 30%.",
    ko: {
      role: "회장",
      company: "메릴랜드대학교 한인 학부생회 (KUSA)",
      shortCompany: "한인 학부생회 (KUSA)",
      period: "2026.08 – 현재",
      description: "교내 행사와 모금을 이끌고, 한미과학기술자협회(KSEA)와 공동 행사와 모금을 기획했습니다. 학생 참석자 수가 약 30% 늘었습니다.",
    },
    logo: "/images/umd kusa logo.png",
  },
  {
    id: "unifil",
    role: "Interpreter & Operations Sergeant, Republic of Korea Army",
    shortRole: "Interp & Ops Sergeant, ROK ARMY",
    company: "United Nations Interim Force in Lebanon (UNIFIL)",
    shortCompany: "UNIFIL",
    period: "Sep 2024 – May 2025",
    description:
      "Interpreted for the battalion commander and translated operational documents for multinational partners. Earned the UN Medal and a commendation from the Korean Ambassador to Lebanon.",
    ko: {
      role: "대한민국 육군 동명부대 작전과 · 한영 통역",
      shortRole: "통역 · 작전",
      company: "유엔 레바논 임시군 (UNIFIL)",
      shortCompany: "유엔 레바논 임시군",
      period: "2024.09 – 2025.05",
      description: "다국적 부대와 소통할 때 단장의 한영 통역을 맡고 작전 문서를 번역했습니다. 유엔 메달과 주레바논 대한민국 대사 표창을 받았습니다.",
    },
    logo: "/images/unifil logo.jpeg",
    media: {
      src: "/images/4DE3A417-6B52-4182-AA3F-FFC47D807BC3.jpeg",
      alt: { en: "Minsoo in uniform during his UN peacekeeping deployment", ko: "유엔 평화유지활동 파병 중 군복을 입은 구민수" },
    },
  },
  {
    id: "kusa-treasurer",
    role: "Treasurer",
    company: "Korean Undergraduate Student Association (KUSA)",
    shortCompany: "KUSA",
    period: "Jul 2023 – Dec 2023",
    description:
      "Managed a $5,000+ annual budget across 10+ campus events and produced monthly financial reports for the executive board.",
    ko: {
      role: "재무 담당",
      company: "메릴랜드대학교 한인 학부생회 (KUSA)",
      shortCompany: "한인 학부생회 (KUSA)",
      period: "2023.07 – 2023.12",
      description: "교내 행사 10건 이상에 쓰인 연간 예산 5,000달러 이상을 관리하고, 운영진을 위해 월별 재무 보고서를 작성했습니다.",
    },
    logo: "/images/umd kusa logo.png",
  },
  {
    id: "sociable-ai",
    role: "Software Engineering Intern",
    company: "Sociable AI",
    period: "Jan 2023 – Aug 2023",
    description:
      "Helped automate Instagram replies with FastAPI, Meta Webhooks, and the Meta Send API. Set up health checks and auto-restarts on AWS EC2, helping cut downtime by 25%.",
    ko: {
      role: "소프트웨어 엔지니어링 인턴",
      company: "Sociable AI",
      period: "2023.01 – 2023.08",
      description: "FastAPI, Meta Webhooks, Meta Send API를 사용해 인스타그램 DM 자동 응답 기능 개발에 참여했습니다. AWS EC2에서 자동 재시작과 상태 점검을 설정해 서비스 중단 시간을 25% 줄이는 데 기여했습니다.",
    },
    logo: "/images/sociable_ai_logo.jpeg",
    media: {
      src: "/images/sociable website.png",
      alt: { en: "Sociable AI website screenshot", ko: "Sociable AI 웹사이트 화면" },
    },
  },
  {
    id: "umd-teaching",
    role: "Teaching Assistant, Korean Language",
    shortRole: "Korean Language TA",
    company: "University of Maryland",
    shortCompany: "UMD",
    period: "Jan 2023 – May 2023",
    description:
      "Taught Korean language and culture to 20+ students and worked with faculty to revise course materials.",
    ko: {
      role: "한국어 수업 조교",
      company: "메릴랜드대학교",
      period: "2023.01 – 2023.05",
      description: "학생 20명 이상에게 한국어와 한국 문화를 가르치고, 담당 교수진과 수업 자료를 개정했습니다.",
    },
    logo: "/images/umd logo.svg",
  },
];

export const WorkExperienceSection = () => {
  const { copy, locale } = useLocale();
  const [selected, setSelected] = useState(null);
  const detail = locale === "ko" ? selected?.ko : selected;

  return (
    <section id="experience" className="panel experience-panel" aria-labelledby="experience-title">
      <div className="panel-heading">
        <h2 id="experience-title" className="panel-title">{copy.experience.heading}</h2>
        <Briefcase className="widget-icon" aria-hidden="true" />
      </div>
      <ul className="experience-list">
        {experiences.map((experience) => {
          const { id, logo } = experience;
          const { role, shortRole, company, shortCompany, period } = locale === "ko" ? experience.ko : experience;
          return (
            <li key={id}>
              <button
                type="button"
                className="experience-item"
                aria-haspopup="dialog"
                onClick={(event) => {
                  event.currentTarget.focus();
                  setSelected(experience);
                }}
              >
                <span className="experience-label">
                  <span className="experience-role">{shortRole ?? role}</span>
                  <span className="experience-meta">
                    <span className="experience-organization">
                      <img src={logo} alt="" width="16" height="16" loading="lazy" />
                      <span className="experience-company">{shortCompany ?? company}</span>
                    </span>
                    <span className="experience-period">{period}</span>
                  </span>
                </span>
                <ChevronRight className="experience-chevron" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      {selected && (
        <DetailDialog
          title={detail.role}
          closeLabel={copy.experience.close}
          onClose={() => setSelected(null)}
          icon={<img src={selected.logo} alt="" width="36" height="36" />}
          subtitle={
            <>
              <p className="quiet">{detail.company}</p>
              <p className="experience-period">{detail.period}</p>
            </>
          }
        >
          {selected.media && (
            <img className="detail-media" src={selected.media.src} alt={selected.media.alt[locale]} />
          )}
          <p className="detail-description">{detail.description}</p>
        </DetailDialog>
      )}
    </section>
  );
};
