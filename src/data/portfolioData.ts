export interface SkillItem {
  name: string;
  level: 'Practical' | 'Learning';
}

export interface SkillCategory {
  title: string;
  icon: 'code' | 'cloud' | 'workflow' | 'cpu';
  skills: SkillItem[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  location: string;
  duration: string; // Editable
  description: string;
  responsibilities: string[];
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
  githubUrl?: string;
  liveUrl?: string;
  imagePlaceholderLabel: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  organization: string;
  date: string;
  credentialUrl?: string;
  status: 'Completed' | 'In Progress';
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  status: string;
  highlights: string[];
}

export const PORTFOLIO_CONFIG = {
  name: 'Nithish Kumar J',
  monogram: 'NK',
  tagline: 'Learning. Building. Innovating.',
  email: 'nithish.techops@gmail.com',
  phone: '+91 8072376681',
  linkedinUrl: 'https://www.linkedin.com/in/nithishj18',
  githubUrl: 'https://github.com/NKDevops18',
  profileImage: '/profile.jpg', // Easily replaceable in public/profile.jpg
  profileColorCutout: '/profile-cutout-color.png', // Natural-color transparent cutout for Hero particle formation
  // Set your Formspree form endpoint (e.g. "https://formspree.io/f/your_form_id")
  // Leave empty string "" if not yet configured — the UI will inform the user honestly.
  formspreeEndpoint: '',
};

export const ABOUT_BLOCKS = [
  {
    index: '01',
    label: 'Education',
    title: 'Electronics & Communication Engineering',
    subtitle: 'Third-Year Undergraduate',
  },
  {
    index: '02',
    label: 'Career Interest',
    title: 'Cloud Engineering',
    subtitle: 'DevOps & Automation',
  },
  {
    index: '03',
    label: 'Professional Focus',
    title: 'Continuous Learning',
    subtitle: 'Hands-on Development',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: 'Programming & Cloud',
    icon: 'code',
    skills: [
      { name: 'Python Programming (Basics)', level: 'Practical' },
      { name: 'Web Design & Development', level: 'Practical' },
      { name: 'Linux', level: 'Learning' },
      { name: 'AWS', level: 'Learning' },
      { name: 'Networking', level: 'Practical' },
    ],
  },
  {
    title: 'DevOps & Tools',
    icon: 'workflow',
    skills: [
      { name: 'Git & GitHub', level: 'Practical' },
      { name: 'DevOps Tools', level: 'Learning' },
      { name: 'Docker', level: 'Learning' },
      { name: 'CI/CD Fundamentals', level: 'Learning' },
    ],
  },
  {
    title: 'Hardware, IoT & Testing',
    icon: 'cpu',
    skills: [
      { name: 'IoT Systems', level: 'Practical' },
      { name: 'Sensor Testing & Assembly', level: 'Practical' },
      { name: 'Wire Testing & Soldering', level: 'Practical' },
      { name: 'Electronic Assembly & Quality Inspection', level: 'Practical' },
      { name: 'Basic Troubleshooting', level: 'Practical' },
    ],
  },
  {
    title: 'Professional Skills',
    icon: 'cloud',
    skills: [
      { name: 'Quick Learning', level: 'Practical' },
      { name: 'Communication Skills', level: 'Practical' },
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'jr-sensing',
    company: 'JR Sensing & Technologies',
    position: 'Engineering Intern',
    location: 'Hosur, Tamil Nadu',
    duration: 'April 2026 – Present', // Editable
    description:
      'Currently gaining practical industry exposure in sensor manufacturing, testing, and electronic component assembly.',
    responsibilities: [
      'Temperature sensor testing and assembly.',
      'Wire functionality testing and lug assembly.',
      'Insulation Resistance (IR) testing and quality inspection.',
      'Soldering activities involving Salzer 9K and 9K Black chips.',
      'Electronic components, testing procedures, and industrial safety practices.',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'personal-portfolio',
    number: '01',
    title: 'Personal Portfolio Website',
    category: 'Web Development',
    description:
      'A responsive professional portfolio showcasing my technical journey, skills, and achievements.',
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'Responsive UI'],
    githubUrl: 'https://github.com/NKDevops18/NKportfolio',
    liveUrl: 'https://nithish-portfolio-rouge.vercel.app/',
    imagePlaceholderLabel: 'Portfolio Architecture & Editorial UI',
  },
  {
    id: 'cloud-devops-labs',
    number: '02',
    title: 'Cloud & DevOps Projects',
    category: 'Cloud Engineering',
    description:
      'Hands-on experiments exploring cloud infrastructure, Linux environments, automation, and deployment workflows.',
    tags: ['Linux', 'AWS', 'Docker', 'Git', 'Automation'],
    githubUrl: '',
    liveUrl: '',
    imagePlaceholderLabel: 'Cloud Infrastructure & Automation Labs',
  },
  {
    id: 'electronics-sensors',
    number: '03',
    title: 'Electronics & Sensor Applications',
    category: 'Electronics',
    description:
      'Practical exploration of electronic components, sensor testing, and hardware-related concepts.',
    tags: ['Sensors', 'Circuit Testing', 'IR Testing', 'Hardware'],
    githubUrl: '',
    liveUrl: '',
    imagePlaceholderLabel: 'Sensor Testing & Hardware Prototyping',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'cert-cloud',
    title: 'Cloud Computing',
    organization: 'Add Issuing Organization',
    date: 'Add Completion Date',
    credentialUrl: '',
    status: 'In Progress',
  },
  {
    id: 'cert-devops',
    title: 'DevOps Fundamentals',
    organization: 'Add Issuing Organization',
    date: 'Add Completion Date',
    credentialUrl: '',
    status: 'In Progress',
  },
  {
    id: 'cert-python',
    title: 'Python Programming',
    organization: 'Add Issuing Organization',
    date: 'Add Completion Date',
    credentialUrl: '',
    status: 'In Progress',
  },
  {
    id: 'cert-linux',
    title: 'Linux Fundamentals',
    organization: 'Add Issuing Organization',
    date: 'Add Completion Date',
    credentialUrl: '',
    status: 'In Progress',
  },
  {
    id: 'cert-aws',
    title: 'AWS Learning',
    organization: 'AWS Training / Platform',
    date: 'Add Completion Date',
    credentialUrl: '',
    status: 'In Progress',
  },
  {
    id: 'cert-workshop',
    title: 'Technical Workshops & Internship',
    organization: 'JR Sensing & Technologies / Academic',
    date: '2026',
    credentialUrl: '',
    status: 'Completed',
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'ece-degree',
    degree: 'B.E. Electronics and Communication Engineering (ECE)',
    institution: 'Pandian Saraswathi Yadav Engineering College',
    period: '2024 – 2028',
    status: 'Undergraduate — Third Year',
    highlights: [
      'Core coursework in Electronic Circuits, IoT Systems, and Computer Networking.',
      'Combining hardware engineering fundamentals with Cloud Computing and DevOps practices.',
    ],
  },
];
