import {projectCommunityAdmin, projectFacultyForm,projectS2BTech,projectEcommerce} from "../assets";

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
    category: "Frontend Development",
    title: "S2B Technologies – Corporate Website",
    description:
      "A modern corporate website designed for a digital technology and marketing company, featuring premium visual design, interactive animations, service showcases, responsive layouts, and customer engagement interfaces.",
    image: projectS2BTech,
    tags: [
      "React.js",
      "JavaScript",
      "CSS3",
      "Responsive Design",
      "UI/UX"
    ],
    liveDemo: "#",
    github: "#"
  },
  {
    id: 2,
    category: "Admin Dashboard",
    title: "Community Management Platform",
    description:
      "A centralized community administration dashboard designed to manage matrimony profiles, user accounts, membership plans, approval workflows, payment reports, and community welfare services through an intuitive interface.",
    image: projectCommunityAdmin,
    tags: [
      "React.js",
      "JavaScript",
      "Dashboard UI",
      "Data Visualization",
      "REST API"
    ],
    liveDemo: "#",
    github: "#"
  },
  {
    id: 3,
    category: "Full Stack Development",
    title: "E-Commerce Shopping Platform",
    description:
      "A full-stack e-commerce platform built with the MERN stack, featuring product browsing, category-based filtering, user authentication, shopping cart functionality, and a responsive shopping experience.",
    image: projectEcommerce,
    tags: [
      "React.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "REST API"
    ],
    liveDemo: "https://ecommerce-aanb.onrender.com/",
    github: "#"
  },
  {
    id: 4,
    category: "Educational Web Application",
    title: "Faculty Profile Management System",
    description:
      "An educational web application designed to simplify faculty information collection and profile generation, featuring structured data entry, faculty photo uploads, department selection, and professional profile creation.",
    image: projectFacultyForm,
    tags: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "Form Validation",
      "Responsive Design"
    ],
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
