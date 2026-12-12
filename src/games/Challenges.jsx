import { useRef, useState } from "react";
import { Outcome } from "./GameControls";
import { randomIndex } from "./rounds";
import { motionDelay, useGame, useRoundTimer } from "./table";

const faces = [[5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];

/** @param {{ game: "dice" | "reaction" | "clock" }} props */
// eslint-disable-next-line react/prop-types -- Typed above.
export function Challenge({ game }) {
  const { players, t } = useGame();
  const [scores, setScores] = useState([]);
  const [dice, setDice] = useState([5, 4]);
  const [stage, setStage] = useState("ready");
  const started = useRef();
  const after = useRoundTimer();
  const player = players[scores.length];
  const format = value => {
    if (game === "clock") return (value / 1000).toFixed(3) + t(" s", "초");
    return game === "reaction" ? value + " ms" : String(value);
  };
  function finish(score) {
    setScores([...scores, score]);
    setStage("ready");
  }
  function roll() {
    const pair = [1 + randomIndex(6), 1 + randomIndex(6)];
    setStage("rolling");
    after(() => {
      setDice(pair);
      finish(pair[0] + pair[1]);
    }, motionDelay(660));
  }
  function timeTap() {
    if (stage === "wait") {
      after(() => setStage("ready"), 1100);
      setStage("early");
    } else if (stage === "go") {
      finish(Math.round(performance.now() - started.current));
    } else if (game === "clock") {
      started.current = performance.now();
      setStage("go");
    } else {
      setStage("wait");
      after(() => {
        started.current = performance.now();
        setStage("go");
      }, 1400 + randomIndex(3001));
    }
  }

  const ranks = scores.map(value => {
    if (game === "clock") return Math.abs(5000 - value);
    return game === "dice" ? -value : value;
  });
  const winners = players.filter((_, i) => ranks[i] === Math.min(...ranks));
  const instructions = {
    ready: t("Start", "시작"),
    wait: t("Wait…", "기다려…"),
    early: t("Too soon! Retry", "너무 빨라요! 다시 시도"),
    go: game === "clock" ? t("Stop", "멈추기") : t("Tap!", "지금!"),
  };

  return (
    <>
      {game === "dice" ? (
        <div className="dice-board">
          {dice.map((face, index) => (
            <span key={index} className={stage === "rolling" ? "game-shake" : ""} aria-label={String(face)}>
              {faces[face - 1].map(dot => (
                <i key={dot} style={{ gridArea: Math.ceil(dot / 3) + "/" + ((dot - 1) % 3 + 1) }} />
              ))}
            </span>
          ))}
        </div>
      ) : player && (
        <button className="game-pad" data-stage={stage} disabled={stage === "early"} onClick={timeTap}>
          <span>{player}</span>
          <strong>{instructions[stage]}</strong>
        </button>
      )}
      <div className="game-scores" aria-live="polite">
        {players.map((name, i) => (
          <span key={name} className={(player ? player === name : winners.includes(name)) ? "selected" : ""}>
            <span>{name}</span>
            <strong>{i < scores.length ? format(scores[i]) : "–"}</strong>
          </span>
        ))}
      </div>
      {!player ? (
        <Outcome kind="win" title={winners.length === 1 ? t("Winner!", "우승!") : t("Tie!", "공동 1위!")}
          detail={game === "clock"
            ? t("Off by ", "5초와의 차이 · ") + format(Math.min(...ranks))
            : format(scores[players.indexOf(winners[0])]) + (game === "dice" ? t(" points", "점") : "")}>
          {winners}
        </Outcome>
      ) : game === "dice" && (
        <button className="game-action" disabled={stage === "rolling"} onClick={roll}>
          {stage === "rolling" ? t("Rolling…", "굴리는 중…") : t(player + " · Roll", player + " · 굴리기")}
        </button>
      )}
    </>
  );
}
