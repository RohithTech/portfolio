import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { personalInfo } from '../../data/portfolioData';
import {
  FaEnvelope,
  FaPaperPlane,
  FaCheckCircle,
  FaExclamationCircle,
  FaRegCopy,
  FaCheck,
  FaGithub,
  FaLinkedinIn,
  FaInstagram,
} from 'react-icons/fa';
import {
  gsap,
  GSAP_EASE,
  animateSectionHeader,
  animateStaggeredItems,
  createViewportLoopTrigger,
  prefersReducedMotion,
} from '../../utils/gsapAnimations';
import {
  CONTACT_RECIPIENT_EMAIL,
  getRemainingCooldownMs,
  sendContactEmail,
  validateContactField,
  validateContactForm,
} from '../../utils/contactEmailService';
import './Contact.css';

const INITIAL_FORM_STATE = { name: '', email: '', subject: '', message: '' };
const INITIAL_ERROR_STATE = { name: '', email: '', subject: '', message: '' };

export const Contact = () => {
  const sectionRef = useRef(null);
  const successRef = useRef(null);
  const errorAlertRef = useRef(null);
  const isSendingRef = useRef(false);
  const formOpenedAtRef = useRef(0);
  const successTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [fieldErrors, setFieldErrors] = useState(INITIAL_ERROR_STATE);
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(() =>
    Math.ceil(getRemainingCooldownMs() / 1000)
  );
  const [isEmailCopied, setIsEmailCopied] = useState(false);

  // Maintain live 1-second cooldown countdown while rate-limit window is active
  useEffect(() => {
    if (cooldownSeconds <= 0) return;

    const timer = window.setInterval(() => {
      const nextSecs = Math.ceil(getRemainingCooldownMs() / 1000);
      setCooldownSeconds(nextSecs);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  // Clean up pending UI timers on unmount and record initial mount timestamp for dwell-time spam guard
  useEffect(() => {
    formOpenedAtRef.current = Date.now();
    return () => {
      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Animate success notification with green checkmark when message is delivered
  useLayoutEffect(() => {
    const el = successRef.current;
    if (!isSubmitted || !el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const icon = el.querySelector('.success-check-wrap');
      const texts = el.querySelectorAll('h3, p, .success-reset-btn');

      gsap.fromTo(
        el,
        { opacity: 0, scale: 0.94, y: 12 },
        { opacity: 1, scale: 1, y: 0, duration: 0.46, ease: GSAP_EASE.reveal, clearProps: 'transform,opacity' }
      );

      if (icon) {
        gsap.fromTo(
          icon,
          { scale: 0.4, rotation: -14, opacity: 0 },
          { scale: 1, rotation: 0, opacity: 1, duration: 0.56, ease: 'back.out(2.1)', clearProps: 'transform,opacity' }
        );
      }

      if (texts.length > 0) {
        gsap.fromTo(
          texts,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.42, stagger: 0.08, delay: 0.12, ease: GSAP_EASE.reveal, clearProps: 'transform,opacity' }
        );
      }
    }, successRef);

    return () => ctx.revert();
  }, [isSubmitted]);

  // Animate inline error notification gently when shown
  useLayoutEffect(() => {
    const el = errorAlertRef.current;
    if (!submitError || !el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: -6 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    }, errorAlertRef);

    return () => ctx.revert();
  }, [submitError]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia(sectionRef);

    mm.add(
      {
        reduceMotion: '(prefers-reduced-motion: reduce)',
        isMobile: '(max-width: 767.98px)',
        isDesktop: '(min-width: 768px)',
      },
      (context) => {
        const { reduceMotion, isMobile } = context.conditions;
        if (reduceMotion) return;

        section.classList.add('contact-animating');

        const badge = section.querySelector('.section-badge');
        const titleMasks = section.querySelectorAll('.section-main-heading .reveal-word-mask');
        const titleWords = section.querySelectorAll('.section-main-heading .reveal-word');
        const desc = section.querySelector('.section-sub-desc');
        const infoCard = section.querySelector('.contact-info-card');
        const formCard = section.querySelector('.contact-form-card');
        const infoItems = section.querySelectorAll(
          '.contact-card-title, .contact-card-text, .contact-method-item, .contact-status-box, .contact-social-row'
        );
        const formItems = section.querySelectorAll('.form-group, .submit-message-btn');
        const lightTracers = section.querySelectorAll('.converging-tracer');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 76%',
            once: true,
          },
          onComplete: () => section.classList.remove('contact-animating'),
        });

        animateSectionHeader(tl, {
          badge,
          words: titleWords,
          masks: titleMasks,
          description: desc,
        });

        if (infoCard) {
          tl.fromTo(
            infoCard,
            { y: 26, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.68, ease: GSAP_EASE.reveal, clearProps: 'transform,opacity' },
            0.28
          );
        }

        if (formCard) {
          tl.fromTo(
            formCard,
            { y: 26, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.68, ease: GSAP_EASE.reveal, clearProps: 'transform,opacity' },
            0.36
          );
        }

        animateStaggeredItems(tl, infoItems, {
          y: 14,
          duration: 0.5,
          stagger: 0.07,
          position: 0.4,
        });

        animateStaggeredItems(tl, formItems, {
          y: 14,
          duration: 0.5,
          stagger: 0.06,
          position: 0.44,
        });

        // Subtle continuous converging light pulse along paths (desktop, paused offscreen)
        const tracerTweens = [];
        if (!isMobile && lightTracers.length > 0) {
          lightTracers.forEach((path, idx) => {
            gsap.set(path, { strokeDashoffset: 320 });
            tracerTweens.push(
              gsap.to(path, {
                strokeDashoffset: -320,
                duration: 5.8 + idx * 1.1,
                repeat: -1,
                ease: GSAP_EASE.linear,
                paused: true,
              })
            );
          });
        }

        createViewportLoopTrigger(section, {
          onPlay: () => tracerTweens.forEach((t) => t.play()),
          onPause: () => tracerTweens.forEach((t) => t.pause()),
        });

        return () => {
          section.classList.remove('contact-animating');
        };
      }
    );

    return () => {
      section.classList.remove('contact-animating');
      mm.revert();
    };
  }, []);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (submitError) setSubmitError('');
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: validateContactField(field, value),
      }));
    }
  };

  const handleFieldBlur = (field) => {
    const errorMsg = validateContactField(field, formData[field]);
    if (errorMsg || fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: errorMsg }));
    }
  };

  const handleResetSuccessView = () => {
    if (successTimerRef.current) {
      window.clearTimeout(successTimerRef.current);
      successTimerRef.current = null;
    }
    setIsSubmitted(false);
    formOpenedAtRef.current = Date.now();
  };

  const handleCopyEmail = async () => {
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(CONTACT_RECIPIENT_EMAIL);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const tempInput = document.createElement('textarea');
        tempInput.value = CONTACT_RECIPIENT_EMAIL;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'absolute';
        tempInput.style.left = '-9999px';
        document.body.appendChild(tempInput);
        tempInput.select();
        copied = document.execCommand('copy');
        document.body.removeChild(tempInput);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setIsEmailCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setIsEmailCopied(false);
      }, 2200);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSendingRef.current || isSubmitting) return;

    setSubmitError('');

    const { isValid, errors } = validateContactForm(formData);
    setFieldErrors(errors);
    if (!isValid) {
      setSubmitError('Please fix the highlighted fields before sending.');
      return;
    }

    const remainingMs = getRemainingCooldownMs();
    if (remainingMs > 0) {
      const secs = Math.ceil(remainingMs / 1000);
      setCooldownSeconds(secs);
      setSubmitError(`Please wait ${secs}s before sending another message.`);
      return;
    }

    isSendingRef.current = true;
    setIsSubmitting(true);

    try {
      await sendContactEmail({
        formData,
        honeypotValue: honeypot,
        formOpenedAt: formOpenedAtRef.current,
      });

      // Reset form only after verified delivery
      setFormData(INITIAL_FORM_STATE);
      setFieldErrors(INITIAL_ERROR_STATE);
      setHoneypot('');
      setSubmitError('');
      setIsSubmitted(true);
      setCooldownSeconds(Math.ceil(getRemainingCooldownMs() / 1000));

      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
      successTimerRef.current = window.setTimeout(() => {
        setIsSubmitted(false);
        formOpenedAtRef.current = Date.now();
      }, 5500);
    } catch (err) {
      if (err?.fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      const nextCooldown = Math.ceil(getRemainingCooldownMs() / 1000);
      if (nextCooldown > 0) {
        setCooldownSeconds(nextCooldown);
      }
      setSubmitError(
        err?.message || 'Failed to send your message. Please try again or email directly.'
      );
    } finally {
      isSendingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const isButtonDisabled = isSubmitting || cooldownSeconds > 0;

  return (
    <section className="section-container contact-section" id="contact" ref={sectionRef}>
      {/* Subtle Converging Blue Light Paths (Destination of the Journey) */}
      <div className="contact-converging-bg" aria-hidden="true">
        <svg
          className="contact-paths-svg"
          viewBox="0 0 1200 600"
          fill="none"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="contactPathGradLeft" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--contact-path-color)" stopOpacity="0" />
              <stop offset="50%" stopColor="var(--contact-path-color)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--contact-path-color)" stopOpacity="0.12" />
            </linearGradient>
            <linearGradient id="contactPathGradRight" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--contact-path-color)" stopOpacity="0" />
              <stop offset="50%" stopColor="var(--contact-path-color)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--contact-path-color)" stopOpacity="0.12" />
            </linearGradient>
          </defs>

          {/* Base soft architectural converging arcs */}
          <path
            className="converging-base-path"
            d="M -40 110 C 260 150, 420 260, 600 320"
            stroke="url(#contactPathGradLeft)"
            strokeWidth="1.25"
          />
          <path
            className="converging-base-path"
            d="M -40 460 C 240 410, 430 340, 600 320"
            stroke="url(#contactPathGradLeft)"
            strokeWidth="1.25"
          />
          <path
            className="converging-base-path"
            d="M 1240 110 C 940 150, 780 260, 600 320"
            stroke="url(#contactPathGradRight)"
            strokeWidth="1.25"
          />
          <path
            className="converging-base-path"
            d="M 1240 460 C 960 410, 770 340, 600 320"
            stroke="url(#contactPathGradRight)"
            strokeWidth="1.25"
          />

          {/* Subtle animated light pulses */}
          <path
            className="converging-tracer"
            d="M -40 110 C 260 150, 420 260, 600 320"
            stroke="var(--contact-path-color)"
            strokeWidth="1.8"
            strokeDasharray="90 560"
            strokeLinecap="round"
          />
          <path
            className="converging-tracer"
            d="M 1240 110 C 940 150, 780 260, 600 320"
            stroke="var(--contact-path-color)"
            strokeWidth="1.8"
            strokeDasharray="90 560"
            strokeLinecap="round"
          />
          <path
            className="converging-tracer"
            d="M -40 460 C 240 410, 430 340, 600 320"
            stroke="var(--contact-path-color)"
            strokeWidth="1.6"
            strokeDasharray="75 560"
            strokeLinecap="round"
          />
        </svg>
        <div className="contact-convergence-core" />
      </div>

      <div className="section-inner">
        <div className="section-header-center">
          <span className="section-badge">GET IN TOUCH</span>
          <h2 className="section-main-heading" aria-label="Let's Build Something Amazing">
            {["Let's", 'Build', 'Something'].map((word) => (
              <React.Fragment key={word}>
                <span className="reveal-word-mask" aria-hidden="true">
                  <span className="reveal-word">{word}</span>
                </span>{' '}
              </React.Fragment>
            ))}
            <span className="highlight-text">
              <span className="reveal-word-mask" aria-hidden="true">
                <span className="reveal-word">Amazing</span>
              </span>
            </span>
          </h2>
          <p className="section-sub-desc">
            Have a project in mind, an opportunity to discuss, or just want to connect? Send a message!
          </p>
        </div>

        <div className="contact-grid">
          {/* Left: Contact Info */}
          <div className="contact-info-card">
            <h3 className="contact-card-title">Contact Information</h3>
            <p className="contact-card-text">
              I am actively looking for opportunities and open to discussing full-stack development roles, internships, and collaborations.
            </p>

            <div className="contact-methods">
              <div className="contact-method-item">
                <a href={personalInfo.socialLinks.email} className="contact-method-link">
                  <div className="contact-icon-box">
                    <FaEnvelope size={18} color="#0072FF" />
                  </div>
                  <div className="contact-method-text">
                    <span className="method-label">Direct Email</span>
                    <strong className="method-val">{CONTACT_RECIPIENT_EMAIL}</strong>
                  </div>
                </a>
                <button
                  type="button"
                  className={`contact-copy-btn ${isEmailCopied ? 'is-copied' : ''}`}
                  onClick={handleCopyEmail}
                  aria-label={isEmailCopied ? 'Email copied to clipboard' : 'Copy email address'}
                  title={isEmailCopied ? 'Copied!' : 'Copy email address'}
                >
                  {isEmailCopied ? (
                    <>
                      <FaCheck size={12} aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <FaRegCopy size={12} aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="contact-status-box">
              <div className="status-indicator-inline">
                <span className="status-pulse-dot"></span>
                <span>Open for Full-Stack Opportunities</span>
              </div>
              <p className="status-mini-sub">Ready to contribute to impactful engineering teams.</p>
            </div>

            <div className="contact-social-row">
              <span className="social-row-label">Connect with me:</span>
              <div className="social-pill-group">
                <a href={personalInfo.socialLinks.github} target="_blank" rel="noopener noreferrer" className="social-circle-btn" aria-label="GitHub">
                  <FaGithub size={18} />
                </a>
                <a href={personalInfo.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="social-circle-btn" aria-label="LinkedIn">
                  <FaLinkedinIn size={18} />
                </a>
                <a href={personalInfo.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="social-circle-btn" aria-label="Instagram">
                  <FaInstagram size={18} />
                </a>
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="contact-form-card">
            {isSubmitted ? (
              <div className="form-success-message" ref={successRef} role="status" aria-live="polite">
                <div className="success-check-wrap" aria-hidden="true">
                  <FaCheckCircle size={46} color="#22c55e" />
                </div>
                <h3>Message Sent!</h3>
                <p>
                  Thank you for reaching out. Your message has been delivered to{' '}
                  <strong>{CONTACT_RECIPIENT_EMAIL}</strong> and I will get back to you promptly.
                </p>
                <button
                  type="button"
                  className="success-reset-btn"
                  onClick={handleResetSuccessView}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-form" noValidate>
                {/* Autofill-safe honeypot anti-spam trap (visually hidden from human visitors) */}
                <div className="contact-honeypot-field" aria-hidden="true">
                  <input
                    id="contact-hp-check"
                    name="contact_hp_check"
                    type="text"
                    tabIndex={-1}
                    autoComplete="new-password"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    data-bwignore="true"
                    data-form-type="other"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="contact-name">Your Name</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'contact-name-err' : undefined}
                    className={fieldErrors.name ? 'input-has-error' : ''}
                    placeholder="e.g. Alex Smith"
                    value={formData.name}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    onBlur={() => handleFieldBlur('name')}
                    disabled={isSubmitting}
                  />
                  {fieldErrors.name && (
                    <span id="contact-name-err" className="form-field-error">
                      {fieldErrors.name}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="contact-email">Email Address</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'contact-email-err' : undefined}
                    className={fieldErrors.email ? 'input-has-error' : ''}
                    placeholder="alex@example.com"
                    value={formData.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    onBlur={() => handleFieldBlur('email')}
                    disabled={isSubmitting}
                  />
                  {fieldErrors.email && (
                    <span id="contact-email-err" className="form-field-error">
                      {fieldErrors.email}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="contact-subject">Subject</label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    aria-invalid={Boolean(fieldErrors.subject)}
                    aria-describedby={fieldErrors.subject ? 'contact-subject-err' : undefined}
                    className={fieldErrors.subject ? 'input-has-error' : ''}
                    placeholder="Opportunity / Collaboration"
                    value={formData.subject}
                    onChange={(e) => handleFieldChange('subject', e.target.value)}
                    onBlur={() => handleFieldBlur('subject')}
                    disabled={isSubmitting}
                  />
                  {fieldErrors.subject && (
                    <span id="contact-subject-err" className="form-field-error">
                      {fieldErrors.subject}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows="4"
                    required
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={fieldErrors.message ? 'contact-message-err' : undefined}
                    className={fieldErrors.message ? 'input-has-error' : ''}
                    placeholder="Hi Rohithkumar, I'd like to discuss..."
                    value={formData.message}
                    onChange={(e) => handleFieldChange('message', e.target.value)}
                    onBlur={() => handleFieldBlur('message')}
                    disabled={isSubmitting}
                  />
                  {fieldErrors.message && (
                    <span id="contact-message-err" className="form-field-error">
                      {fieldErrors.message}
                    </span>
                  )}
                </div>

                {submitError && (
                  <div className="form-error-alert" ref={errorAlertRef} role="alert">
                    <FaExclamationCircle size={15} className="form-error-icon" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className={`submit-message-btn ${isSubmitting ? 'is-loading' : ''}`}
                  disabled={isButtonDisabled}
                >
                  {isSubmitting ? (
                    <>
                      <span className="submit-spinner" aria-hidden="true" />
                      <span>Sending Message...</span>
                    </>
                  ) : cooldownSeconds > 0 ? (
                    <span>Wait {cooldownSeconds}s to Send Again</span>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <FaPaperPlane size={15} className="submit-plane-icon" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
