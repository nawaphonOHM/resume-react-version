import Button from "@jetbrains/ring-ui-built/components/button/button";
import Tooltip from "@jetbrains/ring-ui-built/components/tooltip/tooltip";
import { useMediaQuery } from "../../hooks/use-media-query";
import type { Theme } from "../../hooks/use-theme";
import type { ResumeLink, ResumeSectionId } from "../../resume-data";
import { OnlineLinkIcon } from "../common/OnlineLinkIcon";
import { darkModeIcon, lightModeIcon } from "../common/material-icons";
import { DesktopDownloadButton } from "./navigation/DesktopDownloadButton";
import { DesktopSectionLinks } from "./navigation/DesktopSectionLinks";
import { MobileNavigationMenu } from "./navigation/MobileNavigationMenu";

export const RESUME_NAVIGATION_DESKTOP_QUERY = "(min-width: 48rem)";

export interface HeaderProps {
  activeSection: ResumeSectionId;
  links: readonly ResumeLink[];
  theme: Theme;
  onToggleTheme: () => void;
  downloadAvailable: boolean | null;
  downloadPending: boolean;
  downloadControlLabel: string;
  downloadControlText: string;
  onDownloadRequest: () => void;
}

function ThemeControl({
  theme,
  onToggleTheme,
}: Pick<HeaderProps, "theme" | "onToggleTheme">) {
  const label =
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <Tooltip title={label}>
      <Button
        ghost
        inline={false}
        icon={theme === "dark" ? lightModeIcon : darkModeIcon}
        aria-label={label}
        onClick={onToggleTheme}
      />
    </Tooltip>
  );
}

function OnlineLinks({ links }: Pick<HeaderProps, "links">) {
  if (links.length === 0) return null;
  return (
    <nav className="online-links" aria-label="Online links">
      <ul className="online-links-list">
        {links.map((link) => (
          <li key={`${link.label}-${link.url}`}>
            <OnlineLinkIcon link={link} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function PrintOnlineLinks({ links }: Pick<HeaderProps, "links">) {
  if (links.length === 0) return null;
  return (
    <section
      className="print-online-links"
      aria-labelledby="print-online-heading"
    >
      <h2 id="print-online-heading">Online</h2>
      <ul>
        {links.map((link) => (
          <li key={`${link.label}-${link.url}`}>
            <strong>{link.label}:</strong> {link.url}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Header({
  activeSection,
  links,
  theme,
  onToggleTheme,
  ...download
}: HeaderProps) {
  const isDesktop = useMediaQuery(RESUME_NAVIGATION_DESKTOP_QUERY);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className="navigation-shell">
        <div className="navigation-toolbar">
          <a
            className="brand-mark"
            href="#about"
            aria-label="Go to About section"
          >
            <span aria-hidden="true">NI</span>
          </a>

          {isDesktop && <DesktopSectionLinks activeSection={activeSection} />}

          <span className="flex-1" />

          <OnlineLinks links={links} />

          <div
            className="navigation-controls flex items-center gap-1"
            role="group"
            aria-label="Résumé controls"
          >
            <ThemeControl theme={theme} onToggleTheme={onToggleTheme} />
            {isDesktop ? (
              <DesktopDownloadButton {...download} />
            ) : (
              <MobileNavigationMenu
                activeSection={activeSection}
                {...download}
              />
            )}
          </div>
        </div>
      </header>

      <PrintOnlineLinks links={links} />
    </>
  );
}
