/**
 * Portfolio Data for Divy Anjali — Data Analytics Engineer
 * 
 * NOTE FOR BEGINNERS:
 * All the text, work experience, projects, skills, certifications, and education
 * can be edited right here in this single file without touching component code!
 */

export interface ExperienceRole {
  id: string;
  role: string;
  company: string;
  location?: string;
  period: string;
  summary: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  gpa: string;
  details?: string;
}

export interface CertificationItem {
  id: string;
  issuer: string;
  title: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  period: string;
  category: string;
  description: string;
  tags: string[];
  metrics?: string;
  image: string;
  highlights?: string[];
}

export interface SkillGroup {
  category: string;
  skills: string[];
}

export interface PortfolioData {
  personal: {
    name: string;
    roleLabel: string;
    location: string;
    headline: {
      line1: string;
      line2Prefix: string;
      line2Suffix: string;
      line3: string;
    };
    subtext: string;
    email: string;
    linkedin: string;
    github: string;
    avatarImage: string;
    status: string;
  };
  about: {
    heading: string;
    text: string;
    stats: {
      value: string;
      label: string;
    }[];
  };
  experience: ExperienceRole[];
  skills: SkillGroup[];
  certifications: CertificationItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  contact: {
    heading: string;
    subline: string;
  };
}

export const portfolioData: PortfolioData = {
  personal: {
    name: "DIVY ANJALI",
    roleLabel: "Data Analytics Engineer",
    location: "Chennai, India",
    headline: {
      line1: "TURNING",
      line2Prefix: "COMPLEX",
      line2Suffix: "DATA",
      line3: "INTO DECISIONS.",
    },
    subtext:
      "Data Analytics Engineer with 3+ years of experience turning large, complex datasets into insights, automating data workflows with AI, and guiding global teams to data-backed decisions.",
    email: "divyanjali17@gmail.com",
    linkedin: "https://www.linkedin.com/in/divy-anjali/",
    github: "https://github.com/divy-anjali",
    avatarImage: "/assets/aistudio/image_293ad06b.png",
    status: "Open to High-Impact Opportunities",
  },

  about: {
    heading: "About",
    text: "Data Analytics Engineer with 3+ years of experience identifying trends, generating summary statistics, and drawing insights from large, complex datasets collected from disparate sources. Experienced managing analytical projects end-to-end, with hands-on experience designing AI/LLM-driven automation to improve accuracy and efficiency of data workflows. Independent, critical thinker with strong written and verbal communication skills, comfortable translating complex technical findings for global, cross-functional teams.",
    stats: [
      {
        value: "3+ Years",
        label: "Experience in data analytics & AI workflows",
      },
      {
        value: "15+",
        label: "Power BI dashboards across 3000+ turbines",
      },
      {
        value: "600,000+",
        label: "Backlog work orders analysed",
      },
      {
        value: "40+",
        label: "Engineering and analytics professionals coached",
      },
    ],
  },

  experience: [
    {
      id: "vestas-rd",
      role: "Data Analytics Engineer",
      company: "Vestas Technology R&D",
      location: "Chennai, India",
      period: "Nov 2026 – Present",
      summary: "",
      bullets: [
        "Develop and maintain 15+ KPI dashboards across onshore and offshore parks, covering critical open work orders, lost production, turbine downtime, compliance and contractual risk, monitoring 480+ turbines, driving the target of 2% lost production.",
      ],
    },
    {
      id: "vestas-wind",
      role: "Data Analyst",
      company: "Vestas Wind Technology Pvt Ltd",
      period: "Sep 2024 – Nov 2026",
      summary:
        "Spearheaded global stakeholder alignment across Vestas Service Operations to establish core operational metrics, engineer automated reporting products, and drive continuous process and capacity optimization.",
      bullets: [
        "Built and maintained the global operating model dashboard, tracking 16+ core KPIs, aligned with global Operations, Finance and IT stakeholders, which sped up decision-making by 30%.",
        "Spearheaded global stakeholder alignment to define capacity planning and built automated cost reporting products that reduced manual reporting effort.",
        "Delivered an end-to-end Power BI quality monitoring report for SAP Task Lists across global turbine plants. Standardized visibility into technical planning parameters (materials, tools, hours, and work instructions) to eliminate work order gaps and improve field service execution.",
        "Co-developed the cross-functional analytics team delivering the Business Value Score (BVS) algorithm for Vestas' global IWOS initiative. Leveraged advanced analytical modeling to quantify work order urgency across 600K+ records, enabling automated, data-driven planning and faster execution in Salesforce Service Operations.",
        "Designed and refined AI-driven automation (Snowflake Cortex Code) for data classification and reporting workflows, cutting turnaround time by 40%.",
      ],
    },
    {
      id: "sedin-tech",
      role: "Data Analyst",
      company: "Sedin Technology Pvt Ltd",
      location: "Chennai, India",
      period: "Jan 2023 – Sep 2024",
      summary:
        "Developed scalable data pipelines, automated reporting workflows, and analytics enablement solutions processing large enterprise datasets.",
      bullets: [
        "Applied statistical modeling and automated anomaly-detection/deduplication logic across 800,000+ records, improving data accuracy by 95% to support reliable investigation and reporting.",
        "Built and applied a machine learning-based document extraction model to classify and digitize unstructured data, achieving 80% extraction accuracy.",
        "Managed end-to-end project delivery for production analytics workflows using Apache Airflow, defining scope and reducing recurring manual effort by 50%.",
        "Coached and trained 40+ engineering and analytics professionals through technical workshops on SQL, Python, and data/reporting best practices, promoting quality standards across teams.",
      ],
    },
  ],

  skills: [
    {
      category: "BI & Visualization",
      skills: ["Power BI", "DAX", "Power Query", "SAP Analytics Cloud"],
    },
    {
      category: "Programming & Analytics",
      skills: ["SQL", "Excel", "Python", "Pandas", "Statistical Analysis", "Machine Learning", "TensorFlow"],
    },
    {
      category: "Data Engineering",
      skills: ["Snowflake", "dbt", "Databricks", "Tabular Editor", "Apache Airflow", "Data Modeling"],
    },
    {
      category: "Enterprise Tools and Platforms",
      skills: ["Dataiku", "Azure DevOps", "SharePoint", "Git", "CI/CD", "Salesforce", "Power Automate"],
    },
    {
      category: "AI-assisted tools",
      skills: ["MS Copilot", "Github Copilot", "Snowflake Cortex Code (COCO)"],
    },
    {
      category: "Analytics and Business Partnership",
      skills: [
        "Requirements Gathering",
        "Stakeholder Management",
        "Backlog Ownership",
        "Agile/Scrum",
      ],
    },
  ],

  certifications: [
    {
      id: "dataiku-core",
      issuer: "Dataiku",
      title: "Core Designer Certification",
    },
    {
      id: "ms-pl300",
      issuer: "Microsoft Certified (PL -300)",
      title: "Power BI Data Analyst Associate",
    },
    {
      id: "ms-linkedin-ba",
      issuer: "Microsoft & LinkedIn",
      title: "Career Essentials in Business Analysis",
    },
    {
      id: "datacamp-ada",
      issuer: "Data Camp",
      title: "Associate Data Analyst",
    },
    {
      id: "ms-az900",
      issuer: "Microsoft Certified (AZ - 900)",
      title: "Azure Fundamentals",
    },
    {
      id: "gl-ds",
      issuer: "Great Learning",
      title: "Data science foundation",
    },
  ],

  education: [
    {
      id: "vit-msc",
      degree: "MSc (Data Science)",
      institution: "Vellore Institute of Technology (VIT)",
      period: "Aug 2021 – Aug 2023",
      gpa: "9.23/10 GPA",
      details: "Vellore, India",
    },
    {
      id: "st-joseph-bsc",
      degree: "BSc (Statistics, Mathematics, Computer Science)",
      institution: "St. Joseph's College For Women",
      period: "Jul 2017 – Sep 2020",
      gpa: "8.98/10 GPA",
      details: "Visakhapatnam, India",
    },
  ],

  projects: [
    {
      id: "medical-chatbot",
      title: "Multilingual Medical Chatbot Assistant",
      period: "Jul 2022 – Sep 2022",
      category: "Medical Triage",
      description:
        "Integrated structured medical knowledge bases covering 5+ common symptoms and conditions, reducing language barriers for non-English speaking users seeking primary medical triage.",
      tags: ["Medical Knowledge Bases", "Multilingual", "Primary Medical Triage"],
      metrics: "5+ common symptoms and conditions covered",
      image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
    },
    {
      id: "life-expectancy-eda",
      title: "Exploratory Data Analysis on Human Life Expectancy",
      period: "Apr 2022 – Jul 2022",
      category: "Exploratory Data Analysis",
      description:
        "Conducted multivariate regression and correlation analysis to identify key socioeconomic determinants of longevity, identifying top 10 driving factors (e.g., GDP per capita, healthcare expenditure, immunization rates) contributing to a 70% variance in global life expectancy.",
      tags: ["Multivariate Regression", "Correlation Analysis", "Socioeconomic Factors"],
      metrics: "Top 10 driving factors contributing to a 70% variance in global life expectancy",
      image: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80",
    },
  ],

  contact: {
    heading: "Let's talk.",
    subline: "Have an analytical initiative, executive dashboard challenge, or data opportunity? Let's connect.",
  },
};
