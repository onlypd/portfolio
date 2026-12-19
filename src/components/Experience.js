import React from "react";
import SectionWrapper from "./SectionWrapper";
import Heading from "../Heading";

const experiences = [
  {
    role: "Software Developer",
    company: "SuvyaWeb",
    period: "Jun 2024 – Apr 2026",
    type: "Full-time",
    description:
      "Developing and maintaining enterprise web applications using ASP.NET MVC and .NET Core. Collaborating with cross-functional teams to deliver features that serve thousands of users.",
    responsibilities: [
      "Built and maintained web applications using ASP.NET MVC, .NET Core, and C#",
      "Designed and optimized SQL Server databases with stored procedures and complex queries",
      "Developed RESTful APIs consumed by frontend applications",
      "Built an SDK for point-of-sale terminals",
      "Developed the point-of-sale module for RoboRewards",
      "Built the AI Data Talk admin panel for transcription and emotion analysis.",
    ],
    technologies: [
      "C#",
      "ASP.NET MVC",
      ".NET Core",
      "SQL Server",
      "Entity Framework",
      "JavaScript",
      "Git",
      "React JS",
    ],
  },
  {
    role: "Intern – Software Developer",
    company: "SuvyaWeb",
    period: "Jun 2024 - Feb 2025",
    type: "Internship",
    description:
      "Gained hands-on experience in full-stack web development, working on internal tools and learning enterprise software development practices.",
    responsibilities: [
      "Learned C#, MVC, .Net, .Net Core, OOPS, SQL Server",
      "Built an e-commerce website",
      "Created responsive UI components using HTML, CSS, and Bootstrap",
    ],
    technologies: [
      "C#",
      "OOPS",
      "ASP.NET",
      "SQL Server",
      "HTML/CSS",
      "Bootstrap",
    ],
  },
];

const Experience = () => {
  return (
    <SectionWrapper id="experience">
      <Heading>Work Experience</Heading>

      <div className="experience-timeline">
        {experiences.map((exp, index) => (
          <div key={index} className="experience-card">
            <div className="timeline-connector">
              <div className="timeline-dot" />
              {index < experiences.length - 1 && (
                <div className="timeline-line" />
              )}
            </div>

            <div className="experience-content">
              <div className="experience-header">
                <div className="experience-header-left">
                  <h3 className="experience-role">{exp.role}</h3>
                  <p className="experience-company">{exp.company}</p>
                </div>
                <div className="experience-header-right">
                  <span className="experience-period">{exp.period}</span>
                  <span className="experience-type">{exp.type}</span>
                </div>
              </div>

              <p className="experience-description">{exp.description}</p>

              <ul className="experience-responsibilities">
                {exp.responsibilities.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>

              <div className="experience-tech">
                {exp.technologies.map((tech, i) => (
                  <span key={i} className="tech-tag" style={{ "--order": i }}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionWrapper>
  );
};

export default Experience;
