import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import {
  User,
  Settings,
  Rocket,
  Code,
  GraduationCap,
  Laptop,
  MapPin,
  Zap,
  ArrowRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
} from "lucide-react";
import {
  SiReact,
  SiNodedotjs,
  SiSpringboot,
  SiMongodb,
  SiMysql,
  SiJavascript,
  SiExpress,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";
import { useTheme } from "../../context/ThemeContext";
import { aboutvideo, aboutLightBg, aboutDarkBg } from "../../assets";
import {
  gsap,
  GSAP_EASE,
  animateMaskedHeading,
  animateStaggeredItems,
  createViewportLoopTrigger,
} from "../../utils/gsapAnimations";
import "./About.css";

export const About = () => {
  const { isDark } = useTheme();
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const videoCardRef = useRef(null);
  const progressBarRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(15);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Helper to format time into M:SS
  const formatTime = (timeInSeconds) => {
    if (isNaN(timeInSeconds) || timeInSeconds === null) return "0:00";
    const totalSecs = Math.max(0, Math.floor(timeInSeconds));
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Safe play helper
  const safePlay = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      video.muted = isMuted;
      await video.play();
      setIsPlaying(true);
    } catch {
      try {
        video.muted = true;
        setIsMuted(true);
        await video.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  }, [isMuted]);

  // Safe pause helper
  const safePause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    setIsPlaying(false);
  }, []);

  // Toggle Play / Pause
  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      safePlay();
    } else {
      safePause();
    }
  };

  // Toggle Mute / Sound
  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMute = !video.muted;
    video.muted = nextMute;
    setIsMuted(nextMute);
    if (!nextMute && video.paused) {
      safePlay();
    }
  };

  // Video time update handler
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (video) {
      setCurrentTime(video.currentTime);
      if (
        video.duration &&
        !isNaN(video.duration) &&
        isFinite(video.duration)
      ) {
        setDuration(video.duration);
      }
    }
  };

  // Video metadata loaded
  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (
      video &&
      video.duration &&
      !isNaN(video.duration) &&
      isFinite(video.duration)
    ) {
      setDuration(video.duration);
    }
  };

  // Seeking on progress bar click
  const handleSeek = (e) => {
    const video = videoRef.current;
    const bar = progressBarRef.current;
    if (!video || !bar) return;
    const rect = bar.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const seekDuration = duration && isFinite(duration) ? duration : 15;
    const newTime = (clickX / rect.width) * seekDuration;
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Fullscreen toggle
  const toggleFullscreen = () => {
    const container = videoCardRef.current;
    if (!container) return;
    const fsElement =
      document.fullscreenElement || document.webkitFullscreenElement;
    if (fsElement !== container) {
      if (container.requestFullscreen) {
        container.requestFullscreen().catch(() => {});
      } else if (container.webkitRequestFullscreen) {
        container.webkitRequestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  // Fullscreen change listener
  useEffect(() => {
    const handleFsChange = () => {
      const fsElement =
        document.fullscreenElement || document.webkitFullscreenElement;
      setIsFullscreen(
        Boolean(videoCardRef.current && fsElement === videoCardRef.current)
      );
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    document.addEventListener("webkitfullscreenchange", handleFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
      document.removeEventListener("webkitfullscreenchange", handleFsChange);
    };
  }, []);

  // IntersectionObserver to handle autoplay and auto-pause when out of view
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            safePlay();
          } else {
            safePause();
          }
        });
      },
      {
        threshold: 0.25,
      },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [safePlay, safePause]);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  // GSAP ScrollTrigger entrance & soft ambient lighting drift (pauses offscreen)
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia(sectionRef);

    mm.add(
      {
        reduceMotion: "(prefers-reduced-motion: reduce)",
        isMobile: "(max-width: 767.98px)",
        isDesktop: "(min-width: 768px)",
      },
      (context) => {
        const { reduceMotion, isMobile } = context.conditions;
        if (reduceMotion) return;

        section.classList.add("about-animating");

        const badgeWrap = section.querySelector(".about-badge-container");
        const titleMasks = section.querySelectorAll(
          ".about-main-title .reveal-word-mask",
        );
        const titleWords = section.querySelectorAll(
          ".about-main-title .reveal-word",
        );
        const subtitle = section.querySelector(".about-subtitle");
        const videoWrap = section.querySelector(".about-video-card");
        const floatingBadge = section.querySelector(
          ".dev-profile-floating-badge",
        );
        const infoBlocks = section.querySelectorAll(".about-info-block");
        const techPills = section.querySelectorAll(".about-tech-pill");
        const learningCard = section.querySelector(".currently-learning-card");
        const stripCapsule = section.querySelector(".about-bottom-capsule");
        const stripItems = section.querySelectorAll(".strip-item");
        const ambientOrbs = section.querySelectorAll(".about-ambient-orb");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 76%",
            once: true,
          },
          onComplete: () => section.classList.remove("about-animating"),
        });

        if (badgeWrap) {
          tl.fromTo(
            badgeWrap,
            { y: 12, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: GSAP_EASE.reveal,
              clearProps: "transform,opacity",
            },
            0,
          );
        }

        animateMaskedHeading(tl, {
          words: titleWords,
          masks: titleMasks,
          position: 0.08,
        });

        if (subtitle) {
          tl.fromTo(
            subtitle,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              ease: GSAP_EASE.reveal,
              clearProps: "transform,opacity",
            },
            0.22,
          );
        }

        if (videoWrap) {
          tl.fromTo(
            videoWrap,
            { scale: 0.94, y: 20, opacity: 0 },
            {
              scale: 1,
              y: 0,
              opacity: 1,
              duration: 0.78,
              ease: GSAP_EASE.reveal,
              clearProps: "transform,opacity",
            },
            0.28,
          );
        }

        if (floatingBadge) {
          tl.fromTo(
            floatingBadge,
            { y: 14, opacity: 0, scale: 0.96 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.58,
              ease: GSAP_EASE.reveal,
              clearProps: "transform,opacity",
            },
            0.46,
          );
        }

        animateStaggeredItems(tl, infoBlocks, {
          y: isMobile ? 18 : 22,
          stagger: 0.12,
          position: 0.34,
        });

        animateStaggeredItems(tl, techPills, {
          y: 12,
          scale: 0.96,
          duration: 0.44,
          stagger: 0.045,
          position: 0.5,
        });

        if (learningCard) {
          tl.fromTo(
            learningCard,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.62,
              ease: GSAP_EASE.reveal,
              clearProps: "transform,opacity",
            },
            0.62,
          );
        }

        if (stripCapsule) {
          tl.fromTo(
            stripCapsule,
            { y: 22, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: GSAP_EASE.reveal,
              clearProps: "transform,opacity",
            },
            0.7,
          );
        }

        animateStaggeredItems(tl, stripItems, {
          y: 14,
          duration: 0.48,
          stagger: 0.08,
          position: 0.76,
        });

        // Subtle continuous ambient glow motion (desktop/tablet, paused offscreen)
        const ambientTweens = [];
        if (!isMobile && ambientOrbs.length > 0) {
          ambientOrbs.forEach((orb, idx) => {
            ambientTweens.push(
              gsap.to(orb, {
                x: idx === 0 ? 28 : -26,
                y: idx === 0 ? -18 : 20,
                scale: 1.07,
                duration: idx === 0 ? 7.5 : 8.8,
                repeat: -1,
                yoyo: true,
                ease: GSAP_EASE.float,
                paused: true,
              }),
            );
          });
        }

        createViewportLoopTrigger(section, {
          onPlay: () => ambientTweens.forEach((t) => t.play()),
          onPause: () => ambientTweens.forEach((t) => t.pause()),
        });

        return () => {
          section.classList.remove("about-animating");
        };
      },
    );

    return () => {
      section.classList.remove("about-animating");
      mm.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="about-section" id="about">
      {/* Adaptive Light / Dark Background Image Layer */}
      <div className="about-photo-bg-layer" aria-hidden="true">
        <img
          src={isDark ? aboutDarkBg : aboutLightBg}
          alt=""
          className="about-photo-bg-img"
          decoding="async"
          draggable="false"
        />
        <div className="about-bg-edge-blend" />
      </div>

      {/* Soft Ambient Lighting Background */}
      <div className="about-ambient-layer" aria-hidden="true">
        <div className="about-ambient-orb about-ambient-orb-left" />
        <div className="about-ambient-orb about-ambient-orb-right" />
      </div>

      <div className="container-xxl about-inner-container">
        {/* ================= HEADER ================= */}
        <div className="about-header-wrapper">
          <div className="about-badge-container">
            <div className="badge-glow-line line-left" />
            <div className="about-badge-pill">
              <span>ABOUT ME</span>
            </div>
            <div className="badge-glow-line line-right" />
          </div>

          <h2
            className="about-main-title"
            aria-label="I TURN IDEAS INTO DIGITAL EXPERIENCES."
          >
            {["I", "TURN", "IDEAS", "INTO"].map((word) => (
              <React.Fragment key={word}>
                <span className="reveal-word-mask" aria-hidden="true">
                  <span className="reveal-word">{word}</span>
                </span>{" "}
              </React.Fragment>
            ))}
            <span className="highlight-digital">
              {["DIGITAL", "EXPERIENCES."].map((word, idx) => (
                <React.Fragment key={word}>
                  <span className="reveal-word-mask" aria-hidden="true">
                    <span className="reveal-word">{word}</span>
                  </span>
                  {idx === 0 ? " " : ""}
                </React.Fragment>
              ))}
            </span>
          </h2>

          <p className="about-subtitle">
            A little about the person behind the code.
          </p>
        </div>

        {/* ================= MAIN 2-COLUMN CONTENT ================= */}
        <div className="row g-4 align-items-center about-main-row">
          {/* LEFT: Video Player Card with Floating Badge */}
          <div className="col-12 col-lg-6 about-video-col">
            <div className="about-video-wrapper">
              {/* Floating Developer Profile Badge */}
              <div className="dev-profile-floating-badge">
                <div className="dev-badge-icon-box">
                  <Code size={18} className="dev-code-icon" />
                </div>
                <div className="dev-badge-text">
                  <div className="dev-badge-header">
                    <span className="dev-badge-title">DEVELOPER PROFILE</span>
                    <span className="dev-badge-status-dot" />
                  </div>
                  <span className="dev-badge-role">Full Stack Developer</span>
                  <span className="dev-badge-sub">Building • Learning</span>
                </div>
              </div>

              {/* Video Player Card Frame */}
              <div
                ref={videoCardRef}
                className="about-video-card"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                <video
                  ref={videoRef}
                  src={aboutvideo}
                  className="about-video-element"
                  loop
                  playsInline
                  autoPlay
                  muted={isMuted}
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onClick={togglePlay}
                  aria-label="Developer video presentation"
                />

                {/* Center Play Button Overlay */}
                {(!isPlaying || isHovered) && (
                  <button
                    type="button"
                    className={`video-center-play-btn ${!isPlaying ? "btn-paused" : "btn-hover"}`}
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause video" : "Play video"}
                  >
                    {isPlaying ? (
                      <Pause size={24} />
                    ) : (
                      <Play size={24} className="play-triangle-icon" />
                    )}
                  </button>
                )}

                {/* Bottom Custom Video Controls */}
                <div className="video-custom-controls">
                  <button
                    type="button"
                    className="control-btn play-pause-btn"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                  </button>

                  <span className="video-time-display">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>

                  {/* Progress Bar */}
                  <div
                    ref={progressBarRef}
                    className="video-progress-container"
                    onClick={handleSeek}
                  >
                    <div
                      className="video-progress-filled"
                      style={{ width: `${progressPercent}%` }}
                    >
                      <span className="progress-thumb" />
                    </div>
                  </div>

                  {/* Volume Button */}
                  <button
                    type="button"
                    className="control-btn volume-btn"
                    onClick={toggleMute}
                    aria-label={isMuted ? "Unmute" : "Mute"}
                  >
                    {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>

                  {/* Fullscreen Button */}
                  <button
                    type="button"
                    className="control-btn fullscreen-btn"
                    onClick={toggleFullscreen}
                    aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                  >
                    {isFullscreen ? (
                      <Minimize size={16} />
                    ) : (
                      <Maximize size={16} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Who I Am, Tech Stack, Currently Learning */}
          <div className="col-12 col-lg-6 about-info-col">
            <div className="about-info-container">
              {/* Block 1: WHO I AM */}
              <div className="about-info-block who-i-am-block">
                <div className="block-header">
                  <User size={19} className="block-header-icon" />
                  <h3 className="block-title">WHO I AM</h3>
                </div>
                <p className="who-i-am-paragraph">
                  I'm a developer who enjoys turning ideas into digital
                  experiences. I love exploring new technologies, solving
                  problems, and constantly learning. For me, development is not
                  just about code — it's about creating something meaningful and
                  making an impact.
                </p>
              </div>

              {/* Block 2: TECH I WORK WITH */}
              <div className="about-info-block tech-stack-block">
                <div className="block-header">
                  <Settings size={19} className="block-header-icon" />
                  <h3 className="block-title">TECH I WORK WITH</h3>
                </div>
                <div className="tech-pills-row">
                  <div className="about-tech-pill">
                    <SiReact className="tech-pill-icon color-react" size={17} />
                    <span>React</span>
                  </div>
                  <div className="about-tech-pill">
                    <SiNodedotjs
                      className="tech-pill-icon color-node"
                      size={17}
                    />
                    <span>Node.js</span>
                  </div>
                  <div className="about-tech-pill">
                    <FaJava className="tech-pill-icon color-java" size={17} />
                    <span>Java</span>
                  </div>
                  {/* <div className="about-tech-pill">
                    <SiSpringboot className="tech-pill-icon color-spring" size={17} />
                    <span>Spring Boot</span>
                  </div> */}
                  <div className="about-tech-pill">
                    <SiJavascript
                      className="tech-pill-icon color-yellow"
                      size={17}
                      style={{color:"#F7DF1E"}}
                    />
                    <span>javascript</span>
                  </div>
                  <div className="about-tech-pill">
                    <SiExpress
                      className="tech-pill-icon color-express"
                      size={17}
                    />
                    <span>ExpressJs</span>
                  </div>
                  <div className="about-tech-pill">
                    <SiMongodb
                      className="tech-pill-icon color-mongo"
                      size={17}
                    />
                    <span>MongoDB</span>
                  </div>
                  <div className="about-tech-pill">
                    <SiMysql className="tech-pill-icon color-mysql" size={17} />
                    <span>MySQL</span>
                  </div>
                </div>
              </div>

              {/* Block 3: CURRENTLY LEARNING Card */}
              <div className="currently-learning-card">
                <div className="learning-card-left">
                  <div className="learning-rocket-wrapper">
                    <Rocket size={26} className="learning-rocket-icon" />
                  </div>
                  <div className="learning-text-wrapper">
                    <span className="learning-eyebrow">CURRENTLY LEARNING</span>
                    <h4 className="learning-title">Java & Spring Boot</h4>
                    <p className="learning-description">
                      Building skills for a bigger tomorrow...
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="learning-action-btn"
                  aria-label="Learn more about current focus"
                  onClick={() => {
                    const el = document.querySelector("#skills");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ================= BOTTOM HIGHLIGHTS STRIP ================= */}
        <div className="about-bottom-strip-wrapper">
          <div className="about-bottom-capsule">
            {/* 1. Education */}
            <div className="strip-item">
              <div className="strip-icon-box">
                <GraduationCap size={22} className="strip-icon-svg" />
              </div>
              <div className="strip-text-box">
                <h5 className="strip-title">BCA</h5>
                <span className="strip-subtitle">Arul Anandar College</span>
              </div>
            </div>

            <div className="strip-separator" />

            {/* 2. Role */}
            <div className="strip-item">
              <div className="strip-icon-box">
                <Laptop size={22} className="strip-icon-svg" />
              </div>
              <div className="strip-text-box">
                <h5 className="strip-title">Full Stack Developer</h5>
                <span className="strip-subtitle">3mon Experience</span>
              </div>
            </div>

            <div className="strip-separator" />

            {/* 3. Location */}
            <div className="strip-item">
              <div className="strip-icon-box">
                <MapPin size={22} className="strip-icon-svg" />
              </div>
              <div className="strip-text-box">
                <h5 className="strip-title">Tamil Nadu, India</h5>
                <span className="strip-subtitle">Madurai</span>
              </div>
            </div>

            <div className="strip-separator" />

            {/* 4. Mindset */}
            <div className="strip-item">
              <div className="strip-icon-box">
                <Zap size={22} className="strip-icon-svg" />
              </div>
              <div className="strip-text-box">
                <h5 className="strip-title">Always Learning</h5>
                <span className="strip-subtitle">Growing Every Day</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
