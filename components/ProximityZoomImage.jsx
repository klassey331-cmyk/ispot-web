"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export default function ProximityZoomImage({
  src,
  alt,
  sizes,
  priority = false,
  onError,
  onActivate
}) {
  const frameRef = useRef(null);
  const imageRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    const image = imageRef.current;
    if (!frame || !image) return undefined;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointer = window.matchMedia("(pointer: coarse)");
    let animationFrame = 0;
    let pointer = null;

    const reset = () => {
      image.style.transform = "scale(1)";
      image.style.transformOrigin = "50% 50%";
    };

    const update = () => {
      animationFrame = 0;
      if (!pointer || reduceMotion.matches || coarsePointer.matches) {
        reset();
        return;
      }

      const bounds = frame.getBoundingClientRect();
      const centerX = bounds.left + bounds.width / 2;
      const centerY = bounds.top + bounds.height / 2;
      const distance = Math.hypot(pointer.x - centerX, pointer.y - centerY);
      const proximity = Math.max(0, 1 - distance / 200);
      const eased = proximity * proximity * (3 - 2 * proximity);
      const originX = ((pointer.x - bounds.left) / bounds.width) * 100;
      const originY = ((pointer.y - bounds.top) / bounds.height) * 100;

      image.style.transform = `scale(${1 + eased * 0.12})`;
      image.style.transformOrigin = `${Math.max(0, Math.min(100, originX))}% ${Math.max(0, Math.min(100, originY))}%`;
    };

    const onPointerMove = (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      if (!animationFrame) animationFrame = window.requestAnimationFrame(update);
    };
    const onPointerLeave = () => {
      pointer = null;
      if (!animationFrame) animationFrame = window.requestAnimationFrame(update);
    };
    const onMotionChange = () => {
      if (reduceMotion.matches || coarsePointer.matches) reset();
    };

    frame.addEventListener("pointermove", onPointerMove, { passive: true });
    frame.addEventListener("pointerleave", onPointerLeave, { passive: true });
    reduceMotion.addEventListener("change", onMotionChange);
    coarsePointer.addEventListener("change", onMotionChange);

    return () => {
      frame.removeEventListener("pointermove", onPointerMove);
      frame.removeEventListener("pointerleave", onPointerLeave);
      reduceMotion.removeEventListener("change", onMotionChange);
      coarsePointer.removeEventListener("change", onMotionChange);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  const activateWithKeyboard = (event) => {
    if ((event.key === "Enter" || event.key === " ") && onActivate) {
      event.preventDefault();
      onActivate();
    }
  };

  return (
    <div
      ref={frameRef}
      className={`proximity-zoom-frame${onActivate ? " is-activatable" : ""}`}
      role={onActivate ? "button" : undefined}
      tabIndex={onActivate ? 0 : undefined}
      aria-label={onActivate ? `Quick view: ${alt}` : undefined}
      onClick={onActivate}
      onKeyDown={activateWithKeyboard}
    >
      {failed ? (
        <span className="proximity-image-fallback" role="img" aria-label={`${alt} placeholder`}>Image unavailable</span>
      ) : (
        <Image
          ref={imageRef}
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          onError={(event) => {
            setFailed(true);
            onError?.(event);
          }}
        />
      )}
    </div>
  );
}
