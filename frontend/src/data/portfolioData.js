import {
  projectMernPlaceholder,
  projectPortalPlaceholder,
  projectApiPlaceholder,
} from "../assets";

export const personalInfo = {
  name: "ROHITHKUMAR",
  displayName: "Rohithkumar",
  role: "Full Stack Developer",
  specialization: "MERN Stack",
  tagline: "BUILD • LEARN • GROW",
  bio: "Turning ideas into scalable, user-friendly digital experiences.",
  status: "Open to Opportunities",
  statusSubtext: "Let's build something amazing!",
  quote: "TURNING IDEAS INTO REALITY",
  socialLinks: {
    github: "https://github.com/",
    linkedin: "https://linkedin.com/in/",
    email: "mailto:itsrohith.tech@gmail.com",
    instagram: "https://instagram.com/its_roar_rohith",
    youtube: "https://youtube.com/"
  },
  resumeUrl: `../../public/Rohith-resume.pdf`
};

export const whatsappConfig = {
  // International format digits (e.g., "919876543210" for +91 98765 43210)
  phoneNumber: import.meta.env.VITE_WHATSAPP_NUMBER || "918940326697",
  defaultMessage:
    "Hi! I came across your portfolio and would like to connect with you regarding an opportunity.",
  ctaLabel: "Let's Connect",
};
// export const logo ="../assets/images/RK-logo.png"

export const techStack = [
  { name: "MongoDB", category: "Database", icon: "mongodb", color: "#47A248" },
  { name: "Express.js", category: "Backend", icon: "express", color: "#000000" },
  { name: "React.js", category: "Frontend", icon: "react", color: "#61DAFB" },
  { name: "Node.js", category: "Backend", icon: "nodejs", color: "#339933" },
  { name: "JavaScript", category: "Language", icon: "javascript", color: "#F7DF1E" },
  { name: "HTML5", category: "Frontend", icon: "html5", color: "#E34F26" },
  { name: "CSS3", category: "Frontend", icon: "css3", color: "#1572B6" },
  { name: "Git", category: "DevOps", icon: "git", color: "#F05032" },
  { name: "GitHub", category: "DevOps", icon: "github", color: "#181717" }
];

export const highlights = [
  {
    id: "education",
    title: "BCA",
    subtitle: "Arul Anandar College",
    icon: "GraduationCap",
  },
  {
    id: "role",
    title: "Full Stack Developer",
    subtitle: "3mon Experience",
    icon: "Laptop",
  },
  {
    id: "location",
    title: "Tamil Nadu, India",
    subtitle: "Madurai",
    icon: "MapPin",
  },
  {
    id: "learning",
    title: "Always Learning",
    subtitle: "Growing Every Day",
    icon: "Zap",
  },
];

export const projectsData = [
  {
    id: 1,
    category: "Full Stack Platform",
    title: "Full Stack MERN Application",
    description: "A comprehensive full-stack web platform built with MongoDB, Express, React, and Node.js featuring authentication, real-time updates, and responsive UI.",
    image: projectMernPlaceholder,
    tags: ["React", "Node.js", "Express", "MongoDB", "REST API"],
    liveDemo: "#",
    github: "#"
  },
  {
    id: 2,
    category: "Frontend Experience",
    title: "Interactive Web Portal",
    description: "Modern, dynamic client-side application emphasizing fluid user interactions, component-driven design, and state management.",
    image: projectPortalPlaceholder,
    tags: ["React.js", "JavaScript", "CSS3", "Vite"],
    liveDemo: "#",
    github: "#"
  },
  {
    id: 3,
    category: "Backend Architecture",
    title: "RESTful API Backend Service",
    description: "Robust backend microservice architecture featuring JWT authentication, database indexing, and CRUD operation endpoints.",
    image: projectApiPlaceholder,
    tags: ["Node.js", "Express.js", "MongoDB", "Git"],
    liveDemo: "#",
    github: "#"
  }
];

export const experienceData = [
  {
    role: "Full Stack Developer Intern",
    company: "Full Stack Development",
    period: "Recent",
    type: "Internship / Practical",
    points: [
      "Developed responsive and interactive web interfaces using React.js and modern CSS.",
      "Designed and integrated RESTful APIs using Express.js and Node.js with MongoDB.",
      "Collaborated with version control (Git & GitHub) following industry standard coding practices."
    ]
  }
];

export const educationData = [
  {
    degree: "BCA (Bachelor of Computer Applications)",
    institution: "Arul Anandar College",
    type: "Undergraduate Degree",
    description: "Built strong foundations in core computer science principles, database architectures, algorithmic problem-solving, and full-stack software development.",
    highlights: ["Computer Applications", "Software Engineering", "Database Systems"]
  },
  {
    degree: "Higher Secondary Education",
    institution: "Saravana's School",
    type: "Schooling & Foundation",
    description: "Developed core analytical thinking, scientific reasoning, and mathematical fundamentals that sparked passion for computer technologies.",
    highlights: ["Mathematics & Computer Science", "Analytical Thinking", "Foundational Rigor"]
  },
  {
    degree: "SSLC",
    institution: "Saravana's School",
    type: "Schooling & Foundation",
    description: "Developed core analytical thinking, scientific reasoning, and mathematical fundamentals that sparked passion for computer technologies.",
    highlights: ["Mathematics & Computer Science", "Analytical Thinking", "Foundational Rigor"]
  }
];
