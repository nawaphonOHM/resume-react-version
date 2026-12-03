import { type ReactNode } from "react";
import Icon from "@jetbrains/ring-ui-built/components/icon/icon";
import Island from "@jetbrains/ring-ui-built/components/island/island";
import { type ResumeDetails } from "../../resume-data";
import { badgeIcon } from "../common/material-icons";

export interface ProfileSectionProps {
  details: ResumeDetails;
}

interface ProfileCardProps {
  glyph: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

function ProfileCard({ glyph, title, subtitle, children }: ProfileCardProps) {
  return (
    <div className="profile-card">
      <Island>
        <div className="profile-card-header">
          <span className="profile-card-avatar" aria-hidden="true">
            <Icon glyph={glyph} />
          </span>
          <div className="profile-card-heading">
            <div className="profile-card-title">{title}</div>
            <div className="profile-card-subtitle">{subtitle}</div>
          </div>
        </div>
        <hr className="card-divider" />
        <div className="profile-card-content">{children}</div>
      </Island>
    </div>
  );
}

function ProfileDetails({ details }: ProfileSectionProps) {
  return (
    <dl className="profile-details">
      <div>
        <dt>Location</dt>
        <dd>{details.location}</dd>
      </div>
      <div>
        <dt>Phone</dt>
        <dd>{details.phoneLabel}</dd>
      </div>
      <div>
        <dt>Email</dt>
        <dd>
          <a href={`mailto:${details.email}`}>{details.email}</a>
        </dd>
      </div>
      <div>
        <dt>Nationality</dt>
        <dd>{details.nationality}</dd>
      </div>
      <div>
        <dt>Date of birth</dt>
        <dd>{details.birthDate}</dd>
      </div>
    </dl>
  );
}

export function ProfileSection({ details }: ProfileSectionProps) {
  return (
    <section
      id="profile"
      className="profile-section scroll-mt-24 py-16 sm:py-20"
      data-resume-section=""
      aria-labelledby="profile-title"
    >
      <div className="section-heading">
        <div>
          <p className="section-kicker">Public details</p>
          <h2 id="profile-title" className="section-title">
            Profile details
          </h2>
        </div>
        <p className="section-lead">
          Public contact and personal details from the résumé, with the phone
          number kept private.
        </p>
      </div>

      <div className="mt-10 max-w-3xl">
        <ProfileCard
          glyph={badgeIcon}
          title="Profile details"
          subtitle="Public résumé information"
        >
          <ProfileDetails details={details} />
        </ProfileCard>
      </div>
    </section>
  );
}
