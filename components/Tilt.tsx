"use client";
import { useRef, type ReactNode } from "react";

/** 3D tilt-on-hover wrapper. */
export default function Tilt({ children, className = "", max = 12 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div style={{ perspective: 1000 }} className="h-full">
      <div
        ref={ref}
        className={`tilt h-full ${className}`}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          e.currentTarget.style.transform = `rotateY(${x * max}deg) rotateX(${-y * max}deg) translateZ(0)`;
        }}
        onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
      >
        {children}
      </div>
    </div>
  );
}
