import { useState } from "react";
import { Pencil, Play, Users } from "lucide-react";
import { DetailDialog } from "../components/DetailDialog";
import { Counter } from "../games/GameControls";
import { Bottle, Coin, Draw, Ladder } from "../games/LuckGames";
import { Balloons, Potato, UpDown } from "../games/PartyGames";
import { Challenge } from "../games/Challenges";
import { TableContext, useGame } from "../games/table";
import { useLocale } from "../lib/locale";
import "../games/games.css";

const min = 2;
const max = 8;

function catalog(t) {
  return [
    {
      id: "bottle", game: Bottle, hue: "mint",
      name: t("Spin the Bottle", "병 돌리기"), hint: t("Where will it point?", "병이 가리키는 사람은?"),
      rules: t("Spin once. Whoever the bottle points to is picked.", "병을 돌려서 병 입구가 가리키는 사람을 뽑아요."),
    },
    {
      id: "draw", game: Draw, hue: "lilac",
      name: t("Lucky Draw", "랜덤 뽑기"), hint: t("Pick one or more", "한 명부터 여러 명까지"),
      rules: t("Choose how many names to draw. Each person can only be picked once.", "몇 명을 뽑을지 정해요. 한 사람은 한 번만 뽑혀요."),
    },
    {
      id: "ladder", game: Ladder, hue: "sky",
      name: t("Ladder Game", "사다리 타기"), hint: t("Find the hidden star", "숨은 별 찾기"),
      rules: t("Tap a player to follow their path down. Keep picking until someone finds the star!", "참가자를 누르면 사다리를 내려가요. 별이 나올 때까지 한 명씩 골라 보세요!"),
    },
    {
      id: "dice", game: Challenge, hue: "rose",
      name: t("Dice Duel", "주사위 대결"), hint: t("Highest total wins", "두 눈의 합이 높으면 승리"),
      rules: t("Pass the phone after each roll. The highest sum of two dice wins.", "차례대로 주사위 두 개를 굴려요. 두 눈의 합이 가장 큰 사람이 이겨요."),
    },
    {
      id: "coin", game: Coin, hue: "honey",
      name: t("Coin Flip", "동전 던지기"), hint: t("Heads or tails?", "앞면일까, 뒷면일까?"),
      rules: t("Call heads (star) or tails (moon) before you flip.", "던지기 전에 앞면(별)과 뒷면(달) 중 하나를 골라요."),
    },
    {
      id: "balloons", game: Balloons, hue: "rose",
      name: t("Balloon Pop", "풍선 복불복"), hint: t("Dodge the hidden star", "별이 든 풍선 피하기"),
      rules: t("Take turns popping one balloon each. Find the hidden star and you’re out!", "돌아가며 풍선을 하나씩 터뜨려요. 별이 든 풍선을 고른 사람이 걸려요!"),
    },
    {
      id: "clock", game: Challenge, hue: "sky",
      name: t("Five Seconds", "5초 맞히기"), hint: t("Trust your inner clock", "감으로 딱 5초 재기"),
      rules: t("Tap Start, count silently, then tap Stop. Closest to 5 seconds wins.", "시작을 누른 후 마음속으로 5초를 세고 멈춰요. 5초에 가장 가까운 사람이 이겨요."),
    },
    {
      id: "potato", game: Potato, hue: "honey",
      name: t("Hot Potato", "뜨거운 감자"), hint: t("Pass before time’s up", "시간이 끝나기 전에 패스"),
      rules: t("Tap to pass the potato, then hand over the phone. Whoever holds it when time runs out loses.", "버튼을 누르고 다음 사람에게 휴대폰을 넘겨요. 시간이 끝날 때 화면에 이름이 뜬 사람이 걸려요."),
    },
    {
      id: "guess", game: UpDown, hue: "mint",
      name: t("Up or Down", "업다운"), hint: t("Guess the number", "1부터 100 사이의 숫자"),
      rules: t("Take turns guessing a number from 1 to 100. Follow the hints to find it first.", "돌아가며 1부터 100 사이의 숫자를 맞혀 보세요. 힌트를 보고 먼저 맞히면 승리!"),
    },
    {
      id: "reaction", game: Challenge, hue: "lilac",
      name: t("Quick Tap", "반응속도 대결"), hint: t("Tap on green", "초록색이 되면 터치"),
      rules: t("Tap Start, then tap again as soon as you see green. A false start means a retry. Fastest wins.", "시작을 누르고 초록색이 되면 바로 터치하세요. 너무 빨리 누르면 다시 도전해요. 가장 빠른 사람이 이겨요."),
    },
  ];
}

function PlayerEditor() {
  const { names, count, save, t, fallback } = useGame();
  const [size, setSize] = useState(count);
  const [draft, setDraft] = useState(names);
  const active = draft.slice(0, size).map((name, i) => name.trim() || fallback(i));
  const duplicate = new Set(active.map(name => name.toLowerCase())).size < size;
  return (
    <form className="game-room player-editor" onSubmit={event => {
      event.preventDefault();
      if (!duplicate) save(size, draft);
    }}>
      <Counter min={min} max={max} value={size} label={t(size + " players", size + "명")} change={setSize} />
      <div className="player-inputs">
        {active.map((_, i) => (
          <label key={i}>
            <span>{i + 1}</span>
            <input aria-label={fallback(i)} placeholder={fallback(i)} value={draft[i]} maxLength={12}
              autoComplete="off" onChange={event => setDraft(draft.map((name, j) => i === j ? event.target.value : name))} />
          </label>
        ))}
      </div>
      {duplicate && <p role="alert">{t("Use a different name for each player.", "이름이 겹치지 않게 입력해 주세요.")}</p>}
      <button className="game-action" disabled={duplicate}>{t("Done", "완료")}</button>
    </form>
  );
}

export default function MiniGames() {
  const { copy, locale } = useLocale();
  const t = (en, ko) => locale === "ko" ? ko : en;
  const [count, setCount] = useState(4);
  const [names, setNames] = useState(() => Array(max).fill(""));
  const [open, setOpen] = useState(null);
  const [round, setRound] = useState(0);
  const games = catalog(t);
  const current = games.find(item => item.id === open);
  const Game = current?.game;
  const fallback = i => {
    const seat = i + 1;
    let label = t("Player " + seat, seat + "번");
    while (names.some(name => name.toLowerCase() === label.toLowerCase())) label = "#" + label;
    return label;
  };
  const players = names.slice(0, count).map((name, i) => name || fallback(i));
  const close = () => setOpen(null);
  function save(size, draft) {
    setNames(draft.map((name, i) => i < size ? name.trim() : ""));
    setCount(size);
    close();
  }

  return (
    <TableContext.Provider value={{ t, players, names, count, fallback, save, again: () => setRound(r => r + 1) }}>
      <div className="games-page">
        <header className="games-intro">
          <div>
            <h1>{copy.nav.games}</h1>
            <p>{copy.gamesIntro}</p>
          </div>
          <div className="table-controls">
            <Counter min={min} max={max} value={count} label={t(count + " players", count + "명")}
              change={size => save(size, names)} />
            <button className="edit-players" onClick={() => setOpen("players")} aria-haspopup="dialog">
              <Pencil size={15} aria-hidden />{t("Edit names", "이름 설정")}
            </button>
          </div>
        </header>
        <div className="games-grid">
          {games.map(({ id, name, hint, hue }) => (
            <button key={id} className="panel game-card" data-hue={hue} onClick={() => setOpen(id)}
              aria-haspopup="dialog" aria-labelledby={id + "-label"} aria-describedby={id + "-hint"}>
              <span className="game-card-heading">
                <span id={id + "-label"} className="panel-title">{name}</span>
                <span className="game-play"><Play size={13} fill="currentColor" aria-hidden /></span>
              </span>
              <span className="game-hint" id={id + "-hint"}>{hint}</span>
              <span className="game-art" aria-hidden>
                <img src={`/games/${id}.svg`} alt="" />
              </span>
            </button>
          ))}
        </div>
        {open && (
          <DetailDialog title={current?.name ?? t("Players", "참가자 설정")}
            closeLabel={t("Close", "닫기")} onClose={close}
            icon={current ? <img className="game-icon" width="40" height="40" src={`/games/${open}.svg`} alt="" /> : <Users size={22} aria-hidden />}
            subtitle={<p className="game-rule">{current?.rules ?? t("Leave names blank to use player numbers.", "이름을 비워 두면 번호로 참여해요.")}</p>}>
            {Game ? <div className="game-room"><Game key={round} game={open} /></div> : <PlayerEditor />}
          </DetailDialog>
        )}
      </div>
    </TableContext.Provider>
  );
}
