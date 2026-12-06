import { Camera, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale } from "../lib/locale";
import { DetailDialog } from "./DetailDialog";

const mediaPath = "/images/photography";
const photos = [
  {
    file: "lakeside-pavilion",
    en: "A small pavilion across a lake under an overcast sky",
    ko: "흐린 하늘 아래 호수 건너편의 작은 정자",
  },
  {
    file: "valley-clouds", video: true,
    en: "Clouds moving above a wooded valley",
    ko: "숲이 우거진 골짜기 위로 흐르는 구름",
  },
];

const galleryCopy = {
  en: {
    title: "Photography", open: "Open photography gallery", close: "Close photography gallery",
    previous: "Previous photo or video", next: "Next photo or video",
  },
  ko: {
    title: "사진", open: "사진 갤러리 열기", close: "사진 갤러리 닫기",
    previous: "이전 사진 또는 영상", next: "다음 사진 또는 영상",
  },
};

export const PhotographySection = () => {
  const { locale } = useLocale();
  const copy = galleryCopy[locale];
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [coverIndex, setCoverIndex] = useState(0);
  const photo = photos[index];
  const image = `${mediaPath}/${photo.file}.webp`;

  useEffect(() => {
    if (open) return undefined;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rotation = window.setInterval(() => {
      if (!document.hidden && !motion.matches) {
        setCoverIndex((current) => (current + 1) % photos.length);
      }
    }, 7000);

    return () => window.clearInterval(rotation);
  }, [open]);

  const move = (step) => setIndex((current) => (current + step + photos.length) % photos.length);

  return (
    <>
      <button
        type="button"
        className="panel photography-tile"
        id="photography"
        aria-label={copy.open}
        aria-haspopup="dialog"
        onClick={() => {
          setIndex(coverIndex);
          setOpen(true);
        }}
      >
        {photos.map(({ file }, position) => (
          <img
            key={file}
            src={`${mediaPath}/${file}.webp`}
            alt=""
            className={position === coverIndex ? "photography-cover-current" : undefined}
            loading="lazy"
          />
        ))}
        <span className="panel-heading photography-heading">
          <span className="panel-title photography-title">{copy.title}</span>
          <Camera className="widget-icon" aria-hidden="true" />
        </span>
      </button>
      {open && (
        <DetailDialog title={copy.title} closeLabel={copy.close} onClose={() => setOpen(false)}>
          <div className="photography-gallery">
            <div className="photography-frame">
              {photo.video ? (
                <video
                  src={`${mediaPath}/${photo.file}.mp4`}
                  poster={image}
                  aria-label={photo[locale]}
                  controls
                  playsInline
                  preload="metadata"
                />
              ) : (
                <img src={image} alt={photo[locale]} />
              )}
            </div>
            <div className="photography-gallery-controls">
              <button type="button" className="icon-button" aria-label={copy.previous} onClick={() => move(-1)}>
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <span className="quiet" role="status">{index + 1} / {photos.length}</span>
              <button type="button" className="icon-button" aria-label={copy.next} onClick={() => move(1)}>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </DetailDialog>
      )}
    </>
  );
};
