import { useEffect, useRef } from "react";

import frontAsset from "@/assets/front.webp.asset.json";
import studioAsset from "@/assets/studio.webp.asset.json";
import rearAsset from "@/assets/rear.webp.asset.json";
import landscapeAsset from "@/assets/landscape.webp.asset.json";
import rocksAsset from "@/assets/rocks.webp.asset.json";
import { SiteHeader } from "@/components/site-header";

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function CinematicExperience() {
  const heroRef = useRef<HTMLElement>(null);
  const journeyRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const journey = journeyRef.current;
    if (!hero || !journey) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const resetMotion = () => {
      hero.style.setProperty("--hero-progress", "0");
      journey.style.setProperty("--journey-progress", "0");
    };

    const update = () => {
      frame = 0;
      if (reducedMotion.matches) {
        resetMotion();
        return;
      }

      const viewportHeight = window.innerHeight;
      const heroRect = hero.getBoundingClientRect();
      const journeyRect = journey.getBoundingClientRect();
      const heroProgress = clamp(-heroRect.top / heroRect.height);
      const journeyProgress = clamp(
        (viewportHeight - journeyRect.top) / (viewportHeight + journeyRect.height),
      );

      hero.style.setProperty("--hero-progress", heroProgress.toFixed(4));
      journey.style.setProperty("--journey-progress", journeyProgress.toFixed(4));
    };

    const requestUpdate = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };

    const handleMotionPreference = () => {
      resetMotion();
      requestUpdate();
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    reducedMotion.addEventListener("change", handleMotionPreference);

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      reducedMotion.removeEventListener("change", handleMotionPreference);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="cinematic-experience">
      <section ref={heroRef} className="hero-scene" aria-labelledby="hero-title">
        <SiteHeader />

        <img
          className="hero-studio"
          src={studioAsset.url}
          alt=""
          width={1024}
          height={850}
          fetchPriority="high"
          decoding="async"
          aria-hidden="true"
        />
        <div className="hero-shade" aria-hidden="true" />

        <h1 id="hero-title" className="hero-title">
          <span className="hero-title-line">مازن</span>
          <span className="hero-title-line hero-title-line--family">القدومي</span>
        </h1>

        <img
          className="hero-portrait"
          src={frontAsset.url}
          alt="مازن القدومي بقميص أخضر زيتوني، ينظر مباشرة إلى الكاميرا"
          width={1024}
          height={1205}
          fetchPriority="high"
          decoding="async"
        />
        <div className="hero-bottom-fade" aria-hidden="true" />
      </section>

      <section
        ref={journeyRef}
        id="journey"
        className="journey-scene"
        aria-labelledby="journey-title"
      >
        <img
          className="journey-landscape"
          src={landscapeAsset.url}
          alt=""
          width={1024}
          height={1536}
          loading="eager"
          decoding="async"
          aria-hidden="true"
        />
        <div className="journey-shade" aria-hidden="true" />

        <h2 id="journey-title" className="journey-title">
          تابع الرحلة.
        </h2>

        <img
          className="journey-rear"
          src={rearAsset.url}
          alt="مازن القدومي واقف أمام الجبال وقت الغروب"
          width={320}
          height={491}
          loading="eager"
          decoding="async"
        />
        <img
          className="journey-rocks"
          src={rocksAsset.url}
          alt=""
          width={1024}
          height={1536}
          loading="eager"
          decoding="async"
          aria-hidden="true"
        />
      </section>
    </div>
  );
}
