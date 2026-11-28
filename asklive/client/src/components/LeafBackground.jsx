import { useEffect, useRef } from "react";

export default function LeafBackground({ paused }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pausedState = paused || reducedMotion;
    let animationFrame = 0;
    let width = 0;
    let height = 0;
    let leaves = [];
    const pointer = { x: -1000, y: -1000, active: false };

    function random(min, max) {
      return min + Math.random() * (max - min);
    }

    function makeLeaf(initial = false) {
      const depth = Math.random();
      return {
        x: random(0, width),
        y: initial ? random(-height, height) : random(-180, -20),
        size: random(13, 22) * (0.65 + depth * 0.8),
        speed: random(18, 48) * (0.55 + depth * 0.75),
        sway: random(12, 34),
        swaySpeed: random(0.7, 1.8),
        phase: random(0, Math.PI * 2),
        rotation: random(-Math.PI, Math.PI),
        rotationSpeed: random(-0.55, 0.55),
        flip: random(0.7, 1),
        flipSpeed: random(0.6, 1.5),
        opacity: random(0.38, 0.88),
        depth,
        drift: 0,
        hue: random(25, 43),
      };
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = Math.max(35, Math.min(90, Math.round(width / 18)));
      leaves = Array.from({ length: count }, () => makeLeaf(true));
    }

    function leafPath(ctx, size) {
      const points = [
        [0, -size],
        [size * 0.24, -size * 0.62],
        [size * 0.68, -size * 0.72],
        [size * 0.43, -size * 0.28],
        [size * 0.82, -size * 0.06],
        [size * 0.42, size * 0.06],
        [size * 0.48, size * 0.48],
        [0, size * 0.28],
        [-size * 0.48, size * 0.48],
        [-size * 0.42, size * 0.06],
        [-size * 0.82, -size * 0.06],
        [-size * 0.43, -size * 0.28],
        [-size * 0.68, -size * 0.72],
        [-size * 0.24, -size * 0.62],
      ];

      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (let index = 1; index < points.length; index += 1) {
        ctx.lineTo(...points[index]);
      }
      ctx.closePath();
    }

    function drawLeaf(leaf, time) {
      context.save();
      context.translate(leaf.x, leaf.y);
      context.rotate(leaf.rotation);
      context.scale(Math.cos(leaf.phase + time * leaf.flipSpeed) * 0.35 + 0.65, leaf.flip);
      context.globalAlpha = leaf.opacity;
      context.shadowColor = "rgba(30, 12, 4, 0.32)";
      context.shadowBlur = 5 + leaf.depth * 4;
      context.shadowOffsetY = 3;

      leafPath(context, leaf.size);
      const gradient = context.createLinearGradient(-leaf.size, -leaf.size, leaf.size, leaf.size);
      gradient.addColorStop(0, `hsl(${leaf.hue + 12} 92% 72%)`);
      gradient.addColorStop(0.45, `hsl(${leaf.hue} 88% 56%)`);
      gradient.addColorStop(1, `hsl(${leaf.hue - 16} 78% 32%)`);
      context.fillStyle = gradient;
      context.fill();
      context.shadowColor = "transparent";
      context.strokeStyle = "rgba(92, 38, 12, 0.5)";
      context.lineWidth = 0.7;
      context.stroke();

      context.beginPath();
      context.moveTo(0, -leaf.size * 0.9);
      context.quadraticCurveTo(0, leaf.size * 0.15, 0, leaf.size * 1.35);
      context.strokeStyle = "rgba(90, 48, 18, 0.58)";
      context.lineWidth = 0.8;
      context.stroke();

      for (let side = -1; side <= 1; side += 2) {
        for (let index = 1; index <= 4; index += 1) {
          context.beginPath();
          context.moveTo(0, -leaf.size * 0.55 + index * leaf.size * 0.25);
          context.quadraticCurveTo(
            side * leaf.size * 0.26,
            -leaf.size * 0.3 + index * leaf.size * 0.18,
            side * leaf.size * (0.38 + index * 0.035),
            -leaf.size * 0.1 + index * leaf.size * 0.08,
          );
          context.strokeStyle = "rgba(108, 52, 18, 0.38)";
          context.lineWidth = 0.55;
          context.stroke();
        }
      }

      context.restore();
    }

    function animate(timestamp) {
      const time = timestamp / 1000;
      context.clearRect(0, 0, width, height);

      if (!pausedState) {
        const seconds = Math.min((timestamp - (animate.last || timestamp)) / 1000, 0.033);
        animate.last = timestamp;

        for (const leaf of leaves) {
          leaf.y += leaf.speed * seconds;
          leaf.x += (
            Math.sin(time * leaf.swaySpeed + leaf.phase) * leaf.sway
            + leaf.drift
          ) * seconds;
          leaf.rotation += leaf.rotationSpeed * seconds;

          if (pointer.active) {
            const dx = leaf.x - pointer.x;
            const dy = leaf.y - pointer.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 130 && distance > 0) {
              const force = (130 - distance) / 130;
              leaf.drift += (dx / distance) * force * 500 * seconds;
              leaf.drift *= 0.98;
            }
          } else {
            leaf.drift *= 0.96;
          }
          leaf.drift *= 0.995;

          if (leaf.y > height + 100) {
            Object.assign(leaf, makeLeaf(false));
          }
          if (leaf.x < -100) leaf.x = width + 80;
          if (leaf.x > width + 100) leaf.x = -80;
        }
      }

      for (const leaf of leaves) {
        drawLeaf(leaf, time);
      }
      animationFrame = window.requestAnimationFrame(animate);
    }

    function movePointer(event) {
      const source = event.touches ? event.touches[0] : event;
      if (!source) return;
      pointer.x = source.clientX;
      pointer.y = source.clientY;
      pointer.active = true;
    }

    function leavePointer() {
      pointer.active = false;
    }

    pausedState = paused || reducedMotion;
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", movePointer);
    window.addEventListener("touchmove", movePointer, { passive: true });
    window.addEventListener("mouseleave", leavePointer);
    window.addEventListener("touchend", leavePointer);
    animationFrame = window.requestAnimationFrame(animate);

    canvas.pausedSetter = (value) => {
      pausedState = value || reducedMotion;
    };

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", movePointer);
      window.removeEventListener("touchmove", movePointer);
      window.removeEventListener("mouseleave", leavePointer);
      window.removeEventListener("touchend", leavePointer);
    };
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (canvasRef.current?.pausedSetter) {
      canvasRef.current.pausedSetter(paused || reducedMotion);
    }
  }, [paused]);

  return <canvas ref={canvasRef} className="leaf-canvas" aria-hidden="true" />;
}
