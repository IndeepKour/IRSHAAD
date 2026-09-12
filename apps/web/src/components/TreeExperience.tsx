"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  pitch: number;
  pitchSpeed: number;
  opacity: number;
  color: string;
  swayFreq: number;
  swayAmp: number;
  motionType: "flutter" | "tumble" | "spiral";
  timeOffset: number;
}

interface GroundPetal {
  x: number;
  y: number;
  size: number;
  rotation: number;
  color: string;
  opacity: number;
}

interface WindStreak {
  x: number;
  y: number;
  length: number;
  speed: number;
  opacity: number;
  width: number;
  curve: number;
}

const PETAL_PALETTE = [
  "#FCEBE1",
  "#F5D5C5",
  "#E8C2B0",
  "#DFC0AD",
  "#FFF8F2",
  "#CFA08D",
];

const TREE_IMAGE_URL =
  "https://storage.googleapis.com/producer-app-public/producer/f2176a46-9f08-4503-878f-ebd320e5105e";

const moods = [
  { name: "Ishq", slug: "ishq" },
  { name: "Dard", slug: "dard" },
  { name: "Sukoon", slug: "sukoon" },
  { name: "Khamoshi", slug: "khamoshi" },
  { name: "Umeed", slug: "umeed" },
  { name: "Yaadein", slug: "yaadein" },
];

export default function TreeExperience() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [gusting, setGusting] = useState(false);
  const [textVisible, setTextVisible] = useState(false);

  // 🌪️ NEW: controls the big page transition
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTextVisible(true), 500);

    return () => clearTimeout(timer);
  }, []);

  const handleTriggerWind = () => {
    if (gusting || transitioning) return;

    setGusting(true);

    setTimeout(() => {
      setGusting(false);
    }, 3500);
  };

  // 🌪️ MOOD PAGE TRANSITION
  const handleMoodClick = (slug: string) => {
    if (transitioning) return;

    setTransitioning(true);
    setGusting(true);

    // Let the huge gust take over first
    setTimeout(() => {
      router.push(`/mood/${slug}`);
    }, 620);
  };

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let animationFrameId: number;

    let petals: Petal[] = [];
    let groundPetals: GroundPetal[] = [];
    let windStreaks: WindStreak[] = [];

    const handleResize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();

      if (!rect) return;

      const dpr = window.devicePixelRatio || 1;

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    const getWidth = () =>
      canvas.parentElement
        ? canvas.parentElement.getBoundingClientRect().width
        : 900;

    const getHeight = () =>
      canvas.parentElement
        ? canvas.parentElement.getBoundingClientRect().height
        : 650;

    const createPetal = (
      spawnOnTree = true,
      transitionLeaf = false
    ): Petal => {
      const w = getWidth();
      const h = getHeight();

      /*
       * NORMAL:
       * Leaves originate around the tree.
       *
       * TRANSITION:
       * Leaves can originate from all over the screen
       * so the whole screen gets filled with them.
       */
      const spawnX = transitionLeaf
        ? -60 + Math.random() * (w + 120)
        : spawnOnTree
          ? w * 0.1 + Math.random() * (w * 0.8)
          : -20 + Math.random() * (w * 0.3);

      const spawnY = transitionLeaf
        ? Math.random() * h
        : spawnOnTree
          ? h * 0.01 + Math.random() * (h * 0.5)
          : Math.random() * (h * 0.3);

      const motions: (
        | "flutter"
        | "tumble"
        | "spiral"
      )[] = ["flutter", "tumble", "spiral"];

      return {
        x: spawnX,
        y: spawnY,

        /*
         * HUGE horizontal velocity during transition.
         */
        vx: transitionLeaf
          ? 4 + Math.random() * 8
          : 0.1 + Math.random() * 0.35,

        /*
         * Leaves also move diagonally during the gust.
         */
        vy: transitionLeaf
          ? -1.5 + Math.random() * 3.5
          : 0.18 + Math.random() * 0.38,

        /*
         * Bigger leaves during transition.
         */
        size: transitionLeaf
          ? 7 + Math.random() * 12
          : 5 + Math.random() * 6.5,

        rotation: Math.random() * Math.PI * 2,

        rotSpeed: transitionLeaf
          ? (Math.random() - 0.5) * 0.15
          : (Math.random() - 0.5) * 0.02,

        pitch: Math.random() * Math.PI,

        pitchSpeed: transitionLeaf
          ? 0.02 + Math.random() * 0.04
          : 0.008 + Math.random() * 0.018,

        opacity: transitionLeaf
          ? 0.65 + Math.random() * 0.35
          : 0.75 + Math.random() * 0.25,

        color:
          PETAL_PALETTE[
            Math.floor(
              Math.random() * PETAL_PALETTE.length
            )
          ],

        swayFreq: transitionLeaf
          ? 0.015 + Math.random() * 0.025
          : 0.008 + Math.random() * 0.018,

        swayAmp: transitionLeaf
          ? 2 + Math.random() * 6
          : 1.2 + Math.random() * 2.2,

        motionType:
          motions[
            Math.floor(
              Math.random() * motions.length
            )
          ],

        timeOffset: Math.random() * 1000,
      };
    };

    const initSimulation = () => {
      /*
       * NORMAL = 95
       * TRANSITION = 380
       *
       * Exactly 4x the normal amount.
       */
      const petalCount = transitioning ? 380 : 95;

      petals = Array.from(
        { length: petalCount },
        () =>
          createPetal(
            true,
            transitioning
          )
      );

      groundPetals = [];

      const w = getWidth();
      const h = getHeight();

      /*
       * More wind streaks during transition.
       */
      const streakCount = transitioning ? 45 : 14;

      windStreaks = Array.from(
        { length: streakCount },
        () => ({
          x: transitioning
            ? -300 + Math.random() * w
            : -100 + Math.random() * w,

          y: Math.random() * h,

          length: transitioning
            ? 100 + Math.random() * 250
            : 50 + Math.random() * 120,

          speed: transitioning
            ? 8 + Math.random() * 12
            : 1.2 + Math.random() * 1.8,

          opacity: transitioning
            ? 0.15 + Math.random() * 0.3
            : 0.12 + Math.random() * 0.18,

          width: transitioning
            ? 1.5 + Math.random() * 3
            : 1 + Math.random() * 2,

          curve: (Math.random() - 0.5) * 35,
        })
      );
    };

    initSimulation();

    let tick = 0;

    const render = () => {
      tick++;

      const w = getWidth();
      const h = getHeight();

      ctx.clearRect(0, 0, w, h);

      const isGust = gusting;
      const isTransition = transitioning;

      /*
       * NORMAL GUST = 2.5x
       *
       * PAGE TRANSITION = MASSIVE 8x
       */
      const windMult = isTransition
        ? 8
        : isGust
          ? 2.5
          : 1;

      /*
       * LIGHT BACKGROUND RAYS
       */
      ctx.save();

      const rayGrad = ctx.createLinearGradient(
        w * 0.7,
        0,
        w * 0.2,
        h
      );

      rayGrad.addColorStop(
        0,
        `rgba(
          255,
          245,
          230,
          ${
            isTransition
              ? 0.42
              : isGust
                ? 0.28
                : 0.12
          }
        )`
      );

      rayGrad.addColorStop(
        1,
        "rgba(255, 245, 230, 0)"
      );

      ctx.fillStyle = rayGrad;

      ctx.fillRect(
        0,
        0,
        w,
        h
      );

      ctx.restore();

      /*
       * WIND STREAKS
       */
      ctx.save();

      windStreaks.forEach((streak) => {
        streak.x +=
          streak.speed *
          (isTransition ? 1.8 : windMult);

        if (
          streak.x - streak.length >
          w
        ) {
          streak.x =
            -streak.length -
            Math.random() * 200;

          streak.y =
            Math.random() * h;
        }

        ctx.beginPath();

        ctx.moveTo(
          streak.x,
          streak.y
        );

        ctx.quadraticCurveTo(
          streak.x +
            streak.length * 0.5,
          streak.y +
            streak.curve,
          streak.x +
            streak.length,
          streak.y
        );

        ctx.strokeStyle = `rgba(
          255,
          250,
          242,
          ${
            streak.opacity *
            (isTransition
              ? 2.5
              : isGust
                ? 1.8
                : 1)
          }
        )`;

        ctx.lineWidth =
          streak.width *
          (isTransition
            ? 1.7
            : isGust
              ? 1.4
              : 1);

        ctx.stroke();
      });

      ctx.restore();

      /*
       * NORMAL GROUND PETALS
       *
       * Don't collect leaves during the
       * big page transition because we want
       * them to fly completely away.
       */
      if (!isTransition) {
        const groundY = h * 0.88;

        ctx.save();

        groundPetals.forEach(
          (gpetal) => {
            ctx.save();

            ctx.translate(
              gpetal.x,
              gpetal.y
            );

            ctx.rotate(
              gpetal.rotation
            );

            ctx.fillStyle =
              gpetal.color;

            ctx.globalAlpha =
              gpetal.opacity;

            ctx.beginPath();

            ctx.ellipse(
              0,
              0,
              gpetal.size,
              gpetal.size * 0.4,
              0,
              0,
              Math.PI * 2
            );

            ctx.fill();

            ctx.restore();
          }
        );

        ctx.restore();
      }

      /*
       * PETALS / LEAVES
       */
      petals.forEach(
        (petal, idx) => {
          petal.pitch +=
            petal.pitchSpeed;

          let swayX = 0;

          if (
            petal.motionType ===
            "flutter"
          ) {
            swayX =
              Math.sin(
                (tick +
                  petal.timeOffset) *
                  petal.swayFreq
              ) *
              petal.swayAmp *
              (isTransition
                ? 1.8
                : 1.5);
          } else if (
            petal.motionType ===
            "spiral"
          ) {
            swayX =
              Math.cos(
                (tick +
                  petal.timeOffset) *
                  petal.swayFreq *
                  1.2
              ) *
              petal.swayAmp *
              (isTransition
                ? 2.8
                : 2.2);

            petal.rotation +=
              isTransition
                ? 0.06
                : 0.02;
          } else {
            swayX =
              Math.sin(
                (tick +
                  petal.timeOffset) *
                  petal.swayFreq *
                  0.8
              ) *
              petal.swayAmp *
              (isTransition
                ? 2
                : 1.2);

            petal.rotation +=
              petal.rotSpeed *
              (isTransition
                ? 2
                : 1.2);
          }

          /*
           * 🌪️ THE IMPORTANT PART
           *
           * During transition:
           *
           * - huge horizontal push
           * - diagonal movement
           * - leaves leave the screen
           */
          if (isTransition) {
            petal.x +=
              (petal.vx * 1.4 +
                swayX +
                3.5) *
              windMult;

            petal.y +=
              petal.vy * 3;

            /*
             * Slight downward gravity
             * while being carried away.
             */
            petal.vy += 0.015;

            /*
             * Extra rotation
             */
            petal.rotation +=
              petal.rotSpeed * 2;
          } else {
            petal.x +=
              (petal.vx + swayX) *
              windMult;

            petal.y +=
              petal.vy *
              (isGust ? 1.3 : 1);
          }

          /*
           * TRANSITION:
           * Once leaves leave the screen,
           * respawn them from the left so the
           * gust keeps filling the screen.
           */
          if (isTransition) {
            if (
              petal.x >
                w + 120 ||
              petal.y >
                h + 120 ||
              petal.y < -120
            ) {
              petals[idx] =
                createPetal(
                  false,
                  true
                );

              /*
               * Make transition leaves
               * come from the left.
               */
              petals[idx].x =
                -50 -
                Math.random() *
                  150;

              petals[idx].y =
                Math.random() *
                h;

              return;
            }
          } else {
            const groundY =
              h * 0.88;

            const targetGroundY =
              groundY +
              Math.sin(
                petal.x * 0.04
              ) *
                14 +
              (Math.random() * 10 -
                5);

            if (
              petal.y >=
              targetGroundY
            ) {
              if (
                groundPetals.length <
                220
              ) {
                groundPetals.push({
                  x: petal.x,
                  y: targetGroundY,
                  size:
                    petal.size *
                    0.8,
                  rotation:
                    petal.rotation +
                    (Math.random() -
                      0.5),
                  color:
                    petal.color,
                  opacity:
                    0.85 +
                    Math.random() *
                      0.15,
                });
              }

              petals[idx] =
                createPetal(true);

              return;
            }

            if (
              petal.x >
                w + 40 ||
              petal.x < -40
            ) {
              petals[idx] =
                createPetal(false);

              return;
            }
          }

          /*
           * DRAW LEAF
           */
          ctx.save();

          ctx.translate(
            petal.x,
            petal.y
          );

          ctx.rotate(
            petal.rotation
          );

          /*
           * Transition leaves
           * become slightly stretched
           * because of speed.
           */
          const scaleY =
            Math.max(
              0.18,
              Math.abs(
                Math.cos(
                  petal.pitch
                )
              )
            );

          ctx.scale(
            isTransition
              ? 1.15
              : 1,
            scaleY
          );

          ctx.fillStyle =
            petal.color;

          ctx.globalAlpha =
            petal.opacity;

          ctx.beginPath();

          ctx.moveTo(
            0,
            -petal.size
          );

          ctx.bezierCurveTo(
            petal.size *
              0.8,
            -petal.size *
              0.4,
            petal.size *
              0.8,
            petal.size *
              0.6,
            0,
            petal.size
          );

          ctx.bezierCurveTo(
            -petal.size *
              0.8,
            petal.size *
              0.6,
            -petal.size *
              0.8,
            -petal.size *
              0.4,
            0,
            -petal.size
          );

          ctx.fill();

          /*
           * Leaf center line
           */
          ctx.beginPath();

          ctx.moveTo(
            0,
            -petal.size *
              0.75
          );

          ctx.lineTo(
            0,
            petal.size *
              0.75
          );

          ctx.strokeStyle =
            "rgba(180, 120, 100, 0.22)";

          ctx.lineWidth =
            isTransition
              ? 1
              : 0.8;

          ctx.stroke();

          ctx.restore();
        }
      );

      animationFrameId =
        requestAnimationFrame(
          render
        );
    };

    render();

    return () => {
      window.removeEventListener(
        "resize",
        handleResize
      );

      cancelAnimationFrame(
        animationFrameId
      );
    };
  }, [gusting, transitioning]);

  return (
    <div className="min-h-screen w-full bg-[#EFE8DC] text-[#4A382A] font-serif select-none flex items-center justify-center px-10 py-5 sm:px-16 sm:py-6 md:px-24 md:py-8 lg:px-32 lg:py-10">

      {/* BLACK FRAMED EXPERIENCE */}
      <div
        className="relative w-full h-[calc(100vh-40px)] sm:h-[calc(100vh-48px)] md:h-[calc(100vh-64px)] lg:h-[calc(100vh-80px)] bg-[#FAF5EC] border-[7px] border-black rounded-[26px] shadow-[0_0_45px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden cursor-pointer"
        onClick={handleTriggerWind}
      >

        <div className="relative flex-1 w-full h-full overflow-hidden">

          <img
            src={TREE_IMAGE_URL}
            alt="Majestic Blossom Tree"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none opacity-95"
          />

          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full block z-10"
          />

          {/* CENTERED TEXT AREA */}
          <div
            className={`absolute inset-0 flex items-center justify-center z-20 pointer-events-none transition-all duration-500 ${
              transitioning
                ? "opacity-0 scale-110"
                : textVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 -translate-y-4"
            }`}
          >

            {/* SMALL TRANSPARENT BOX */}
            <div className="max-w-2xl text-center px-6 py-8 rounded-3xl bg-[#F5EBDD]/35 backdrop-blur-[2px] shadow-[0_10px_40px_rgba(50,30,15,0.12)] pointer-events-auto">

              <p className="mb-3 text-[11px] font-sans font-semibold uppercase tracking-[0.55em] text-[#3A2417] sm:text-xs">
                Welcome to
              </p>
              

              {/* LOGO + IRSHAAD */}
              <div className="flex items-center justify-center gap-2">

                <h1 className="font-serif text-5xl tracking-[0.18em] text-[#322318] drop-shadow-[0_3px_8px_rgba(255,248,240,0.8)] sm:text-6xl md:text-7xl">
                  IRSHAAD
                </h1>

              </div>

              <p className="mt-4 font-serif text-base italic font-medium tracking-wide text-[#3F2A1D] drop-shadow-[0_2px_5px_rgba(255,248,240,0.8)] sm:text-lg">
                Where feelings find their words.
              </p>

              <div className="mt-10">

                <p className="mb-5 text-xs uppercase tracking-[0.28em] text-[#6B5341]/70">
                  Choose your mood
                </p>

                <div className="flex flex-wrap justify-center gap-2">

                  {moods.map((mood) => (
                    <button
                      key={mood.slug}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoodClick(
                          mood.slug
                        );
                      }}
                      disabled={transitioning}
                      className={`
                        px-4
                        py-2
                        rounded-full
                        text-xs
                        sm:text-sm
                        font-sans
                        tracking-wider
                        transition-all
                        duration-300
                        bg-[#FAF5EC]/90
                        hover:bg-[#EAE0D1]
                        text-[#322318]
                        border
                        border-[#DFCBB8]
                        shadow-sm
                        backdrop-blur-sm
                        hover:scale-105
                        ${
                          transitioning
                            ? "opacity-0 scale-95"
                            : ""
                        }
                      `}
                    >
                      {mood.name}
                    </button>
                  ))}

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}