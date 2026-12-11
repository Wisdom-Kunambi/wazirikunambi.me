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

export const whatsappUrl = `https://wa.me/${phone.e164.slice(1)}`;

export const kiootech = {
    url: 'https://kiootech.africa/',
    tagline: 'Reflecting Challenges. Engineering Solutions.',
    description:
        'Waziri Kunambi is the Founder & CTO of KiooTech, a technology company that engineers websites, systems, brands, campaigns, and AI integrations that turn real challenges into results.',
    services: ['Website Development', 'Systems Development', 'Branding', 'Marketing', 'AI Integration'],
    belief: 'Every business challenge carries the seed of a digital solution.',
    ideas: [
        {
            label: 'The meaning',
            title: 'Our name',
            text: '"Kioo" is Swahili for "mirror." It captures our philosophy: we hold a mirror to the real-world problems businesses and communities face, examine them with clarity, and reflect back purpose-built technology that drives measurable change.',
        },
        {
            label: 'Since 1 March 2026',
            title: 'Our foundation',
            text: 'KiooTech is committed to delivering high-quality, innovative digital services to organisations across the region, bringing website development, systems development, branding, and marketing together under one roof.',
        },
        {
            label: 'Our philosophy',
            title: 'Our belief',
            text: 'We believe technology is not merely a tool but a transformative force. Every engagement starts from that conviction, shaping how we advise, design, and build for our clients.',
        },
        {
            label: 'Every stage',
            title: 'Our partnership',
            text: 'We partner with our clients at every stage of their digital journey, from initial concept and design through to deployment, growth, and continuous improvement.',
        },
    ],
};

export const problemSolver = {
    headline: ['Reflecting challenges.', 'Engineering solutions.'],
    intro: 'Waziri Kunambi is a problem solver. The work starts by listening to the challenges people face in business, society, the environment, and beyond, then answering them with modern, professional technology.',
    summary:
        'I am a problem solver first. I listen to the challenges people face in business, society, and the environment, then engineer modern technology that solves them.',
    steps: [
        {
            title: 'Listen',
            text: 'Hear the problem from the people who live with it: what slows them down, what it costs them, and what a better day would look like.',
        },
        {
            title: 'Reflect',
            text: 'Hold a mirror to the challenge. Find the real cause, agree on what success means, and choose the simplest technology that gets there.',
        },
        {
            title: 'Engineer',
            text: 'Design, build, and launch a solution people enjoy using, then keep improving it as their needs grow.',
        },
    ],
    // Capabilities, not client results. Only name a project here if it is in data/projects.ts.
    areas: [
        {
            title: 'Business',
            challenge: 'Slow manual work, scattered records, and customers who cannot find you online.',
            solution: 'Websites, business systems, and AI integrations that save time, organise information, and bring customers closer.',
        },
        {
            title: 'Society',
            challenge: 'Students and communities held back by limited access to knowledge and services.',
            solution: 'Accessible digital platforms, like SmartDarasa, which uses 2D/3D, AI, AR and VR to bring science concepts to life for students.',
        },
        {
            title: 'Environment',
            challenge: 'Environmental problems that are hard to see, measure, and act on in time.',
            solution: 'Data collection tools, clear dashboards, and AI that can turn raw information into timely decisions.',
        },
        {
            title: 'And beyond',
            challenge: 'A challenge that does not fit any category, or that nobody has solved yet.',
            solution: 'A fresh look, a working prototype, and a solution shaped around the people who will use it.',
        },
    ],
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
        text: 'Full-stack web applications with Laravel, PHP, Java Spring Boot, Node.js, and MySQL, plus mobile apps with Flutter: scalable architecture, secure authentication, and REST API integration.',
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
            { name: 'Java', icon: 'FaJava' },
            { name: 'Spring Boot', icon: 'SiSpringboot' },
            { name: 'Node.js', icon: 'FaNodeJs' },
            { name: 'Python', icon: 'FaPython' },
        ],
    },
    {
        title: 'Mobile',
        items: [{ name: 'Flutter', icon: 'SiFlutter' }],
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
