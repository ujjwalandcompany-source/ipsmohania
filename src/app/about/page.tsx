// IPS Mohania - Public About Page

import type { Metadata } from "next";
import { BookOpen, Target, Eye, Award, Users, Building } from "lucide-react";
import { getWebsiteData } from "@/services/websitedata.service";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "About Us — IPS Mohania",
  description:
    "Learn about Indian Public School Mohania — our history, mission, vision, and commitment to quality education in Kaimur, Bihar.",
};

// ─── Value Card ───────────────────────────────────────────────────────────────

function ValueCard({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="value-card">
      <div className="value-card-icon">
        <Icon size={24} />
      </div>
      <h3 className="value-card-title">{title}</h3>
      <div className="value-card-content">{children}</div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function AboutPage() {
  const data = await getWebsiteData();

  const mission = data.about_mission;
  const vision = data.about_vision;
  const history = data.about_history;
  const principalMessage = data.principal_message;
  const principalName = data.principal_name;
  const principalImage = data.principal_image_url;
  const affiliation = data.school_affiliation || "Bihar Board Affiliated";
  const foundedYear = data.school_founded_year;
  const studentsCount = data.students_count;
  const teachersCount = data.teachers_count;

  return (
    <>
      {/* Page Hero */}
      <PageHeader
        icon={<BookOpen size={16} />}
        badge="About"
        title="About IPS Mohania"
        description="A school built on the belief that every child deserves an education that prepares them not just for examinations, but for life."
        breadcrumb="About"
      />

      {/* Quick facts */}
      <section className="section section--alt section-sm">
        <div className="container">
          <div className="about-facts-row">
            <div className="about-fact">
              <Award size={20} />
              <span className="about-fact-label">{affiliation}</span>
            </div>
            {foundedYear && (
              <div className="about-fact">
                <Building size={20} />
                <span className="about-fact-label">Established {foundedYear}</span>
              </div>
            )}
            {studentsCount && parseInt(studentsCount) > 0 && (
              <div className="about-fact">
                <Users size={20} />
                <span className="about-fact-label">{studentsCount}+ Students</span>
              </div>
            )}
            {teachersCount && parseInt(teachersCount) > 0 && (
              <div className="about-fact">
                <BookOpen size={20} />
                <span className="about-fact-label">{teachersCount}+ Faculty</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      {(mission || vision) && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">Our Purpose</h2>
              <p className="section-desc">
                The guiding principles behind every decision at IPS Mohania.
              </p>
            </div>
            <div className="about-mv-grid">
              {mission && (
                <ValueCard icon={Target} title="Our Mission">
                  <p>{mission}</p>
                </ValueCard>
              )}
              {vision && (
                <ValueCard icon={Eye} title="Our Vision">
                  <p>{vision}</p>
                </ValueCard>
              )}
            </div>
          </div>
        </section>
      )}

      {/* History */}
      {history && (
        <section className="section section--alt">
          <div className="container">
            <div className="about-history-wrap">
              <div className="section-eyebrow">
                <Building size={15} />
                Our Story
              </div>
              <h2 className="section-title">History &amp; Background</h2>
              <p className="about-history-text">{history}</p>
            </div>
          </div>
        </section>
      )}

      {/* Principal's Message */}
      {principalMessage && (
        <section className="section">
          <div className="container">
            <div className="principal-section">
              <div className="section-eyebrow" style={{ justifyContent: "center" }}>
                <Award size={15} />
                Leadership
              </div>
              <h2 className="section-title">
                A Message from the Principal
              </h2>
              <blockquote className="principal-quote">
                <p>{principalMessage}</p>
              </blockquote>
              {principalName && (
                <footer className="principal-attribution">
                  {principalImage ? (
                    <div className="principal-avatar">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={principalImage}
                        alt={principalName}
                        className="principal-avatar-img"
                      />
                    </div>
                  ) : (
                    <div className="principal-avatar">
                      <div className="principal-avatar-placeholder">
                        <Users size={24} />
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="principal-name">{principalName}</p>
                    <p className="principal-title-label">
                      Principal, IPS Mohania
                    </p>
                  </div>
                </footer>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Core Values */}
      <section className="section section--alt">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Core Values</h2>
            <p className="section-desc">
              The values that guide our students, faculty, and community.
            </p>
          </div>
          <div className="values-grid">
            {[
              { title: "Academic Excellence", desc: "We hold high academic standards while supporting each student's unique learning journey." },
              { title: "Character & Integrity", desc: "We nurture honest, respectful, and responsible individuals ready to contribute to society." },
              { title: "Holistic Development", desc: "Beyond academics, we cultivate sports, arts, and co-curricular growth in every student." },
              { title: "Inclusive Community", desc: "We celebrate diversity and ensure every student feels seen, valued, and supported." },
              { title: "Lifelong Learning", desc: "We instil curiosity and the love of learning that extends far beyond school years." },
              { title: "Parental Partnership", desc: "We believe education works best when schools and families work in close collaboration." },
            ].map((value) => (
              <div key={value.title} className="core-value-card">
                <h3 className="core-value-title">{value.title}</h3>
                <p className="core-value-desc">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
