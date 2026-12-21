import Button from "@jetbrains/ring-ui-built/components/button/button";
import { ControlsHeight } from "@jetbrains/ring-ui-built/components/global/controls-height";
import { resumeSections, type ResumeSectionId } from "../../../resume-data";

export interface DesktopSectionLinksProps {
  activeSection: ResumeSectionId;
}

function ariaCurrent(isActive: boolean): "location" | undefined {
  return isActive ? "location" : undefined;
}

export function DesktopSectionLinks({
  activeSection,
}: DesktopSectionLinksProps) {
  return (
    <nav
      className="desktop-section-links flex items-center gap-1"
      aria-label="Portfolio sections"
    >
      {resumeSections.map((section) => {
        const isActive = activeSection === section.id;

        return (
          <span
            key={section.id}
            className={
              isActive
                ? "navigation-link navigation-link-active"
                : "navigation-link"
            }
          >
            <Button
              ghost
              height={ControlsHeight.L}
              href={`#${section.id}`}
              active={isActive}
              aria-current={ariaCurrent(isActive)}
            >
              {section.label}
            </Button>
          </span>
        );
      })}
    </nav>
  );
}
