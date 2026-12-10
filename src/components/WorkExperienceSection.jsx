import { Briefcase, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GLASS_PRESS_HOLD_MS } from "../lib/glassPress";
import { useLocale } from "../lib/locale";
import { DetailDialog } from "./DetailDialog";

const experiences = [
  {
    id: "terrapin-tech",
    role: "General Support Technician",
    company: "Terrapin Tech, University of Maryland Division of IT",
    shortCompany: "Terrapin Tech",
    period: "Aug 2026 – Present",
    highlights: [
      "Resolve support tickets for coursework software by troubleshooting dependencies, interpreter settings, and command-line errors.",
      "Explain fixes and basic coding concepts to students so they can troubleshoot similar problems independently.",
      "Document installation steps and common fixes in student-facing guides for recurring setup issues.",
    ],
    ko: {
      role: "IT 지원 담당",
      company: "Terrapin Tech, 메릴랜드대학교 IT 부서",
      shortCompany: "Terrapin Tech",
      period: "2026.08 – 현재",
      highlights: [
        "수업용 소프트웨어 문의를 처리하며 패키지 의존성, 인터프리터 설정, 명령줄 오류를 해결합니다.",
        "학생이 비슷한 문제를 직접 해결할 수 있도록 수정 방법과 기본 코딩 개념을 설명합니다.",
        "반복되는 환경 설정 문의를 바탕으로 설치 절차와 주요 해결 방법을 학생용 안내 자료로 정리합니다.",
      ],
    },
    logo: "/images/umd logo.svg",
  },
  {
    id: "kusa-president",
    role: "President",
    company: "Korean Undergraduate Student Association (KUSA)",
    shortCompany: "KUSA",
    period: "Aug 2026 – Present",
    highlights: [
      "Lead campus events and fundraising for the Korean Undergraduate Student Association.",
      "Plan joint events and fundraising with the Korean-American Scientists and Engineers Association (KSEA) and secure funding through campus organizations.",
      "Increased student attendance at association events by approximately 30%.",
    ],
    ko: {
      role: "회장",
      company: "메릴랜드대학교 한인 학부생회 (KUSA)",
      shortCompany: "한인 학부생회 (KUSA)",
      period: "2026.08 – 현재",
      highlights: [
        "한인 학부생회 교내 행사와 모금을 총괄합니다.",
        "한미과학기술자협회(KSEA)와 공동 행사 및 모금을 기획하고, 교내 단체를 통해 활동 예산을 확보했습니다.",
        "학생회 행사 참석자 수를 약 30% 늘렸습니다.",
      ],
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
    highlights: [
      "Provided Korean–English interpretation for the battalion commander and coordinated communications with Spanish, French, Italian, and Malaysian partner forces.",
      "Translated operational documents and prepared English-language plans and briefings for multinational counterparts.",
      "Received the United Nations Medal and a formal commendation from the Korean Ambassador to Lebanon.",
    ],
    ko: {
      role: "대한민국 육군 동명부대 작전과 · 한영 통역",
      shortRole: "통역 · 작전",
      company: "유엔 레바논 임시군 (UNIFIL)",
      shortCompany: "유엔 레바논 임시군",
      period: "2024.09 – 2025.05",
      highlights: [
        "동명부대장의 한영 통역을 맡고 스페인·프랑스·이탈리아·말레이시아 협력 부대와 소통했습니다.",
        "작전 문서를 번역하고 다국적 협력 부대에 전달할 영문 계획서와 브리핑 자료를 작성했습니다.",
        "유엔 메달과 주레바논 대한민국 대사 표창을 받았습니다.",
      ],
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
    highlights: [
      "Managed a $5,000+ annual budget across 10+ campus events.",
      "Produced monthly financial reports for the executive board.",
      "Supported programs that raised average attendance by about 20%, based on sign-in records.",
    ],
    ko: {
      role: "재무 담당",
      company: "메릴랜드대학교 한인 학부생회 (KUSA)",
      shortCompany: "한인 학부생회 (KUSA)",
      period: "2023.07 – 2023.12",
      highlights: [
        "교내 행사 10건 이상에 쓰인 연간 예산 5,000달러 이상을 관리했습니다.",
        "운영진을 위해 월별 재무 보고서를 작성했습니다.",
        "평균 참석자 수가 약 20% 증가한 프로그램을 지원했습니다. 증가율은 출석 기록을 기준으로 산정했습니다.",
      ],
    },
    logo: "/images/umd kusa logo.png",
  },
  {
    id: "sociable-ai",
    role: "Software Engineering Intern",
    company: "Sociable AI",
    period: "Jan 2023 – Aug 2023",
    highlights: [
      "Helped build automated Instagram DM replies tailored to each brand, connecting Meta Webhooks, persona-based prompts, and the Meta Send API through a FastAPI service on AWS EC2.",
      "Reduced API costs by 50% on a separate virtual-influencer project by comparing response quality and cost across GPT-2, Vicuna-13B, Llama 2, and GPT-3 models.",
      "Wrote persona-based prompts for Yool, a virtual influencer, to keep replies consistent with the character.",
      "Contributed to a 25% reduction in application downtime by configuring health checks and automatic restarts on EC2 while working with an eight-person engineering team.",
    ],
    ko: {
      role: "소프트웨어 엔지니어링 인턴",
      company: "Sociable AI",
      period: "2023.01 – 2023.08",
      highlights: [
        "AWS EC2의 FastAPI 서비스에서 Meta Webhooks, 브랜드별 프롬프트, Meta Send API를 연결해 인스타그램 DM 자동 응답 기능 개발에 참여했습니다.",
        "별도의 버추얼 인플루언서 프로젝트에서 GPT-2, Vicuna-13B, Llama 2, GPT-3의 응답 품질과 비용을 비교해 API 비용을 50% 절감했습니다.",
        "버추얼 인플루언서 Yool의 답변이 캐릭터 설정을 일관되게 반영하도록 프롬프트를 작성했습니다.",
        "8인 엔지니어링 팀에서 EC2 상태 점검과 자동 재시작을 설정해 애플리케이션 중단 시간을 25% 줄이는 데 기여했습니다.",
      ],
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
    highlights: [
      "Taught Korean language and culture to 20+ students.",
      "Collaborated with faculty to revise course materials.",
    ],
    ko: {
      role: "한국어 수업 조교",
      company: "메릴랜드대학교",
      period: "2023.01 – 2023.05",
      highlights: [
        "학생 20명 이상에게 한국어와 한국 문화를 가르쳤습니다.",
        "담당 교수진과 함께 수업 자료를 개정했습니다.",
      ],
    },
    logo: "/images/umd logo.svg",
  },
];

export const WorkExperienceSection = () => {
  const { copy, locale } = useLocale();
  const [selected, setSelected] = useState(null);
  const openTimer = useRef();
  const detail = locale === "ko" ? selected?.ko : selected;

  useEffect(() => () => window.clearTimeout(openTimer.current), []);

  function openExperience(event, experience) {
    event.currentTarget.focus();
    window.clearTimeout(openTimer.current);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSelected(experience);
      return;
    }

    openTimer.current = window.setTimeout(() => setSelected(experience), GLASS_PRESS_HOLD_MS);
  }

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
                onClick={(event) => openExperience(event, experience)}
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
          <ul className="detail-description detail-highlights">
            {detail.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
          </ul>
          {selected.media && (
            <img className="detail-media" src={selected.media.src} alt={selected.media.alt[locale]} />
          )}
        </DetailDialog>
      )}
    </section>
  );
};
