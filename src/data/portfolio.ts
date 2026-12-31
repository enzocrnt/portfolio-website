import type { BiomeName } from "@/lib/cave/biomes";

export type ProjectLink = { label: string; href: string };
export type ProjectImage = { src: string; width: number; height: number; alt: string };

export type Project = {
  name: string;
  /** Longer official name, shown under the short one. */
  fullName?: string;
  biome: BiomeName;
  summary: string;
  detail: string;
  /** Technologies used, or the role when the project is not code yet. */
  madeWith: string;
  links: ProjectLink[];
  images: ProjectImage[];
};

export const intro = [
  "My interest in photography and video led me to code. I wanted to automate the slow parts, like backing up and sorting my files.",
  "Today, I’m studying web development and making tools I can use myself.",
];

export const facts = [
  { label: "Education", value: "University of Santo Tomas" },
  { label: "Specialization", value: "Network and Security" },
  { label: "Certification", value: "Certified Cyber Security Analyst (C3SA)" },
];

export const projects: Project[] = [
  {
    name: "Reroll",
    biome: "crystal",
    summary:
      "Finds photos from any day, trip or year, suggests a set of 20, and posts the ones you choose to Instagram as a carousel.",
    detail: "Suggesting a new set went from 597 ms to 1.2 ms in a test with 20,000 files.",
    madeWith: "Python, SQLite, Selenium, JavaScript",
    links: [
      { label: "Visit the website", href: "https://reroll-site.vercel.app/" },
      { label: "Code", href: "https://github.com/enzocrnt/reroll" },
    ],
    images: [{ src: "/images/reroll.jpg", width: 1440, height: 960, alt: "Reroll suggesting a set of photos for one month" }],
  },
  {
    name: "offload",
    biome: "mushroom",
    summary:
      "Copies an SD card to two drives at once, checks every copy against the original, then says when the card is safe to format.",
    detail:
      "It can also upload a shoot to Google Drive, with access only to the files it creates. More than 100 automated tests run on Windows, macOS and Linux.",
    madeWith: "Python, Google Drive API, OAuth 2.0, JavaScript",
    links: [
      { label: "Visit the website", href: "https://enzocrnt.github.io/offload/" },
      { label: "Code", href: "https://github.com/enzocrnt/offload" },
    ],
    images: [{ src: "/images/offload-dashboard.jpg", width: 1568, height: 1026, alt: "offload showing that an SD card is safe to format" }],
  },
  {
    name: "Mealzy",
    biome: "fern",
    summary: "An Android app for tracking calories and planning meals, made as a group project.",
    detail: "I added online food search, a date navigator for logged meals, and sign-up with custom weight goals.",
    madeWith: "Kotlin, Firebase, Cloud Firestore",
    links: [
      { label: "Visit the website", href: "https://mealzy-app.vercel.app/" },
      { label: "Code", href: "https://github.com/enzocrnt/mealzy-app" },
    ],
    images: [
      { src: "/images/home.webp", width: 540, height: 1171, alt: "Mealzy home screen with the day’s calories" },
      { src: "/images/planner.webp", width: 540, height: 1171, alt: "Mealzy meal planner screen" },
    ],
  },
  {
    name: "Scrapbook",
    biome: "honey",
    summary:
      "Sorts a messy folder of photos by date, then opens it as an album you can turn through. It also finds duplicates.",
    detail: "Nothing is uploaded, and sorting can be undone.",
    madeWith: "Python, JavaScript, HTML, CSS",
    links: [{ label: "See it on GitHub", href: "https://github.com/enzocrnt/scrapbook" }],
    images: [{ src: "/images/scrapbook.jpg", width: 1440, height: 960, alt: "Scrapbook album open to a year of photos" }],
  },
  {
    name: "TanDEM",
    fullName: "M.B. Tan Dental Management System",
    biome: "rain",
    summary:
      "Booking, billing and patient records for a dental clinic in Manila. I manage the team of eight students building it.",
    detail:
      "We have gone from client requirements and design documents to a working front-end prototype. It is still in progress.",
    madeWith: "Project Manager, Software Engineering",
    links: [],
    images: [{ src: "/images/tandem.jpg", width: 1908, height: 1096, alt: "TanDEM patient dashboard prototype" }],
  },
];

export const experience = [
  {
    role: "Executive Assistant to the Chief Relations Officer",
    organization: "AWS Builders - UST",
    period: "2026 to now",
    description:
      "I handle external relations emails. I ran 6 email campaigns that reached 351 people, promoting AWS General Assembly, DataCamp and a Cloud Essentials workshop.",
  },
  {
    role: "Technical Development Staff",
    organization: "UST Technovation Society",
    period: "2025 to 2026",
    description:
      "I built internal pages for managing articles and events with Next.js, TypeScript and Tailwind CSS, working with a team in Git.",
  },
];

/** `icon` is a path drawn inside a 100 by 100 charm. */
export const skills = [
  {
    name: "Networking and security",
    items: ["TCP/IP", "Subnetting", "Routing and switching", "Cisco Packet Tracer", "OAuth 2.0"],
    color: "#8fd0e8",
    icon: "M50 22v56M26 36l48 28M74 36L26 64M50 36l12 7v14l-12 7-12-7V43zM50 22l24 14v28L50 78 26 64V36z",
  },
  {
    name: "Languages",
    items: ["Python", "JavaScript", "TypeScript", "Kotlin", "PHP", "SQL", "HTML", "CSS"],
    color: "#8fa8f4",
    icon: "M34 74C36 44 50 26 72 24c0 24-14 38-34 40M34 74l20-26M44 60l14 1M50 50l13-2",
  },
  {
    name: "Frameworks and APIs",
    items: ["Next.js", "Tailwind CSS", "FastAPI", "Selenium", "Eel", "REST APIs", "Google Drive API"],
    color: "#b79bf5",
    icon: "M28 70V40l22-14 22 14v30M28 70h44M42 70V54q8-10 16 0v16M50 26v-6",
  },
  {
    name: "Data and cloud",
    items: ["SQLite", "Firebase Authentication", "Cloud Firestore", "AWS Lambda and Lightsail (workshops)"],
    color: "#e8c877",
    icon: "M34 34q16-10 32 0v34q-16 10-32 0zM34 34q16 10 32 0M34 51q16 10 32 0",
  },
  {
    name: "Tools",
    items: ["Git", "GitHub", "VS Code", "Android Studio", "Docker (basics)", "Notion"],
    color: "#8ecb97",
    icon: "M34 72l24-24M52 34q10-12 22-4l-10 10 2 6 6 2 8-10q4 14-10 20-6 2-10 0",
  },
];

export const contactMessage =
  "If you’re building something or stuck on a tricky problem, I’d love to hear about it. For work, collabs or a quick hello, you can find me here:";

/** `icon` is a filled path in a 24 by 24 box. */
export const contacts = [
  {
    label: "Email",
    href: "mailto:carnateenzo@gmail.com",
    text: "carnateenzo@gmail.com",
    icon: "M12 12.7.6 5.1A2 2 0 0 1 2 4h20a2 2 0 0 1 1.4 1.1zM0 7.3V18a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V7.3l-12 8z",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/enzo-carnate/",
    text: "enzo-carnate",
    icon: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
  {
    label: "GitHub",
    href: "https://github.com/enzocrnt",
    text: "enzocrnt",
    icon: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/kyleenzo.carnate",
    text: "kyleenzo.carnate",
    icon: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  },
];

export const resumeHref = "/Carnate_CV.pdf";
