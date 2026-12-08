"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import Eyebrow from "../ui/Eyebrow";

export default function Extracurriculars() {
  const activities: { title: string; items: string[]; project?: string; photo?: { src: string; alt: string } }[] = [
    {
      title: "Eagle Scout",
      project: "trail-bridge",
      photo: { src: "/images/bridge.jpeg", alt: "Jay Sen in Scout uniform standing on the finished trail bridge in Boyce Park" },
      items: [
        "12+ years of Scouting experience; 34 Merit Badges earned",
        "Eagle Project: designed and built a 10×3 ft trail bridge in Boyce Park, Monroeville, PA, used by hikers, mountain bikers, and horse riders",
        "Senior Patrol Leader (Feb 2023 – Jun 2025), Patrol Leader (Feb 2022 – Feb 2023) - led Troop 220 to 3rd place in the 2024 Lackawanna District Klondike Derby",
        "Eagle Scout project featured in Allegheny County Parks Foundation's June 2025 newsletter",
      ],
    },
    {
      title: "Cello Performance",
      items: [
        "Rana's Music Studio - 14+ years of private and group lessons and performances",
        "Rensselaer Orchestra member; Lead Cello Ensemblist",
        "Performed in local nursing homes, malls, and seasonal recitals",
        "PMEA Region 1 Finalist (2019)",
        "Pittsburgh Symphony Orchestra Side-by-Side Alternate Cellist",
        "Principal Cellist - Gateway High School Orchestra performance at Disney Springs, Lake Buena Vista, FL",
      ],
    },
    {
      title: "Volunteering",
      items: [
        "50+ hours of community service with Boy Scouts of America - cleanups in Monroeville and Pitcairn, PA; trail maintenance in Boyce Park; campsite work at Laurel Highlands",
        "National Honor Society (Gateway Senior High School) - packed 170+ food bags weekly and distributed food monthly to 600+ families",
        "Interact Club - Holiday Brunch at Forbes Hospital, Monroeville Park Cleanup, and Rotary Club events",
      ],
    },
    {
      title: "Hobbies & Interests",
      items: [
        "Engineering research: combustion engines and aspirations, racecar aero package design, and rocket engines ",
        "Photography",
        "Website Design",
      ],
    },
  ];

  return (
    <section id="extracurriculars" className="relative py-20 px-6 bg-cream text-ink">

      <div className="relative max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <Eyebrow>Beyond Engineering</Eyebrow>
        </motion.div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {activities.map((activity, idx) => (
            <motion.div
              key={activity.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="border border-ink/10 rounded-md p-6 md:p-8 bg-cream-raised"
            >
              {activity.photo && (
                <a
                  href={activity.project ? `#project-${activity.project}` : undefined}
                  className="block relative -mx-6 -mt-6 md:-mx-8 md:-mt-8 mb-6 aspect-[4/3] overflow-hidden rounded-t-md"
                >
                  <Image
                    src={activity.photo.src}
                    alt={activity.photo.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 560px"
                    className="object-cover"
                    style={{ objectPosition: "50% 45%" }}
                  />
                </a>
              )}

              <h3 className="font-display text-xl mb-6 text-ink">
                {activity.title}
              </h3>

              <ul className="space-y-4 list-none pl-0">
                {activity.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 leading-relaxed text-ink/75">
                    <span className="mt-2 h-1.5 w-1.5 bg-accent shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {activity.project && (
                <a
                  href={`#project-${activity.project}`}
                  className="mt-6 inline-block font-semibold text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent"
                >
                  See the bridge project
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
