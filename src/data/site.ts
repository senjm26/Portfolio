// Central site config. Edit values here - they propagate to Navbar, Hero,
// About, Contact, and Footer automatically.

export interface SiteConfig {
  name: string;
  monogram: string;
  discipline: string;
  school: string;
  /** One line on what you're looking for, shown in the hero and in link previews. */
  seeking: string;
  location: string;
  email: string;
  resumeHref: string;
  linkedinUrl: string;
}

export const siteConfig: SiteConfig = {
  name: "Jay Sen",
  monogram: "Jay Sen",
  discipline: "Mechanical Engineering Student",
  school: "Rensselaer Polytechnic Institute",
  seeking: "Seeking manufacturing and production engineering internships",
  location: "Pennsylvania, United States",
  email: "senjm26@gmail.com",
  resumeHref: "/resume.pdf",
  linkedinUrl: "https://linkedin.com/in/jaymsen",
};
