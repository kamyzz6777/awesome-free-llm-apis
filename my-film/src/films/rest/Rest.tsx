import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import voiceover from "./voiceover.json";
import voiceDurations from "./voiceover-durations.json";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Pose } from "../../components/Body";
import {
  Bed,
  Board,
  ChalkDefs,
  ChalkShadow,
  ChalkTitle,
  Counter,
  FLOOR,
  Hero,
  Holding,
  K,
  Letterbox,
  Light,
  Narrator,
  PopUp,
  Sfx,
  ShadowSays,
  boil,
  fade,
  hash,
  line,
  poly,
  rect,
  sketch,
  hand,
  stroke,
  titleCues,
} from "../../components/chalk/chalk";
import {
  Activity,
  FRIEND,
  LIT_AT_START,
  NARRATOR,
  SHADOW_LINES,
  T,
  TALLIES,
  TITLE,
  friendLit,
  friendWave,
  headlampOn,
  lampOn,
  nightAt,
  phoneGlow,
  shadowState,
  shotAt,
  windowDarkAt,
} from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const HERO_X = 960;
const LAMP_X = 720;

// ---------------------------------------------------------------- the hero's acting
const heroPose = (f: number): Pose => {
  const p: Pose = { browAngle: 0.2, mouth: 0.3, lookX: 10 };
  const blinkCycle = f % 110;
  p.blink = blinkCycle < 3 ? [0.5, 1, 0.5][blinkCycle] : 0;
  const breathe = Math.sin(f / 14) * 0.012;
  p.squashY = 1 + breathe;
  p.squashX = 1 - breathe * 0.6;

  if (f < T.sitUp) {
    // awake in bed: puzzled brows
    const puzzled = interpolate(f, [90, 130], [0, 1], clamp);
    p.browAngle = -0.8 * puzzled;
    p.browLift = 6 * puzzled;
    p.mouth = -0.2 * puzzled;
    p.blink = f > 200 && f < 206 ? 1 : 0; // one slow blink, eyes stay open
  } else if (f < T.friendOn1) {
    // stretch, delighted
    const s = interpolate(f, [T.stand + 10, T.stand + 30, T.stand + 70, T.stand + 90], [0, 1, 1, 0], clamp);
    p.armRaise = s;
    p.squashY = (p.squashY ?? 1) * (1 + s * 0.08);
    p.squashX = (p.squashX ?? 1) * (1 - s * 0.05);
    p.browLift = 8;
    p.mouth = 0.7;
    p.browAngle = -0.2;
  } else if (f < T.montage) {
    const waving = f > T.buzz1 + 10 && f < T.buzz1 + 150;
    p.armRaise = waving ? 0.7 + 0.25 * Math.sin(f / 3) : 0;
    p.mouth = 0.8;
    p.browLift = 6;
    p.lookX = f > T.friendOn1 && f < T.friendOn1 + 60 ? 24 : 16;
  } else if (f < T.friendOn2) {
    // headlamp scene
    const reach = interpolate(f, [T.headlampAt - 30, T.headlampAt - 10, T.headlampAt + 10, T.headlampAt + 30], [0, 0.85, 0.85, 0], clamp);
    p.armRaise = reach;
    p.mouth = 0.8;
    p.browLift = f > T.headlampAt ? 8 : 2;
  } else if (f < T.beats) {
    // reading; the phone buzzes and he ignores it
    p.armRaise = 0.35;
    const glance = f >= T.buzz2 && f < T.phoneCU[1] + 30;
    p.lookX = glance ? -16 : 6;
    p.mouth = glance ? 0 : 0.1;
    p.browAngle = f > T.shadowIn ? 0.9 : 0.3;
    p.mouth = f > T.shadowIn ? -0.1 : p.mouth;
  } else if (f < T.night100) {
    p.armRaise = 0.35;
    p.browAngle = 0.7;
    p.mouth = -0.2;
    p.lookX = 18;
  } else if (f < T.switchCU[1]) {
    // night 100: everything done, no one left
    const sink = interpolate(f, [T.night100 + 60, T.night100 + 300], [0, 1], clamp);
    p.browAngle = 0.4 - sink * 1.6;
    p.browLift = sink * 5;
    p.mouth = -0.2 - sink * 0.6;
    p.lookX = f >= T.look ? 26 : 10;
  } else if (f < T.friendOn3) {
    p.browAngle = -1.1;
    p.browLift = 4;
    p.mouth = -0.5;
    p.lookX = 22;
  } else {
    // the friend's light comes back on
    const surprise = interpolate(f, [T.friendOn3, T.friendOn3 + 12], [0, 1], clamp);
    p.browLift = 12 * surprise;
    p.browAngle = -1.1 + surprise * 0.9;
    p.mouth = f > T.pick ? 0.9 : -0.2 + surprise * 0.3;
    p.mouthOpen = f > T.friendOn3 && f < T.friendOn3 + 30 ? 0.5 : 0;
    p.lookX = 24;
    p.armRaise = f >= T.pick && f < T.wave3[0] ? 0.5 : f >= T.wave3[0] ? 0.75 + 0.2 * Math.sin(f / 3) : 0;
  }
  return p;
};

const heroHolding = (f: number): Holding => {
  if (f >= T.friendOn2 && f < T.night100) return "book";
  if (f >= T.pick) return "phone";
  return null;
};

// ---------------------------------------------------------------- the room
const BedFrame: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <path d={rect(120, 600, 30, FLOOR - 600, k, 2)} {...stroke()} />
    <path d={rect(150, 740, 470, 50, k + 1, 2)} {...stroke()} />
    <path d={line(165, 790, 165, FLOOR, k + 2)} {...stroke()} />
    <path d={line(600, 790, 600, FLOOR, k + 3)} {...stroke()} />
    <ellipse cx={215} cy={722} rx={58} ry={20} {...stroke()} />
  </g>
);

const Lamp: React.FC<{ k: number; on: boolean }> = ({ k, on }) => {
  const top = FLOOR - 150;
  const x = LAMP_X;
  return (
    <g>
      <path d={rect(x - 110, top, 220, 16, k + 10)} {...stroke()} />
      <path d={line(x - 90, top + 16, x - 90, FLOOR, k + 11)} {...stroke()} />
      <path d={line(x + 90, top + 16, x + 90, FLOOR, k + 12)} {...stroke()} />
      <path d={rect(x - 34, top - 12, 68, 12, k + 13)} {...stroke()} />
      <path d={line(x, top - 100, x, top - 12, k + 14)} {...stroke()} />
      <path
        d={poly([[x - 34, top - 160], [x + 34, top - 160], [x + 62, top - 96], [x - 62, top - 96]], k + 15, 2)}
        {...stroke()}
        fill={K.warm}
        fillOpacity={on ? 0.55 : 0}
      />
    </g>
  );
};

const PhoneOnTable: React.FC<{ k: number; lit: number; f: number }> = ({ k, lit, f }) => {
  const shake = lit && (f % 6 < 3) ? 3 : 0;
  return (
    <g transform={`translate(${shake} 0)`}>
      <path d={rect(772, FLOOR - 158, 44, 8, k + 20, 1)} {...stroke(4)} fill={lit ? K.cold : "none"} fillOpacity={0.8} />
    </g>
  );
};

// The view across the street: rooftops, the moon, a block of apartment windows.
const WIN = { x: 1180, y: 170, w: 580, h: 470 };
const winRect = (i: number) => ({ x: 1240 + (i % 4) * 125, y: 330 + Math.floor(i / 4) * 95, w: 75, h: 62 });

const StreetView: React.FC<{ f: number; k: number; dim: number }> = ({ f, k, dim }) => (
  <g>
    <defs>
      <clipPath id="winClip">
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} />
      </clipPath>
    </defs>
    <g clipPath="url(#winClip)">
      <Light id="moon" x={1290} y={225} on={1} f={f} color={K.cold} r={260} rays={9} rayLen={26} inner={44} />
      <circle cx={1290} cy={225} r={30} {...stroke(4)} fill={K.cold} fillOpacity={0.5} />
      <g opacity={dim}>
        <path d={poly([[1180, 300], [1360, 300], [1360, 262], [1420, 262], [1420, 300], [1600, 300], [1600, 240], [1660, 240], [1660, 300], [1780, 300]], k + 30, 2, false)} {...stroke()} />
      </g>
      {Array.from({ length: 12 }, (_, i) => {
        const r = winRect(i);
        const lit = i === FRIEND ? friendLit(f) : LIT_AT_START.includes(i) && f < windowDarkAt(i);
        return (
          <g key={i}>
            {lit ? <Light id={`w${i}`} x={r.x + r.w / 2} y={r.y + r.h / 2} on={1} f={f} r={95} rays={0} /> : null}
            <path d={rect(r.x, r.y, r.w, r.h, k + 40 + i, 1.5)} {...stroke(4)} fill={K.warm} fillOpacity={lit ? 0.55 : 0} opacity={lit ? 1 : dim} />
            {i === FRIEND && lit ? <Friend x={r.x + r.w / 2} y={r.y + r.h} f={f} k={k} /> : null}
          </g>
        );
      })}
    </g>
    {/* window frame and bars, in the gaps between the far windows */}
    <g opacity={dim}>
      <path d={rect(WIN.x, WIN.y, WIN.w, WIN.h, k + 60, 2)} {...stroke(7)} />
      <path d={line(1470, WIN.y, 1470, WIN.y + WIN.h, k + 61)} {...stroke(6)} />
      <path d={line(WIN.x, 408, WIN.x + WIN.w, 408, k + 62)} {...stroke(6)} />
    </g>
  </g>
);

// The friend: a small chalk figure in the window, waving when friendWave().
const Friend: React.FC<{ x: number; y: number; f: number; k: number }> = ({ x, y, f, k }) => {
  const wave = friendWave(f) ? Math.sin(f / 3) * 0.6 : 0;
  const ax = x + 22 + Math.cos(-1.2 + wave) * 4;
  return (
    <g>
      <circle cx={x} cy={y - 40} r={12} {...stroke(4)} fill={K.board} />
      <path d={line(x, y - 28, x, y - 4, k + 70, 1, 2)} {...stroke(4)} />
      <path d={`M ${x + 4} ${y - 22} Q ${x + 16} ${y - 30} ${ax} ${y - 44 - (friendWave(f) ? 4 : -22)}`} {...stroke(4)} />
    </g>
  );
};

const Wide: React.FC<{ f: number }> = ({ f }) => {
  const k = boil(f);
  const on = lampOn(f) === 1;
  const room = on ? 1 : 0.4;
  const sh = shadowState(f);
  const inBed = f < T.stand;
  const sitUp = interpolate(f, [T.sitUp, T.sitUp + 30], [-90, -12], clamp);
  const push =
    f >= T.night100 && f < T.look
      ? interpolate(f, [T.night100, T.look], [1, 1.15], clamp)
      : f >= T.look && f < T.title
        ? 1.15
        : 1;
  const hl = headlampOn(f);
  return (
    <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: `${HERO_X}px ${FLOOR - 300}px` }}>
      <svg width={1920} height={1080}>
        <g filter="url(#chalk)">
          <StreetView f={f} k={k} dim={room} />
        </g>
        <Light id="lamp" x={LAMP_X} y={FLOOR - 250} on={on ? 1 : 0} f={f} />
        {phoneGlow(f) && !(f >= T.pick) ? <Light id="phone" x={794} y={FLOOR - 160} on={1} f={f} color={K.cold} r={180} rays={6} rayLen={24} inner={26} /> : null}
        <ChalkShadow x={sh.x} y={FLOOR} scale={sh.scale} opacity={sh.opacity} f={f} melt={sh.melt} />
        <g filter="url(#chalk)" opacity={room}>
          <path d={line(0, FLOOR, 1920, FLOOR, k + 80, 2, 14)} {...stroke()} />
          <BedFrame k={k} />
          <Lamp k={k} on={on} />
        </g>
        <g filter="url(#chalk)">
          {f < T.pick ? <PhoneOnTable k={k} lit={phoneGlow(f)} f={f} /> : null}
        </g>
        {inBed ? (
          <>
            <Hero x={590} y={705} rotate={f < T.sitUp ? -90 : sitUp} pose={heroPose(f)} f={f} dim={on ? 1 : 0.55} />
            {f < T.sitUp + 10 ? (
              <g transform={`translate(${interpolate(f, [T.sitUp, T.sitUp + 10], [0, 40], clamp)} 0)`}>
                {/* solid fill first (outside the chalk filter, so it really hides his body), then the chalk outline */}
                <path d="M 392 690 Q 520 652 640 694 L 640 792 L 392 792 Z" fill={K.board} />
                <g filter="url(#chalk)" opacity={room}>
                  <path d="M 400 690 Q 520 660 640 700 L 640 790 L 400 790 Z" {...stroke()} fill={K.orange} fillOpacity={0.12} />
                </g>
              </g>
            ) : null}
          </>
        ) : (
          <Hero x={HERO_X} y={FLOOR} pose={heroPose(f)} f={f} dim={on || hl === "on" ? 1 : 0.6} headlamp={hl} holding={heroHolding(f)} phoneLit={phoneGlow(f)} />
        )}
      </svg>
      {T.headlampAt <= f && f < T.headlampAt + 30 ? <PopUp text="+1" at={T.headlampAt} f={f} x={HERO_X + 160} y={FLOOR - 420} /> : null}
      {SHADOW_LINES.map((l, i) => (
        <ShadowSays key={i} text={l.text} opacity={fade(f, l.from, l.to)} x={l.x} y={l.y} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- close-ups
const ClockCU: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <Light id="clock" x={960} y={540} on={1} f={f} color={K.cold} r={600} rays={0} />
      <g filter="url(#chalk)">
        <path d={rect(560, 330, 800, 420, boil(f), 4)} {...stroke(9)} />
        <path d={line(640, 750, 600, 830, boil(f) + 1, 2, 2)} {...stroke(9)} />
        <path d={line(1280, 750, 1320, 830, boil(f) + 2, 2, 2)} {...stroke(9)} />
      </g>
    </svg>
    <div style={{ fontFamily: sketch, fontWeight: 700, fontSize: 300, color: K.cold, filter: "url(#chalk)", marginTop: -20 }}>
      3<span style={{ opacity: Math.floor(f / 15) % 2 ? 0.2 : 1 }}>:</span>00
    </div>
  </AbsoluteFill>
);

const PhoneCU: React.FC<{ f: number; text: string; lit: number; from: number }> = ({ f, text, lit, from }) => {
  const buzzing = f - from < 26 && lit === 1;
  const shake = buzzing ? hash(f, 1) * 8 : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `translateX(${shake}px)` }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <Light id="pcu" x={960} y={540} on={lit} f={f} color={K.cold} r={700} rays={14} rayLen={60} inner={450} />
        <g filter="url(#chalk)">
          <path d={rect(760, 150, 400, 780, boil(f), 4)} {...stroke(9)} fill={K.cold} fillOpacity={0.18 * lit} />
          <path d={line(910, 185, 1010, 185, boil(f) + 1, 1, 2)} {...stroke(6)} />
        </g>
      </svg>
      <div
        style={{
          fontFamily: hand,
          fontSize: 62,
          color: K.chalk,
          border: `5px solid ${K.chalk}`,
          borderRadius: 28,
          padding: "10px 26px",
          filter: "url(#chalk)",
          transform: `scale(${interpolate(f - from, [4, 12], [0.6, 1], clamp)})`,
          opacity: interpolate(f - from, [4, 10], [0, 1], clamp),
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

const WindowCU: React.FC<{ f: number; from: number }> = ({ f, from }) => {
  const k = boil(f);
  const memory = interpolate(f - from, [0, 20, 40, 58], [0, 0.35, 0.35, 0], clamp);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <g filter="url(#chalk)">
        <path d={rect(610, 230, 700, 580, k, 4)} {...stroke(10)} />
        <path d={line(610, 520, 1310, 520, k + 1, 3)} {...stroke(8)} />
        <path d={line(960, 230, 960, 810, k + 2, 3)} {...stroke(8)} />
        {/* a faint memory of the friend waving, rubbed out */}
        <g opacity={memory}>
          <circle cx={800} cy={420} r={60} {...stroke(8)} />
          <path d={line(800, 480, 800, 520, k + 3, 2, 2)} {...stroke(8)} />
          <path d={`M 820 500 Q 880 470 ${900 + Math.sin(f / 3) * 14} 380`} {...stroke(8)} />
        </g>
      </g>
    </svg>
  );
};

const SwitchCU: React.FC<{ f: number }> = ({ f }) => {
  const k = boil(f);
  const pressed = f >= T.press && f < T.press + 8;
  const on = f < T.press ? 1 : 0;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <Light id="sw" x={960} y={-40} on={on} f={f} r={1000} rays={0} />
      <g filter="url(#chalk)" opacity={on ? 1 : 0.4}>
        <path d={rect(900, 120, 120, 520, k, 4)} {...stroke(9)} />
        <path d={rect(560, 640, 800, 260, k + 1, 4)} {...stroke(9)} />
        <path d={rect(820, 590 + (pressed ? 14 : 0), 120, 50 - (pressed ? 14 : 0), k + 2, 3)} {...stroke(9)} fill={K.warm} fillOpacity={on ? 0.6 : 0} />
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- montage activities
const ActivityShot: React.FC<{ f: number; act: Activity; cold: boolean; from: number }> = ({ f, act, cold, from }) => {
  const k = boil(f);
  const t = f - from;
  const sh = shadowState(f);
  const pose: Pose = {
    browAngle: cold ? 0.8 : 0.1,
    browLift: cold ? 0 : 6,
    mouth: cold ? -0.25 : 0.7,
    lookX: 14,
    blink: 0,
  };
  let holding: Holding = null;
  let extra: React.ReactNode = null;
  if (act === "book") {
    pose.armRaise = 0.35;
    holding = "book";
  } else if (act === "dumbbell") {
    pose.armRaise = 0.45 + 0.45 * Math.sin(t / 4);
    pose.squashY = 1 - 0.04 * Math.sin(t / 4);
    holding = "dumbbell";
  } else if (act === "guitar") {
    pose.armRaise = 0.15;
    holding = "guitar";
    extra = (
      <g filter="url(#chalk)">
        {[0, 1].map((i) => {
          const tt = (t + i * 14) % 30;
          return (
            <text key={i} x={1180 + i * 50} y={560 - tt * 5} fontFamily={hand} fontSize={70} fill={K.chalk} opacity={1 - tt / 30}>
              ♪
            </text>
          );
        })}
      </g>
    );
  } else {
    pose.armRaise = 0.4 + 0.15 * Math.sin(t / 2);
    const strokes = [
      [1290, 470, 1420, 430, K.orange],
      [1280, 540, 1460, 520, K.accent],
      [1300, 600, 1440, 610, K.warm],
      [1350, 440, 1380, 620, K.cold],
    ] as const;
    extra = (
      <g filter="url(#chalk)">
        <path d={rect(1250, 400, 240, 250, k, 2)} {...stroke()} />
        <path d={line(1280, 650, 1240, FLOOR, k + 1)} {...stroke()} />
        <path d={line(1460, 650, 1500, FLOOR, k + 2)} {...stroke()} />
        {strokes.map(([x1, y1, x2, y2, c], i) => {
          const r = interpolate(t, [i * 6, i * 6 + 8], [0, 1], clamp);
          return r > 0 ? <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * r} y2={y1 + (y2 - y1) * r} stroke={c} strokeWidth={14} strokeLinecap="round" /> : null;
        })}
      </g>
    );
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <Light id={`act${act}`} x={300} y={330} on={cold ? 0.55 : 1} f={f} r={cold ? 500 : 750} />
      {cold && sh.opacity > 0 ? <ChalkShadow x={560} y={FLOOR} scale={sh.scale * 0.9} opacity={sh.opacity * 0.9} f={f} /> : null}
      <g filter="url(#chalk)">
        <path d={line(0, FLOOR, 1920, FLOOR, k + 5, 2, 14)} {...stroke()} />
      </g>
      {extra}
      <Hero x={900} y={FLOOR} scale={1.3} pose={pose} f={f} headlamp={headlampOn(f)} holding={holding} />
    </svg>
  );
};

// ---------------------------------------------------------------- the film
export const Rest: React.FC = () => {
  const f = useCurrentFrame();
  const shot = shotAt(f);
  const night = nightAt(f);
  const showHud = f >= T.night1 && (shot.kind === "wide" || shot.kind === "activity");

  let content: React.ReactNode = null;
  if (shot.kind === "wide") content = <Wide f={f} />;
  if (shot.kind === "clock") content = <ClockCU f={f} />;
  if (shot.kind === "phone") content = <PhoneCU f={f} text={shot.text} lit={shot.lit} from={shot.from} />;
  if (shot.kind === "activity") content = <ActivityShot f={f} act={shot.act} cold={shot.cold} from={shot.from} />;
  if (shot.kind === "window") content = <WindowCU f={f} from={shot.from} />;
  if (shot.kind === "switch") content = <SwitchCU f={f} />;
  if (shot.kind === "title") content = <ChalkTitle word={TITLE.word} line={TITLE.line} accent={TITLE.accent} t={f - T.title} />;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ChalkDefs f={f} />
      <Board />
      {content}
      {showHud ? <Counter label="NIGHT" value={night.value} changedAt={night.changedAt} tallies={TALLIES} f={f} /> : null}
      {shot.kind === "activity" ? <PopUp text="+1" at={shot.from + 18} f={f} x={1180} y={360} /> : null}
      {NARRATOR.map((n, i) => (
        <Narrator key={i} text={n.text} opacity={fade(f, n.from, n.to)} />
      ))}
      <Letterbox />
      <RestSound />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sound
const RestSound: React.FC = () => {
  const cues = titleCues(TITLE.word);
  const actSound: Record<Activity, { name: string; vol: number }> = {
    book: { name: "page", vol: 0.5 },
    paint: { name: "chalk", vol: 0.5 },
    dumbbell: { name: "thud", vol: 0.4 },
    guitar: { name: "pluck", vol: 0.45 },
  };
  const acts: { at: number; act: Activity }[] = [];
  const ACTS: Activity[] = ["book", "paint", "dumbbell", "guitar"];
  for (let i = 0; i < 12; i++) acts.push({ at: T.montage + i * 36, act: ACTS[i % 4] });
  [0, 1, 2, 4, 5, 6, 7].forEach((k) => acts.push({ at: T.beats + k * 90, act: ACTS[k % 4] }));
  const darkClicks = Array.from({ length: 12 }, (_, i) => windowDarkAt(i)).filter((x) => Number.isFinite(x));
  const counterChanges = new Set<number>();
  for (let f = 0; f < T.title; f++) {
    const n = nightAt(f);
    if (n.changedAt === f && f >= T.night1) counterChanges.add(f);
  }
  return (
    <>
      {/* lamp hum while the lamp is on */}
      <Bed name="hum" from={0} to={T.lampOff1} volume={() => 0.08} />
      <Bed
        name="hum"
        from={T.lampOn1}
        to={T.press}
        volume={(x) => interpolate(x, [0, 10, T.press - T.lampOn1 - 4, T.press - T.lampOn1], [0, 0.08, 0.08, 0], clamp)}
      />
      {/* switches: lamp, headlamp, the friend's window */}
      <Sfx name="switch" at={T.lampOff1} />
      <Sfx name="switch" at={T.lampOn1} />
      <Sfx name="switch" at={T.headlampAt} volume={0.7} />
      <Sfx name="switch" at={T.press} />
      <Sfx name="switch" at={T.headlampOff} volume={0.8} />
      {[T.friendOn1, T.friendOn2, T.friendOff2, T.friendOn3].map((at, i) => (
        <Sfx key={`fw${i}`} name="switch" at={at} volume={0.3} />
      ))}
      {darkClicks.map((at, i) => (
        <Sfx key={`d${i}`} name="switch" at={at} volume={0.3} />
      ))}
      {/* the clock ticking */}
      {[0, 30, 60].map((d) => (
        <Sfx key={`c${d}`} name="tick" at={T.clock[0] + d + 5} volume={0.5} len={6} />
      ))}
      {/* sitting up, phone buzzes */}
      <Sfx name="whoosh" at={T.sitUp} volume={0.35} />
      {[T.buzz1, T.buzz2, T.phoneCU[0], T.buzz3].map((at, i) => (
        <Sfx key={`b${i}`} name="buzz" at={at} volume={0.5} len={20} />
      ))}
      <Sfx name="buzz" at={T.beats + 3 * 90} volume={0.25} len={20} />
      {/* counter pops, tallies, +1, activities */}
      {[...counterChanges].map((at) => (
        <Sfx key={`n${at}`} name="pop" at={at} volume={0.35} len={10} />
      ))}
      {TALLIES.map((at) => (
        <Sfx key={`t${at}`} name="chalk" at={at} volume={0.45} len={8} />
      ))}
      <Sfx name="pop" at={T.headlampAt} volume={0.5} />
      {acts.map(({ at, act }) => (
        <Sfx key={`a${at}`} name={actSound[act].name} at={at + 4} volume={actSound[act].vol} len={act === "guitar" ? 32 : 20} />
      ))}
      {/* the shadow's drone grows with him, then dies with the light */}
      <Bed
        name="drone"
        from={T.shadowIn}
        to={T.shadowMelt[1]}
        volume={(x) =>
          interpolate(
            x + T.shadowIn,
            [T.shadowIn, T.shadowIn + 30, T.night100, T.look, T.shadowMelt[0], T.shadowMelt[1]],
            [0, 0.15, 0.3, 0.4, 0.4, 0],
            clamp,
          )
        }
      />
      {/* the friend waves back */}
      <Sfx name="shimmer" at={T.wave3[0]} volume={0.3} />
      {/* title card */}
      {cues.ticks.map((t, i) => (
        <Sfx key={`tt${i}`} name="chalk" at={T.title + t} volume={0.5} len={8} />
      ))}
      <Sfx name="shimmer" at={T.title + cues.underlineAt} volume={0.4} len={40} />
      {/* voiceover: narrator and shadow, generated by scripts/make-voice.py */}
      {voiceover.lines.map((l) => (
        <Sequence key={l.id} from={l.at} durationInFrames={(voiceDurations as Record<string, number>)[l.id] + 5} layout="none">
          <Audio src={staticFile(`voice/rest/${l.id}.wav`)} volume={l.who === "shadow" ? 0.95 : 1} />
        </Sequence>
      ))}
    </>
  );
};
