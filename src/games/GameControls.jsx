import { Check, RotateCcw, Star, Trophy, X } from "lucide-react";
import { Children, useId, useLayoutEffect, useRef } from "react";
import { useGame } from "./table";

/**
 * @param {{ children: import("react").ReactNode, title: string, detail?: string,
 *   kind?: "pick"|"win"|"miss"|"safe"|"caught"|"coin", image?: string, onContinue?: () => void }} props
 */
// eslint-disable-next-line react/prop-types -- Typed above.
export function Outcome({ children, title, detail, kind = "pick", image, onContinue }) {
  const { again, t } = useGame();
  const dialog = useRef(null);
  const heading = useId();
  const Medal = { win: Trophy, miss: X, safe: Check }[kind] ?? Star;

  useLayoutEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <>
      <dialog ref={dialog} className="panel result-dialog" data-kind={kind} aria-labelledby={heading}
        onClick={event => {
          if (event.currentTarget === event.target) dialog.current.close();
        }}
        onClose={event => {
          // Escape and outside taps dismiss only this layer, never the game below it.
          event.stopPropagation();
          if (event.currentTarget.returnValue === "again") again();
          else onContinue?.();
        }}>
        <div className="result-sheet">
          <button type="button" className="icon-button result-close" aria-label={t("Close result", "결과 닫기")}
            onClick={() => dialog.current.close()}><X size={18} aria-hidden /></button>
          <div className="result-art" aria-hidden>
            {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--i": i }} />)}
            {image ? <img src={image} alt="" /> : (
              <span><Medal size={49} strokeWidth={2.4} fill={Medal === Star ? "currentColor" : "none"} /></span>
            )}
          </div>
          <h3 id={heading}>
            <span className="result-title">{title}</span>
            {Children.count(children) > 1 ? (
              <span className="result-names">{Children.map(children, name => <b>{name}</b>)}</span>
            ) : children}
          </h3>
          {detail && <p>{detail}</p>}
          <button type="button" className="game-action" onClick={() => dialog.current.close(onContinue ? "next" : "again")}>
            {onContinue ? t("Continue", "계속하기") : <><RotateCcw size={17} aria-hidden />{t("Play again", "다시 하기")}</>}
          </button>
        </div>
      </dialog>
      {!onContinue && (
        <div className="result-options">
          <button type="button" onClick={() => dialog.current.showModal()}>{t("View result", "결과 보기")}</button>
          <button type="button" className="game-action" onClick={again}>{t("Play again", "다시 하기")}</button>
        </div>
      )}
    </>
  );
}

/** @param {{ value: number, min: number, max: number, label: string, change: Function, disabled?: boolean }} props */
// eslint-disable-next-line react/prop-types -- Typed above.
export function Counter({ value, min, max, label, change, disabled = false }) {
  const { t } = useGame();
  return (
    <div className="game-counter">
      <button type="button" disabled={disabled || value <= min} aria-label={t("Decrease", "줄이기")}
        onClick={() => change(value - 1)}>−</button>
      <span aria-live="polite">{label}</span>
      <button type="button" disabled={disabled || value >= max} aria-label={t("Increase", "늘리기")}
        onClick={() => change(value + 1)}>+</button>
    </div>
  );
}
