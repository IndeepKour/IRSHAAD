"use client";

import { useEffect, useRef } from "react";

interface Leaf {
  x: number;
  y: number;
  size: number;
  speed: number;
  sway: number;
  swaySpeed: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  color: string;
  offset: number;
}

const LEAF_COLORS = [
  "#C99A72",
  "#B98262",
  "#D6AD82",
  "#A9785E",
  "#E0C09A",
];

export default function FallingLeaves() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrame: number;
    let leaves: Leaf[] = [];
    let width = 0;
    let height = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      const dpr = window.devicePixelRatio || 1;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createLeaf = (startFromTop = false): Leaf => {
      return {
        x: Math.random() * width,

        y: startFromTop
          ? -20 - Math.random() * 100
          : Math.random() * height,

        size: 5 + Math.random() * 5,

        speed: 0.45 + Math.random() * 0.7,

        sway: 15 + Math.random() * 25,

        swaySpeed: 0.008 + Math.random() * 0.012,

        rotation: Math.random() * Math.PI * 2,

        rotationSpeed:
          (Math.random() - 0.5) * 0.025,

        opacity: 0.35 + Math.random() * 0.4,

        color:
          LEAF_COLORS[
            Math.floor(Math.random() * LEAF_COLORS.length)
          ],

        offset: Math.random() * 1000,
      };
    };

    const init = () => {
      leaves = Array.from(
        { length: 28 },
        () => createLeaf(false)
      );
    };

    const drawLeaf = (leaf: Leaf) => {
      ctx.save();

      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rotation);

      ctx.globalAlpha = leaf.opacity;
      ctx.fillStyle = leaf.color;

      ctx.beginPath();

      ctx.moveTo(0, -leaf.size);

      ctx.bezierCurveTo(
        leaf.size * 0.8,
        -leaf.size * 0.5,
        leaf.size * 0.8,
        leaf.size * 0.5,
        0,
        leaf.size
      );

      ctx.bezierCurveTo(
        -leaf.size * 0.8,
        leaf.size * 0.5,
        -leaf.size * 0.8,
        -leaf.size * 0.5,
        0,
        -leaf.size
      );

      ctx.fill();

      // Tiny center line
      ctx.beginPath();

      ctx.moveTo(0, -leaf.size * 0.7);
      ctx.lineTo(0, leaf.size * 0.7);

      ctx.strokeStyle = "rgba(90, 60, 40, 0.15)";
      ctx.lineWidth = 0.6;

      ctx.stroke();

      ctx.restore();
    };

    let time = 0;

    const animate = () => {
      time++;

      ctx.clearRect(0, 0, width, height);

      leaves.forEach((leaf) => {
        // Gentle left/right movement
        leaf.x +=
          Math.sin(
            time * leaf.swaySpeed + leaf.offset
          ) * 0.25;

        // Falling down
        leaf.y += leaf.speed;

        // Rotation
        leaf.rotation += leaf.rotationSpeed;

        // Respawn from top
        if (leaf.y > height + 30) {
          leaf.x = Math.random() * width;
          leaf.y = -20;
          leaf.speed = 0.45 + Math.random() * 0.7;
        }

        drawLeaf(leaf);
      });

      animationFrame =
        requestAnimationFrame(animate);
    };

    resize();
    init();
    animate();

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="
        fixed
        inset-0
        z-[1]
        pointer-events-none
      "
    />
  );
}