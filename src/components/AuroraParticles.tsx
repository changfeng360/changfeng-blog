"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
};

function hexToRgb(value: string) {
  const hex = value.trim().replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(hex)) {
    return { r: 0, g: 113, b: 227 };
  }
  return {
    r: Number.parseInt(hex.slice(0, 2), 16),
    g: Number.parseInt(hex.slice(2, 4), 16),
    b: Number.parseInt(hex.slice(4, 6), 16),
  };
}

export default function AuroraParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    if (reducedMotion.matches) {
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let frame = 0;
    let running = true;
    let particles: Particle[] = [];
    const pointer = { x: -1000, y: -1000, active: false };

    const accent = getComputedStyle(document.documentElement)
      .getPropertyValue("--site-accent")
      .trim();
    const color = hexToRgb(accent);

    const createParticles = () => {
      const count = width < 640 ? 20 : Math.min(68, Math.round(width / 24));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * Math.min(height, 920),
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.12,
        radius: 0.7 + Math.random() * 1.5,
        alpha: 0.16 + Math.random() * 0.32,
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const draw = () => {
      if (!running) {
        return;
      }
      context.clearRect(0, 0, width, height);
      const fieldHeight = Math.min(height, 980);

      for (const particle of particles) {
        if (pointer.active) {
          const dx = particle.x - pointer.x;
          const dy = particle.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 0 && distance < 150) {
            const force = (150 - distance) / 1500;
            particle.x += (dx / distance) * force;
            particle.y += (dy / distance) * force;
          }
        }

        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < -20) particle.x = width + 20;
        if (particle.x > width + 20) particle.x = -20;
        if (particle.y < -20) particle.y = fieldHeight + 20;
        if (particle.y > fieldHeight + 20) particle.y = -20;

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${particle.alpha})`;
        context.fill();
      }

      for (let index = 0; index < particles.length; index += 1) {
        for (let next = index + 1; next < particles.length; next += 1) {
          const first = particles[index];
          const second = particles[next];
          const distance = Math.hypot(first.x - second.x, first.y - second.y);
          if (distance < 112) {
            context.beginPath();
            context.moveTo(first.x, first.y);
            context.lineTo(second.x, second.y);
            context.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${
              (1 - distance / 112) * 0.075
            })`;
            context.lineWidth = 0.7;
            context.stroke();
          }
        }
      }

      frame = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onVisibilityChange = () => {
      running = !document.hidden;
      if (running) {
        window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(draw);
      }
    };

    resize();
    frame = window.requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="aurora-particles fixed inset-0 z-0 pointer-events-none"
    />
  );
}
