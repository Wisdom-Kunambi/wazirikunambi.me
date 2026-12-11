export interface NavLink {
    label: string;
    href: string;
}

export const navLinks: NavLink[] = [
    { label: 'About', href: '/about' },
    { label: 'Projects', href: '/projects' },
    { label: 'Resume', href: '/resume' },
    { label: 'Contact', href: '/contact' },
];

export const socialLinks = {
    github: 'https://github.com/Wisdom-Kunambi',
    linkedin: 'https://www.linkedin.com/in/waziri-kunambi',
    twitter: 'https://twitter.com/KunambiWaziri',
    instagram: 'https://www.instagram.com/coding_wisdom/',
    email: 'kunambiwaziri1@gmail.com',
};

export const phone = { e164: '+255714085736', display: '+255 714 085 736' };

export const location = 'Dar es Salaam, Tanzania';

export const profileLinks = [
    { label: 'LinkedIn', href: socialLinks.linkedin },
    { label: 'GitHub', href: socialLinks.github },
    { label: 'Instagram', href: socialLinks.instagram },
    { label: 'X / Twitter', href: socialLinks.twitter },
];

export const kiootech = {
    url: 'https://kiootech.wazirikunambi.me/',
    description:
        'Waziri Kunambi is the Founder & CTO of KiooTech, a technology company built on the principle that every business challenge carries a digital solution. KiooTech delivers website development, systems development, and AI-powered products.',
};

export const biography: string[] = [
    'Waziri Kunambi is a Software Engineer and AI Engineer based in Dar es Salaam, Tanzania, and the Founder & CTO of KiooTech.',
    'With more than four years of experience, Waziri builds full-stack web applications, polished front-end interfaces, and AI-powered products using JavaScript, React, Next.js, PHP, and Laravel. The work covers the whole path from idea to launch: shaping requirements, designing interfaces, integrating APIs, and tuning performance.',
    'Alongside KiooTech, Waziri is Head of Product Development at LogAI, leading AI-powered EdTech products, and a Frontend Engineer at SmartNology. Earlier work includes the SmartDarasa learning platform, which uses 2D/3D, AI, AR and VR visualizations to bring science concepts to life for students.',
    'Outside of code, Waziri follows football, reads, plays video games, watches films, and shoots photography.',
];

export const expertise = [
    {
        title: 'Software engineering',
        text: 'Full-stack web applications with Laravel, PHP, Node.js, and MySQL: scalable architecture, secure authentication, and REST API integration.',
    },
    {
        title: 'Front-end development',
        text: 'Responsive, accessible interfaces in React, Next.js, TypeScript, and Tailwind CSS, with reusable components and a focus on Core Web Vitals.',
    },
    {
        title: 'AI & technology',
        text: 'AI-powered features and products, from intelligent API integrations to EdTech tools that help students see how science works.',
    },
];

export const aboutParagraphs: string[] = [
    "I'm Waziri Kunambi, a Software Engineer and AI Engineer based in Dar es Salaam, Tanzania, with 4+ years of experience building full-stack web applications, pixel-perfect frontends, and AI-powered products specializing in JavaScript, React, Next.js, PHP, and Laravel.",
    'From intelligent API integrations to performant user interfaces, I turn complex requirements into clean, fast products collaborating with designers, developers, and stakeholders from kickoff to launch.',
    'Outside of code, I follow football, read, play video games, watch films, and shoot photography all of which keep me curious and balanced.',
];

export interface TechGroup {
    title: string;
    items: { name: string; icon: string }[];
}

export const techGroups: TechGroup[] = [
    {
        title: 'Frontend',
        items: [
            { name: 'JavaScript', icon: 'FaJsSquare' },
            { name: 'React', icon: 'FaReact' },
            { name: 'Next.js', icon: 'SiNextdotjs' },
            { name: 'HTML5', icon: 'FaHtml5' },
            { name: 'CSS3', icon: 'FaCss3Alt' },
            { name: 'Tailwind CSS', icon: 'SiTailwindcss' },
            { name: 'Bootstrap', icon: 'FaBootstrap' },
        ],
    },
    {
        title: 'Backend',
        items: [
            { name: 'Laravel', icon: 'SiLaravel' },
            { name: 'PHP', icon: 'SiPhp' },
            { name: 'Node.js', icon: 'FaNodeJs' },
            { name: 'Python', icon: 'FaPython' },
        ],
    },
    {
        title: 'Database',
        items: [
            { name: 'MySQL', icon: 'SiMysql' },
            { name: 'Firebase', icon: 'SiFirebase' },
        ],
    },
    {
        title: 'Tools',
        items: [
            { name: 'Git', icon: 'FaGitAlt' },
            { name: 'Docker', icon: 'FaDocker' },
            { name: 'Linux', icon: 'FaLinux' },
            { name: 'Figma', icon: 'FaFigma' },
            { name: 'NPM', icon: 'FaNpm' },
            { name: 'VS Code', icon: 'FaCode' },
            { name: 'Postman', icon: 'SiPostman' },
            { name: 'GitHub', icon: 'FaGithub' },
            { name: 'Bitbucket', icon: 'SiBitbucket' },
        ],
    },
];
