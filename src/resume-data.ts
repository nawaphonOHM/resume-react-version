export type ResumeSectionId = "about" | "experience" | "education";

export interface ResumeSummary {
  title: string;
  detail: string;
  order_number: number;
}

export interface ResumeSkill {
  name: string;
  iconSrc: string;
}

export interface ResumeSkillRecord {
  name: string;
  url: string;
}

export interface ImageAsset {
  src: string;
  width: number;
  height: number;
  surface: "light" | "dark";
}

export interface ClientCompany {
  name: string;
  logo: ImageAsset;
}

export interface ResumeProject {
  name: string;
  url: string;
}

export interface ResumeLink {
  label: string;
  url: string;
  logo?: ImageAsset;
}

export interface ResumeExperience {
  role: string;
  company: string;
  companyLogo: ImageAsset;
  client?: ClientCompany;
  location: string;
  period: string;
  employmentTypes: string[];
  highlights: string[];
  technologies: string[];
}

export type Experience = ResumeExperience;

export interface ResumeEducation {
  degree: string;
  institution: string;
  institutionLogo: ImageAsset;
  period: string;
  gpax: string;
  seniorProject: ResumeProject;
}

export interface ResumeDetails {
  location: string;
  phoneLabel: string;
  email: string;
  nationality: string;
  birthDate: string;
}

export const PUBLIC_PHONE_LABEL = "Available on request";

export interface ResumeProfile {
  name: string;
  title: string;
  summary: ResumeSummary[];
  details: ResumeDetails;
  links: ResumeLink[];
  skills: ResumeSkill[];
  experience: ResumeExperience[];
  experienceSummary: string;
  education: ResumeEducation;
}

export const resumeSections: Array<{ id: ResumeSectionId; label: string }> = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
];
