import React from "react";
import { AbsoluteFill } from "remotion";
import { Board, ChalkDefs, ChalkShadow, FLOOR, Hero, K, Light, line, rect, sketch, hand, stroke } from "../../components/chalk/chalk";

// YouTube thumbnails for REST, 1280x720. Drawn at 1920x1080 and scaled down, so they use
// exactly the same chalk pieces as the film. Max 3 words of text each.

const F = 30; // a fixed moment for the chalk texture

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: K.board, overflow: "hidden" }}>
    <div style={{ position: "absolute", width: 1920, height: 1080, transform: "scale(0.6667)", transformOrigin: "0 0" }}>
      <ChalkDefs f={F} />
      <Board />
      {children}
    </div>
  </AbsoluteFill>
);

const BigText: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      position: "absolute",
      fontFamily: sketch,
      fontWeight: 700,
      color: K.chalk,
      lineHeight: 0.95,
      textShadow: "0 0 30px rgba(0,0,0,0.6), 6px 8px 0 rgba(0,0,0,0.45)",
      filter: "url(#chalk)",
      ...style,
    }}
  >
    {children}
  </div>
);

const Tallies: React.FC<{ x: number; y: number; groups: number }> = ({ x, y, groups }) => (
  <g filter="url(#chalk)">
    {Array.from({ length: groups }, (_, g) => (
      <g key={g}>
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={x + g * 120 + i * 22} y1={y} x2={x + g * 120 + i * 22 - 3} y2={y + 64} {...stroke(7)} />
        ))}
        <line x1={x + g * 120 - 10} y1={y + 54} x2={x + g * 120 + 84} y2={y + 12} {...stroke(7)} />
      </g>
    ))}
  </g>
);

// 1. NEVER SLEEP? Huge wide-awake face with the headlamp, lamp light, tallies.
export const ThumbNeverSleep: React.FC = () => (
  <Frame>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <Light id="t1lamp" x={330} y={360} on={1} f={F} r={800} rays={14} rayLen={110} inner={150} />
      <Hero
        x={720}
        y={FLOOR + 560}
        scale={2.9}
        f={F}
        headlamp="on"
        pose={{ browLift: 16, browAngle: -0.4, mouth: 0.9, mouthOpen: 0, lookX: 18, blink: 0 }}
      />
      <Tallies x={1180} y={830} groups={5} />
    </svg>
    <BigText style={{ left: 1130, top: 170, fontSize: 250, transform: "rotate(-4deg)" }}>
      NEVER
      <br />
      <span style={{ color: K.orange }}>SLEEP?</span>
    </BigText>
  </Frame>
);

// 2. NIGHT 100. Small worried hero under a giant shadow, every window dark.
export const ThumbNight100: React.FC = () => (
  <Frame>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <g filter="url(#chalk)" opacity={0.75}>
        {Array.from({ length: 15 }, (_, i) => (
          <path key={i} d={rect(1180 + (i % 5) * 140, 380 + Math.floor(i / 5) * 140, 90, 90, i, 2)} {...stroke(5)} />
        ))}
      </g>
      <Light id="t2lamp" x={520} y={640} on={1} f={F} r={520} rays={12} rayLen={70} inner={110} />
      <ChalkShadow x={1380} y={1180} scale={3.4} opacity={1} f={F} />
      <g filter="url(#chalk)">
        <path d={line(0, 960, 1920, 960, 3, 2, 14)} {...stroke(6)} />
      </g>
      <Hero x={720} y={960} scale={1.55} f={F} headlamp="on" pose={{ browAngle: -1.3, browLift: 8, mouth: -0.7, lookX: 26, blink: 0 }} />
    </svg>
    <BigText style={{ left: 70, top: 90, fontSize: 210, border: `10px solid ${K.chalk}`, padding: "10px 34px 0" }}>NIGHT 100</BigText>
  </Frame>
);

// 3. NO ONE LEFT. Close on the hero and his glowing phone, the shadow's eyes behind him.
export const ThumbNoOneLeft: React.FC = () => (
  <Frame>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <ChalkShadow x={600} y={1500} scale={3.8} opacity={1} f={F} />
      <Light id="t3phone" x={1290} y={520} on={1} f={F} color={K.cold} r={700} rays={14} rayLen={80} inner={190} />
      <g filter="url(#chalk)">
        <path d={rect(1140, 250, 300, 540, 7, 3)} {...stroke(9)} fill={K.cold} fillOpacity={0.3} />
      </g>
      <Hero x={900} y={FLOOR + 440} scale={2.3} f={F} pose={{ browAngle: -1.4, browLift: 10, mouth: -0.8, lookX: 26, blink: 0 }} />
    </svg>
    <div
      style={{
        position: "absolute",
        left: 1158,
        top: 470,
        width: 264,
        textAlign: "center",
        fontFamily: hand,
        fontSize: 50,
        lineHeight: 1,
        color: K.chalk,
        filter: "url(#chalk)",
      }}
    >
      3 missed calls
    </div>
    <BigText style={{ left: 60, top: 70, fontSize: 200 }}>
      NO ONE <span style={{ color: K.accent }}>LEFT</span>
    </BigText>
  </Frame>
);
