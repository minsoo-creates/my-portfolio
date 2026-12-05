import { Briefcase } from "lucide-react";
import { useLocale } from "../lib/locale";

const experiences = [
  {
    id: "terrapin-tech",
    role: "General Support Technician",
    company: "Terrapin Tech, University of Maryland Division of IT",
    period: "Aug 2026 – Present",
    description:
      "Help students resolve software setup and coding issues by troubleshooting dependencies, interpreter settings, and command-line errors. Document installation steps and common fixes for recurring issues.",
    ko: {
      role: "IT 지원 담당",
      company: "Terrapin Tech, 메릴랜드대학교 IT 부서",
      period: "2026.08 – 현재",
      description: "학생들이 겪는 개발 환경 설정 오류와 코딩 문제를 함께 해결합니다. 자주 들어오는 문의를 바탕으로 설치 절차와 오류 해결 방법을 문서로 정리합니다.",
    },
    logo: "/images/umd logo.svg",
  },
  {
    id: "kusa-president",
    role: "President",
    company: "Korean Undergraduate Student Association (KUSA)",
    period: "Aug 2026 – Present",
    description:
      "Lead campus programming and fundraising. Increased student attendance by approximately 30% and coordinated joint events and fundraising with the Korean-American Scientists and Engineers Association.",
    ko: {
      role: "회장",
      company: "메릴랜드대학교 한인 학부생회 (KUSA)",
      period: "2026.08 – 현재",
      description: "교내 행사와 모금을 이끌고, 한미과학기술자협회(KSEA)와 공동 행사와 모금을 기획했습니다. 학생 참석자 수가 약 30% 늘었습니다.",
    },
    logo: "/images/umd kusa logo.png",
  },
  {
    id: "unifil",
    role: "Interpreter & Operations Sergeant, Republic of Korea Army",
    company: "United Nations Interim Force in Lebanon (UNIFIL)",
    period: "Sep 2024 – May 2025",
    description:
      "Interpreted for the battalion commander and translated operational documents for coordination with multinational partners. Received the United Nations Medal and a formal commendation from the Korean Ambassador to Lebanon.",
    ko: {
      role: "대한민국 육군 동명부대 작전과 · 한영 통역",
      company: "유엔 레바논 임시군 (UNIFIL)",
      period: "2024.09 – 2025.05",
      description: "다국적 부대와 소통할 때 단장의 한영 통역을 맡고 작전 문서를 번역했습니다. 유엔 메달과 주레바논 대한민국 대사 표창을 받았습니다.",
    },
    logo: "/images/unifil logo.jpeg",
  },
  {
    id: "kusa-treasurer",
    role: "Treasurer",
    company: "Korean Undergraduate Student Association (KUSA)",
    period: "Jul 2023 – Dec 2023",
    description:
      "Managed a $5,000+ annual budget across 10+ campus events and produced monthly financial reports for the executive board.",
    ko: {
      role: "재무 담당",
      company: "메릴랜드대학교 한인 학부생회 (KUSA)",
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
      "Helped build automated Instagram replies with FastAPI, Meta Webhooks, and the Meta Send API. Configured health checks and automatic restarts on AWS EC2, contributing to a 25% reduction in application downtime.",
    ko: {
      role: "소프트웨어 엔지니어링 인턴",
      company: "Sociable AI",
      period: "2023.01 – 2023.08",
      description: "FastAPI, Meta Webhooks, Meta Send API를 사용해 인스타그램 DM 자동 응답 기능 개발에 참여했습니다. AWS EC2에서 자동 재시작과 상태 점검을 설정해 서비스 중단 시간을 25% 줄이는 데 기여했습니다.",
    },
    logo: "/images/sociable_ai_logo.jpeg",
  },
  {
    id: "umd-teaching",
    role: "Teaching Assistant, Korean Language",
    company: "University of Maryland",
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
  return (
    <section id="experience" className="panel experience-panel" aria-labelledby="experience-title">
      <div className="panel-heading">
        <h2 id="experience-title" className="panel-title">{copy.experience.heading}</h2>
        <div className="widget-heading-links">
          <a href="/minsoo-ku-resume.pdf" target="_blank" rel="noreferrer" className="quiet-link">{copy.resume}</a>
          <Briefcase className="widget-icon" aria-hidden="true" />
        </div>
      </div>
      <ul className="experience-list">
        {experiences.map((experience) => {
          const { id, logo } = experience;
          const { role, company, period, description } = locale === "ko" ? experience.ko : experience;
          return (
            <li key={id}>
              <details className="experience-item">
                <summary>
                  <img src={logo} alt="" width="40" height="40" loading="lazy" />
                  <span className="experience-label">
                    <span className="experience-role">{role}</span>
                    <span className="experience-company">{company}</span>
                  </span>
                  <span aria-hidden="true" className="experience-chevron" />
                </summary>
                <div className="experience-description">
                  <p className="experience-period">{period}</p>
                  <p>{description}</p>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
