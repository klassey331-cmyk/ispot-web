"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Container } from "react-bootstrap";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import ProximityZoomImage from "./ProximityZoomImage";

const storyCopy = [
  { category: "Tablets", title: "Ideas, with room to move.", description: "Explore a sample of portable screens and creative tools in the iSpot demo catalog." },
  { category: "Audio", title: "Make space for sound.", description: "Browse sample headphones and earbuds. Product details and specifications are placeholders." },
  { category: "Wearables", title: "A little more connected.", description: "See wearable technology from the sample catalog, with no claims about real availability." }
];

export default function ScrollStory({ products }) {
  const sectionRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion() === true;
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["-2%", "2%"]);
  const stories = useMemo(() => storyCopy.map((story) => ({
    ...story,
    product: products.find((item) => item.category === story.category)
  })).filter((story) => story.product), [products]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) return undefined;
    const steps = section.querySelectorAll("[data-story-step]");
    const observer = new IntersectionObserver((entries) => {
      const current = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (current) setActiveIndex(Number(current.target.getAttribute("data-story-step")));
    }, { rootMargin: "-30% 0px -40% 0px", threshold: [0.2, 0.45, 0.7] });
    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, [stories.length]);

  if (!stories.length) return null;
  const active = stories[Math.min(activeIndex, stories.length - 1)];

  return (
    <section className="story-section section-space" ref={sectionRef} aria-label="Explore product features">
      <Container>
        <div className="section-heading text-center">
          <div className="eyebrow">Technology for your everyday</div>
          <h2 className="section-title">A closer look.</h2>
        </div>
        <div className="story-layout">
          <div className="story-visual-column">
            <div className="story-sticky">
              <motion.div className="story-image" key={active.product.id} style={{ y: reduceMotion ? 0 : imageY }}>
                <ProximityZoomImage
                  src={active.product.image}
                  alt={`${active.product.category} demo product photo`}
                  sizes="(max-width: 767px) 90vw, 48vw"
                />
              </motion.div>
              <span className="story-image-note">Demo image · {active.product.category}</span>
            </div>
          </div>
          <div className="story-steps">
            {stories.map((story, index) => (
              <motion.article
                className={`story-step${index === activeIndex ? " is-active" : ""}`}
                data-story-step={index}
                key={story.category}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: index === activeIndex ? 1 : 0.48, y: 0 }}
                viewport={{ once: false, amount: 0.35 }}
                transition={{ duration: reduceMotion ? 0 : 0.45 }}
              >
                <div className="eyebrow">{story.category} · Demo catalog</div>
                <h3>{story.title}</h3>
                <p>{story.description}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
