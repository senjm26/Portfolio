"use client";

import { motion } from "framer-motion";
import { useForm, ValidationError } from "@formspree/react";
import { Linkedin, FileDown } from "lucide-react";
import { useState, useEffect } from "react";
import { siteConfig } from "@/data/site";
import Eyebrow from "../ui/Eyebrow";

export default function Contact() {
  const [state, handleSubmit] = useForm("mqedbzop");
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (state.succeeded) {
      setShowSuccess(true);
      const timer = setTimeout(() => {
        setShowSuccess(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [state.succeeded]);

  return (
    <section
      id="contact"
      className="relative py-20 px-6 bg-cream text-ink overflow-hidden"
    >
      <div className="relative max-w-6xl mx-auto grid md:grid-cols-2 gap-24 items-start">
        {/* LEFT SIDE */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <Eyebrow>Contact</Eyebrow>

          <p className="font-display mt-8 text-2xl md:text-3xl leading-tight mb-4 text-ink">
            Hiring for a manufacturing or production internship?
          </p>

          <p className="text-ink/75 text-lg leading-relaxed mb-10 max-w-150">
            I&apos;m looking for a manufacturing, production, or mechanical
            engineering internship. Email me or send a message here.
          </p>

          <div className="space-y-1">
            <a href={`mailto:${siteConfig.email}`} className="text-lg font-semibold text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent">
              {siteConfig.email}
            </a>
            <p className="text-ink/65">{siteConfig.location}</p>
          </div>

          <div className="mt-10 flex items-center gap-8">
            <a
              href={siteConfig.resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 font-semibold text-ink hover:text-accent transition"
            >
              <FileDown size={18} />
              Resume
            </a>

            <a
              href={siteConfig.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 font-semibold text-ink hover:text-accent transition"
            >
              <Linkedin size={18} />
              LinkedIn
            </a>
          </div>

        </motion.div>

        {/* RIGHT SIDE */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <p className="mb-6 font-display text-xl text-ink">Send a message</p>
          {showSuccess ? (
            <div className="border border-ink/15 rounded-md p-10 bg-cream-raised">
              <p className="text-xl font-medium mb-4">
                Message sent successfully.
              </p>

              <button
                onClick={() => setShowSuccess(false)}
                className="font-semibold text-accent underline underline-offset-4"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <input
                    type="text"
                    name="name"
                    placeholder="Name"
                    required
                    className="w-full border border-ink/20 rounded-sm px-4 py-3 text-lg bg-cream-raised focus:outline-none focus:border-accent transition placeholder:text-ink/45"
                  />
                </div>

                <div>
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    required
                    className="w-full border border-ink/20 rounded-sm px-4 py-3 text-lg bg-cream-raised focus:outline-none focus:border-accent transition placeholder:text-ink/45"
                  />
                  <ValidationError prefix="Email" field="email" errors={state.errors} />
                </div>

                <div>
                  <input
                    type="text"
                    name="subject"
                    placeholder="Subject"
                    required
                    className="w-full border border-ink/20 rounded-sm px-4 py-3 text-lg bg-cream-raised focus:outline-none focus:border-accent transition placeholder:text-ink/45"
                  />
                </div>

                <div>
                  <textarea
                    name="message"
                    placeholder="Message"
                    rows={4}
                    required
                    className="w-full border border-ink/20 rounded-sm px-4 py-3 text-lg bg-cream-raised focus:outline-none focus:border-accent transition resize-none placeholder:text-ink/45"
                  />
                  <ValidationError prefix="Message" field="message" errors={state.errors} />
                </div>
              </div>

              <button
                type="submit"
                disabled={state.submitting}
                className="px-8 py-3 rounded-sm bg-accent font-semibold text-white hover:bg-ink transition disabled:opacity-60"
              >
                {state.submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}
