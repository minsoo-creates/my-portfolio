import { useState } from "react";
import { Outcome } from "./GameControls";
import { narrowRange, randomIndex } from "./rounds";
import { motionDelay, useGame, useRoundTimer } from "./table";

export function Balloons() {
  const { players, t } = useGame();
  const [surprise] = useState(() => randomIndex(12));
  const [popped, setPopped] = useState([]);
  const [stage, setStage] = useState("ready");
  const after = useRoundTimer();
  const current = popped.at(-1);
  const caught = current === surprise;
  const next = players[popped.length % players.length];
  const player = players[(popped.length - 1) % players.length];

  function pop(index) {
    if (stage !== "ready" || popped.includes(index)) return;
    setStage("popping");
    setPopped([...popped, index]);
    after(() => setStage("result"), motionDelay(680));
  }

  return (
    <>
      <div className="balloon-board">
        {Array.from({ length: 12 }, (_, i) => {
          const bursting = stage === "popping" && current === i;
          const opened = popped.includes(i);
          return (
            <button key={i} type="button" disabled={stage !== "ready" || opened}
              style={{ "--hue": i * 100 + "deg" }} data-burst={bursting}
              aria-label={t("Balloon " + (i + 1), (i + 1) + "번 풍선")} onClick={() => pop(i)}>
              {(!opened || bursting) && <img src="/games/balloon.svg" alt="" />}
              {bursting && <span className="balloon-burst" aria-hidden>
                {Array.from({ length: 10 }, (_, j) => <i key={j} style={{ "--i": j }} />)}
              </span>}
              {opened && <span className="balloon-mark">{i === surprise ? "★" : "✓"}</span>}
            </button>
          );
        })}
      </div>
      <p className="game-result" role="status">{stage === "ready" ? t(next + "’s turn", next + " 차례") : player}</p>
      {stage === "result" && (
        <Outcome kind={caught ? "caught" : "safe"}
          title={caught ? t("Caught!", "걸렸어요!") : t("Safe!", "통과!")}
          detail={caught ? t("You popped the balloon with the star.", "별이 든 풍선을 터뜨렸어요.") : t("Up next · ", "다음 차례 · ") + next}
          onContinue={caught ? undefined : () => setStage("ready")}>
          {player}
        </Outcome>
      )}
    </>
  );
}

export function UpDown() {
  const { players, t } = useGame();
  const [secret] = useState(() => 1 + randomIndex(100));
  const [[low, high], setRange] = useState([1, 100]);
  const [history, setHistory] = useState([]);
  const last = history.at(-1);
  const player = players[history.length % players.length];

  function guess(event) {
    event.preventDefault();
    const field = event.currentTarget.elements.guess;
    const value = field.valueAsNumber;
    if (!Number.isInteger(value) || value < low || value > high) return;
    setHistory([...history, value]);
    setRange(narrowRange([low, high], secret, value));
    field.value = "";
    field.blur();
  }

  return (
    <>
      <div className="game-center" aria-live="polite">
        <span>{last && last !== secret ? last + (last < secret ? t(" ↑ Higher", " ↑ 업") : t(" ↓ Lower", " ↓ 다운"))
          : t("Secret number", "비밀 숫자")}</span>
        <strong>{low === high ? low : low + " – " + high}</strong>
      </div>
      {last === secret
        ? <Outcome kind="win" title={t("Correct!", "정답!")} detail={t("The number was ", "정답은 ") + secret + t(".", "입니다.")}>
          {players[(history.length - 1) % players.length]}
        </Outcome>
        : (
          <form className="guess-form" onSubmit={guess}>
            <label htmlFor="secret-guess">{t(player + "’s turn", player + " 차례")}</label>
            <input id="secret-guess" name="guess" type="number" required inputMode="numeric"
              autoComplete="off" min={low} max={high} placeholder={low + " – " + high} />
            <button className="game-action">{t("Guess", "확인")}</button>
          </form>
        )}
    </>
  );
}

export function Potato() {
  const { players, t } = useGame();
  const [stage, setStage] = useState("ready");
  const [holder, setHolder] = useState(0);
  const after = useRoundTimer();
  const next = (holder + 1) % players.length;
  function start() {
    setStage("passing");
    after(() => setStage("done"), 7000 + randomIndex(11001));
  }
  return (
    <>
      <div className="game-center">
        <img className={stage === "passing" ? "game-shake" : ""} src="/games/potato.svg" alt="" />
        <span role="status">{stage === "done" ? t("Time’s up!", "시간 종료!") : players[holder]}</span>
      </div>
      {stage === "done" ? <Outcome kind="caught" title={t("Time’s up!", "시간 종료!")} detail={t("Caught holding the potato!", "감자를 들고 있다가 걸렸어요!")}>{players[holder]}</Outcome> : (
        <button className="game-action" onClick={stage === "ready" ? start : () => setHolder(next)}>
          {stage === "ready" ? t("Start", "시작") : t("Pass to " + players[next], players[next] + "에게 넘기기")}
        </button>
      )}
    </>
  );
}
