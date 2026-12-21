import { PUBLIC_PHONE_LABEL, type ResumeProfile } from "../resume-data";

export const resumeProfile: ResumeProfile = {
  name: "Nawaphon Isarathanachaikul",
  title: "Backend Software Engineer",
  summary: [
    {
      title: "Cross-industry engineering",
      detail:
        "Backend-focused software engineer with experience across banking, fintech, food-tech, and tax platforms, backed by a full-stack development foundation.",
      order_number: 1,
    },
    {
      title: "Reliable backend systems",
      detail:
        "Design and deliver APIs, CRUD services, database integrations, event-driven processing, and caching with Spring Boot, Go, Node.js, Kafka, Redis, Caffeine, and relational databases.",
      order_number: 2,
    },
    {
      title: "Full-stack delivery",
      detail:
        "Build responsive Angular and React interfaces and data-driven features, including regulatory reporting, Excel exports, and secure cross-system integrations.",
      order_number: 3,
    },
    {
      title: "End-to-end ownership",
      detail:
        "Support end-to-end delivery through AI-assisted development, automated pipelines and smoke tests, Elasticsearch and Kubernetes diagnostics, SIT/UAT deployments, documentation, and DevOps coordination.",
      order_number: 4,
    },
  ],
  details: {
    location: "Bangkok, Thailand",
    phoneLabel: PUBLIC_PHONE_LABEL,
    email: "nawaphon2539@gmail.com",
    nationality: "Thai",
    birthDate: "9 September 1996",
  },
  links: [
    {
      label: "GitHub",
      url: "https://github.com/nawaphonOHM",
      logo: {
        src: "https://ohm-mho.space/assets/github.svg",
        width: 98,
        height: 96,
        surface: "light",
      },
    },
    {
      label: "Personal website",
      url: "https://leader-board.ohm-mho.space/",
    },
  ],
  skills: [
    {
      name: "Spring Boot",
      iconSrc: "https://ohm-mho.space/assets/spring-boot.svg",
    },
    { name: "RDBMS", iconSrc: "https://ohm-mho.space/assets/rdbms.svg" },
    { name: "Kafka", iconSrc: "https://ohm-mho.space/assets/kafka.svg" },
    { name: "Redis", iconSrc: "https://ohm-mho.space/assets/redis.svg" },
    { name: "Angular", iconSrc: "https://ohm-mho.space/assets/angular.svg" },
    { name: "React", iconSrc: "https://ohm-mho.space/assets/react.svg" },
  ],
  experienceSummary:
    "Backend-focused software engineer delivering APIs, data integrations, and reliable systems across multiple industries.",
  experience: [
    {
      role: "Back End Developer",
      company: "Accord Innovations",
      companyLogo: {
        src: "https://ohm-mho.space/assets/accord-innovations.png",
        width: 250,
        height: 100,
        surface: "dark",
      },
      client: {
        name: "InnovestX",
        logo: {
          src: "https://ohm-mho.space/assets/innovestx.png",
          width: 142,
          height: 27,
          surface: "light",
        },
      },
      location: "Bangkok",
      period: "Apr 2026 — Present",
      employmentTypes: ["Contract"],
      highlights: [
        "Work in a hybrid outsourcing role at InnovestX.",
        "Complete wording-change tasks in each sprint.",
        "Use Claude Code as an agent to complete routine coding tasks that follow technical designs from the lead.",
        "Use Claude Code as an agent for tasks without a lead-provided technical design, including clarifying requirements with the project manager and designing REST APIs and RDBMS tables with recommendations from the lead.",
        "Fix bugs raised by QA using approaches including Elasticsearch and Kubernetes pod logs.",
        "Deploy completed tasks to SIT and UAT environments.",
        "Coordinate with DevOps on infrastructure needs, including API routing, API keys for new microservices, request-path permissions, HTTP-method allowlisting in the internal firewall, and public API gateway changes.",
        "Write Bash smoke-test scripts with AI assistance.",
        "Document technical API details for callers and QA engineers in Confluence.",
        "Deliver CRUD features, process Kafka topic data to meet business requirements, use Caffeine and Redis caches, and send data to the notification system managed by InnovestX.",
      ],
      technologies: [
        "Codex",
        "Claude Code",
        "REST APIs",
        "MySQL",
        "PostgreSQL",
        "Elasticsearch",
        "Kubernetes",
        "Kafka",
        "Caffeine",
        "Redis",
        "Bash",
        "Confluence",
      ],
    },
    {
      role: "Software Engineer",
      company: "Saitech Solution",
      companyLogo: {
        src: "https://ohm-mho.space/assets/saitech-solution.png",
        width: 200,
        height: 200,
        surface: "light",
      },
      client: {
        name: "Ayudhya Capital Services (AYCAP)",
        logo: {
          src: "https://ohm-mho.space/assets/krungsri.png",
          width: 200,
          height: 200,
          surface: "dark",
        },
      },
      location: "Bangkok",
      period: "May 2024 — Jun 2025",
      employmentTypes: ["Contract"],
      highlights: [
        "Worked as an outsourced onsite engineer at Aycap, a subsidiary of Bank of Ayudhya.",
        "Built a Regulatory Data Transformation (RDT) feature that shows the bank's client credit card usage by categories defined by the Bank of Thailand (BOT).",
        "Built an RDT feature that allows users to download data in Excel format.",
        "Built integrations with other systems, including email and an encrypted system that notifies the Bank of Thailand of updates.",
      ],
      technologies: ["React", "Go", "Gin", "Oracle"],
    },
    {
      role: "Software Engineer",
      company: "Nityo Infotech",
      companyLogo: {
        src: "https://ohm-mho.space/assets/nityo-infotech.svg",
        width: 4096,
        height: 1973,
        surface: "light",
      },
      client: {
        name: "TISCO Bank",
        logo: {
          src: "https://ohm-mho.space/assets/tisco.svg",
          width: 297,
          height: 119,
          surface: "light",
        },
      },
      location: "Bangkok",
      period: "Jan 2023 — Dec 2023",
      employmentTypes: ["Contract"],
      highlights: [
        "Worked as an outsourced onsite engineer at TISCO Bank.",
        "Maintained the source code and updated it in response to requirement changes.",
      ],
      technologies: [
        "Node.js",
        "MongoDB via internal API",
        "Scala",
        "Apache Spark",
        "AWS",
      ],
    },
    {
      role: "Software Engineer Backend",
      company: "LINE MAN Wongnai",
      companyLogo: {
        src: "https://ohm-mho.space/assets/line-man-wongnai.webp",
        width: 555,
        height: 83,
        surface: "light",
      },
      location: "Bangkok",
      period: "May 2022 — Jul 2022",
      employmentTypes: ["Permanent"],
      highlights: [
        "Maintained the restaurant system to reflect changing requirements and technical concerns.",
      ],
      technologies: [
        "Spring Boot 2.7.x",
        "Go",
        "Gin",
        "gRPC",
        "GraphQL",
        "PostgreSQL",
        "AWS",
      ],
    },
    {
      role: "Full-Stack Software Developer",
      company: "WiseSoft",
      companyLogo: {
        src: "https://ohm-mho.space/assets/wisesoft.png",
        width: 203,
        height: 203,
        surface: "light",
      },
      location: "Bangkok",
      period: "Jan 2020 — Apr 2022",
      employmentTypes: ["Internship", "Permanent"],
      highlights: [
        "Helped the team create a tax system that presents companies' paid-tax history according to Thailand's tax laws.",
      ],
      technologies: [
        "Angular 7.x",
        "Spring Boot 2.7.x",
        "Spring Batch",
        "IBM Db2",
      ],
    },
  ],
  education: {
    degree: "Bachelor of Engineering (Computer Engineering)",
    institution: "Prince of Songkla University",
    institutionLogo: {
      src: "https://ohm-mho.space/assets/prince-of-songkla-university.webp",
      width: 600,
      height: 160,
      surface: "light",
    },
    period: "2015–2019",
    gpax: "2.55",
    seniorProject: {
      name: "CoEChatBot",
      url: "https://github.com/nawaphonOHM/CoEChatBot",
    },
  },
};
