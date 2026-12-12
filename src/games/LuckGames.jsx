import { useState } from "react";
import { Counter, Outcome } from "./GameControls";
import { drawPlayers, makeLadder, randomIndex, traceLadder } from "./rounds";
import { motionDelay, useGame, useRoundTimer } from "./table";

// Seat numbers match the name editor. Always show full names in the result.
function seatLabels(players, limit) {
  return players.map((name, index) => {
    const width = /^[a-z0-9 ]+$/i.test(name) ? name.length * 0.65 : name.length;
    return width <= limit ? name : String(index + 1);
  });
}

export function Bottle() {
  const { players, t } = useGame();
  const [rotation, setRotation] = useState(0);
  const [picked, setPicked] = useState(null);
  const after = useRoundTimer();
  const seats = seatLabels(players, 5);

  function spin() {
    const index = randomIndex(players.length);
    setRotation(1440 + 360 * index / players.length);
    after(() => setPicked(index), motionDelay(2250));
  }

  return (
    <>
      <div className="bottle-board">
        {players.map((name, index) => {
          const angle = 2 * Math.PI * index / players.length;
          return (
            <span key={index} title={name} className={picked === index ? "selected" : ""}
              style={{ left: (50 + 37 * Math.sin(angle)) + "%", top: (50 - 42 * Math.cos(angle)) + "%" }}>
              {seats[index]}
            </span>
          );
        })}
        <img src="/games/bottle.svg" alt="" style={{ transform: "rotate(" + rotation + "deg)" }} />
      </div>
      {picked !== null ? <Outcome title={t("Picked!", "당첨!")}>{players[picked]}</Outcome> : (
        <button className="game-action" disabled={rotation > 0} onClick={spin}>
          {rotation ? t("Spinning…", "돌아가는 중…") : t("Spin", "병 돌리기")}
        </button>
      )}
    </>
  );
}

export function Draw() {
  const { players, t } = useGame();
  const [count, setCount] = useState(1);
  const [picked, setPicked] = useState([]);
  const [dealt, setDealt] = useState(0);
  const [done, setDone] = useState(false);
  const after = useRoundTimer();

  function choose() {
    const selection = drawPlayers(players, count);
    setPicked(selection);
    function deal(index) {
      setDealt(index + 1);
      after(() => {
        if (index + 1 < count) deal(index + 1);
        else setDone(true);
      }, motionDelay(1260));
    }
    deal(0);
  }

  return (
    <>
      <div className="draw-pool">
        <div className="draw-deck" aria-hidden>
          <div key={dealt} className={dealt ? "draw-card dealing" : "draw-card"}>
            <div className="draw-back"><span>★</span></div>
            <div className="draw-face"><span>★</span>{picked[dealt - 1]}</div>
          </div>
        </div>
        <div className="game-chips">
          {players.map(name => (
            <span key={name} className={picked.slice(0, dealt).includes(name) ? "selected" : ""}>{name}</span>
          ))}
        </div>
      </div>
      {done ? <Outcome title={t("Picked!", "당첨!")}>{picked}</Outcome> : (
        <>
          <Counter value={count} min={1} max={players.length - 1} disabled={dealt > 0}
            label={t("Pick " + count, count + "명 뽑기")} change={setCount} />
          <button className="game-action" disabled={dealt > 0} onClick={choose}>
            {dealt ? t("Drawing ", "뽑는 중 ") + dealt + " / " + count : t("Draw", "뽑기")}
          </button>
        </>
      )}
    </>
  );
}

export function Coin() {
  const { t } = useGame();
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState("");
  const after = useRoundTimer();
  const heads = t("Heads", "앞면");
  const tails = t("Tails", "뒷면");

  function flip() {
    const isHeads = randomIndex(2) === 0;
    setRotation(isHeads ? 1800 : 1980);
    after(() => setResult(isHeads ? heads : tails), motionDelay(1450));
  }
  return (
    <>
      <div className="coin-board">
        <div className="coin-flipper" style={{ transform: "rotateX(" + rotation + "deg)" }}>
          <img src="/games/coin.svg" alt={heads} />
          <img src="/games/tails.svg" alt={tails} />
        </div>
      </div>
      {result ? <Outcome kind="coin" title={t("Coin flip", "동전 던지기")} image={result === heads ? "/games/coin.svg" : "/games/tails.svg"}>{result}</Outcome> : (
        <button className="game-action" disabled={rotation > 0} onClick={flip}>
          {rotation ? t("Flipping…", "던지는 중…") : t("Flip coin", "동전 던지기")}
        </button>
      )}
    </>
  );
}

export function Ladder() {
  const { players, t } = useGame();
  const [{ bridges, prize }] = useState(() => makeLadder(players.length));
  const [routes, setRoutes] = useState([]);
  const [stage, setStage] = useState("ready");
  const after = useRoundTimer();
  const latest = routes.at(-1);
  const found = latest?.exit === prize;
  const x = col => (col + 0.5) * 320 / players.length;
  const y = row => row * 208 / (bridges.length + 1) + 6;
  const columns = players.length <= 4 ? players.length : Math.ceil(players.length / 2);

  function choose(start) {
    if (stage !== "ready" || routes.some(route => route.start === start)) return;
    setRoutes([...routes, traceLadder(bridges, start)]);
    setStage("tracing");
    after(() => {
      setStage("landed");
      after(() => setStage("result"), motionDelay(420));
    }, motionDelay(2050));
  }

  return (
    <>
      <div className="ladder-board">
        <div className="ladder-players" style={{ "--columns": columns }}>
          {players.map((name, i) => (
            <button key={name} type="button" aria-label={name} title={name}
              className={stage !== "ready" && latest?.start === i ? "selected" : ""}
              disabled={stage !== "ready" || routes.some(route => route.start === i)}
              onClick={() => choose(i)}>
              <b>{i + 1}</b><span>{name}</span>
            </button>
          ))}
        </div>
        <div className="ladder-track">
          <div className="ladder-lanes" aria-hidden>
            {players.map((name, i) => <span key={name} className={stage !== "ready" && latest?.start === i ? "selected" : ""}>{i + 1}</span>)}
          </div>
          <svg viewBox="0 0 320 220" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
            <g opacity="0.28">
              {players.map((name, i) => <path key={name} d={`M${x(i)} 6V214`} />)}
              {bridges.map((left, i) => <path key={i} d={`M${x(left)} ${y(i + 1)}H${x(left + 1)}`} />)}
            </g>
            {routes.map(route => {
              const active = latest === route && stage !== "ready";
              const points = route.path.map(([col, row]) => x(col) + "," + y(row)).join(" ");
              return (
                <g key={route.start} className={active ? "ladder-current" : "ladder-used"}>
                  <polyline className="ladder-route" pathLength="1" strokeWidth="5" strokeLinejoin="round" points={points} />
                  {active && <polyline className="ladder-dot" pathLength="1" strokeWidth="10" points={points} />}
                </g>
              );
            })}
          </svg>
          <div className="ladder-lanes ladder-exits" aria-hidden>
            {players.map((name, i) => {
              const opened = routes.some(route => route.exit === i && (route !== latest || stage !== "tracing"));
              return <span key={name} data-open={opened}>{!opened ? "?" : i === prize ? "★" : "×"}</span>;
            })}
          </div>
        </div>
      </div>
      <p className="ladder-status" role="status">
        {stage === "ready" ? t("Pick a player", "참가자를 선택하세요")
          : stage === "tracing" ? t("Following ", "내려가는 중 · ") + players[latest.start] : players[latest.start]}
      </p>
      {stage === "result" && (
        <Outcome kind={found ? "pick" : "miss"}
          title={found ? t("Found the star!", "별을 찾았어요!") : t("No star this time", "꽝!")}
          detail={found ? t("The star was in lane ", "별이 숨어 있던 곳은 ") + (prize + 1) + t(".", "번 칸이에요.")
            : t("Try another player on this ladder.", "같은 사다리에서 다음 참가자를 골라 주세요.")}
          onContinue={found ? undefined : () => setStage("ready")}>
          {players[latest.start]}
        </Outcome>
      )}
    </>
  );
}
