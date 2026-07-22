// IPS Mohania - Public Academics Page
// Comprehensive CBSE curriculum overview with classes, subjects, pedagogy

import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  GraduationCap,
  Award,
  FlaskConical,
  Calculator,
  Globe,
  Palette,
  Music,
  Dumbbell,
  Code,
  Users,
  ChevronRight,
  CheckCircle,
  Star,
  Microscope,
  Library,
  Laptop,
} from "lucide-react";
import { getWebsiteData } from "@/services/websitedata.service";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Academics — IPS Mohania",
  description:
    "Explore the CBSE curriculum at IPS Mohania — academic programmes from Nursery to Class XII, subjects, teaching methodology, and co-curricular activities.",
};

// ─── Types ────────────────────────────────────────────────────────────────────

type Stage = {
  id: string;
  label: string;
  classes: string;
  ageGroup: string;
  icon: React.ElementType;
  color: string;
  description: string;
  focus: string[];
  subjects: string[];
};

type CoActivitiy = {
  icon: React.ElementType;
  title: string;
  description: string;
};

// ─── Academic Stages ──────────────────────────────────────────────────────────

const ACADEMIC_STAGES: Stage[] = [
  {
    id: "pre-primary",
    label: "Pre-Primary",
    classes: "Nursery · LKG · UKG",
    ageGroup: "Ages 3 – 5",
    icon: Star,
    color: "amber",
    description:
      "Our pre-primary programme creates a warm, play-based environment where young children develop foundational literacy, numeracy, and social skills through structured discovery and creative exploration.",
    focus: [
      "Language and communication",
      "Number sense and early maths",
      "Fine and gross motor development",
      "Social-emotional learning",
      "Creative arts and music",
    ],
    subjects: [
      "English (oral & written readiness)",
      "Hindi",
      "Mathematics (counting, shapes, patterns)",
      "Environmental Studies",
      "Art & Craft",
      "Music & Rhymes",
      "Physical Activity",
    ],
  },
  {
    id: "primary",
    label: "Primary",
    classes: "Class I – V",
    ageGroup: "Ages 6 – 10",
    icon: BookOpen,
    color: "blue",
    description:
      "Primary school at IPS Mohania follows the CBSE framework with a focus on conceptual understanding over rote memorisation. Students build strong foundations in core subjects while developing curiosity and a love for learning.",
    focus: [
      "Reading comprehension and expression",
      "Mathematical reasoning",
      "Scientific curiosity",
      "Cultural and civic awareness",
      "Character and values",
    ],
    subjects: [
      "English Language & Literature",
      "Hindi",
      "Mathematics",
      "Environmental Studies (EVS)",
      "General Knowledge",
      "Computer Basics",
      "Art Education",
      "Physical Education",
    ],
  },
  {
    id: "middle",
    label: "Middle School",
    classes: "Class VI – VIII",
    ageGroup: "Ages 11 – 13",
    icon: FlaskConical,
    color: "green",
    description:
      "Middle school marks a significant deepening of academic rigour. Students encounter specialist subjects for the first time, develop analytical thinking, and are encouraged to pursue projects and extracurricular interests.",
    focus: [
      "Subject-specific depth and specialisation",
      "Research and inquiry-based learning",
      "Critical and analytical thinking",
      "Leadership and teamwork",
      "Digital literacy",
    ],
    subjects: [
      "English Language & Literature",
      "Hindi",
      "Mathematics",
      "Science (Physics, Chemistry, Biology concepts)",
      "Social Science (History, Geography, Civics, Economics)",
      "Sanskrit / Third Language",
      "Computer Science",
      "Art Education",
      "Physical Education & Health",
    ],
  },
  {
    id: "secondary",
    label: "Secondary",
    classes: "Class IX – X",
    ageGroup: "Ages 14 – 15",
    icon: GraduationCap,
    color: "purple",
    description:
      "Classes IX and X prepare students for the CBSE Board Examinations with structured academic preparation, regular assessments, and strong teacher support. The curriculum is fully aligned to the latest CBSE syllabus and examination patterns.",
    focus: [
      "CBSE Board Examination preparation",
      "Concept mastery across core subjects",
      "Examination techniques and time management",
      "Internal assessment and projects",
      "Holistic development alongside academics",
    ],
    subjects: [
      "English Language & Literature",
      "Hindi Course A / Course B",
      "Mathematics (Standard / Basic)",
      "Science (Physics, Chemistry, Biology)",
      "Social Science (History, Geography, Political Science, Economics)",
      "Information Technology (Vocational)",
      "Physical Education",
    ],
  },
  {
    id: "senior-secondary",
    label: "Senior Secondary",
    classes: "Class XI – XII",
    ageGroup: "Ages 16 – 17",
    icon: Award,
    color: "navy",
    description:
      "Senior Secondary at IPS Mohania offers Science and Commerce streams, preparing students for national competitive examinations such as JEE, NEET, and CA Foundation alongside CBSE Board Examinations. Dedicated faculty mentoring and exam-focused coaching are provided.",
    focus: [
      "Stream specialisation (Science / Commerce)",
      "Board exam mastery",
      "Competitive examination foundation",
      "Career counselling and guidance",
      "University application support",
    ],
    subjects: [
      "English Core (compulsory)",
      "Physics, Chemistry, Mathematics / Biology (Science stream)",
      "Accountancy, Business Studies, Economics, Mathematics (Commerce stream)",
      "Computer Science / Informatics Practices (optional)",
      "Physical Education (optional)",
    ],
  },
];

// ─── Co-Curricular Activities ─────────────────────────────────────────────────

const CO_CURRICULAR: CoActivitiy[] = [
  {
    icon: Dumbbell,
    title: "Sports & Physical Education",
    description:
      "Cricket, football, volleyball, athletics, and indoor games. Regular sports days, inter-house competitions, and physical fitness programmes.",
  },
  {
    icon: Palette,
    title: "Arts & Craft",
    description:
      "Drawing, painting, sculpture, and design. Annual art exhibitions and participation in regional competitions.",
  },
  {
    icon: Music,
    title: "Music & Performing Arts",
    description:
      "Vocal training, instrumental music, dance, and drama. School productions and cultural festival participation.",
  },
  {
    icon: Laptop,
    title: "Computer & Technology",
    description:
      "Dedicated computer lab with internet access. Coding basics, digital literacy, and technology-integrated learning across subjects.",
  },
  {
    icon: Library,
    title: "Library & Reading",
    description:
      "Well-stocked school library. Reading programmes, book clubs, debates, and essay and quiz competitions to foster a love of language.",
  },
  {
    icon: Users,
    title: "Leadership & Community",
    description:
      "Student council, inter-school events, community service projects, and environmental awareness programmes.",
  },
];

// ─── Teaching Methodology ─────────────────────────────────────────────────────

const PEDAGOGY_POINTS = [
  {
    title: "Conceptual Understanding",
    desc: "We prioritise understanding over memorisation, ensuring students grasp the 'why' behind every concept.",
  },
  {
    title: "Activity-Based Learning",
    desc: "Hands-on experiments, projects, and demonstrations make abstract ideas tangible and memorable.",
  },
  {
    title: "Regular Formative Assessment",
    desc: "Frequent, low-stakes assessments help teachers identify gaps early and adjust instruction accordingly.",
  },
  {
    title: "Personalised Attention",
    desc: "Small class sizes allow teachers to track every student's progress and provide individual academic support.",
  },
  {
    title: "Technology Integration",
    desc: "Smart boards, digital resources, and interactive learning tools are used to enhance engagement and comprehension.",
  },
  {
    title: "Parent Partnership",
    desc: "Regular parent-teacher meetings, progress reports, and open communication keep families actively involved in their child's growth.",
  },
];

// ─── Facilities ───────────────────────────────────────────────────────────────

const FACILITIES = [
  { icon: FlaskConical, label: "Science Laboratories" },
  { icon: Laptop, label: "Computer Lab" },
  { icon: Library, label: "School Library" },
  { icon: Dumbbell, label: "Sports Ground" },
  { icon: Palette, label: "Art Room" },
  { icon: Microscope, label: "Biology Lab" },
];

// ─── Stage Card ───────────────────────────────────────────────────────────────

function StageCard({ stage }: { stage: Stage }) {
  const Icon = stage.icon;

  return (
    <div className={`academics-stage-card academics-stage-card--${stage.color}`} id={stage.id}>
      <div className="academics-stage-header">
        <div className={`academics-stage-icon academics-stage-icon--${stage.color}`}>
          <Icon size={26} />
        </div>
        <div>
          <h3 className="academics-stage-title">{stage.label}</h3>
          <p className="academics-stage-classes">{stage.classes}</p>
          <span className="academics-stage-age">{stage.ageGroup}</span>
        </div>
      </div>

      <p className="academics-stage-desc">{stage.description}</p>

      <div className="academics-stage-content">
        {/* Focus areas */}
        <div className="academics-stage-col">
          <h4 className="academics-stage-col-title">Key Focus Areas</h4>
          <ul className="academics-focus-list">
            {stage.focus.map((item) => (
              <li key={item} className="academics-focus-item">
                <CheckCircle size={14} />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Subjects */}
        <div className="academics-stage-col">
          <h4 className="academics-stage-col-title">Subjects Offered</h4>
          <ul className="academics-subjects-list">
            {stage.subjects.map((subject) => (
              <li key={subject} className="academics-subject-item">
                <BookOpen size={12} />
                {subject}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function AcademicsPage() {
  const data = await getWebsiteData();
  const affiliation = data.school_affiliation || "Bihar Board Affiliated";

  return (
    <>
      {/* Page Hero */}
      <PageHeader
        icon={<GraduationCap size={16} />}
        badge="Academics"
        title="Academic Excellence at"
        titleAccent=" Every Level"
        description={`IPS Mohania is a ${affiliation} school offering comprehensive education from Nursery through Class XII. Our curriculum is designed to develop both academic excellence and character.`}
        breadcrumb="Academics"
        size="lg"
        actions={[
          { label: "Explore Programmes", href: "#programmes" },
          { label: "Apply for Admission", href: "/admissions", variant: "secondary" },
        ]}
      />

      {/* CBSE Affiliation Banner */}
      <section className="section-sm section--alt" aria-label="School affiliation">
        <div className="container">
          <div className="academics-affiliation-bar">
            <div className="academics-affiliation-badge">
              <Award size={22} />
              <span>{affiliation}</span>
            </div>
            <p className="academics-affiliation-text">
              IPS Mohania follows the Central Board of Secondary Education
              (CBSE) curriculum — one of India's most recognised and respected
              education frameworks, accepted by universities nationwide.
            </p>
            <a
              href="https://cbse.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm academics-cbse-link"
            >
              About CBSE
              <ChevronRight size={14} />
            </a>
          </div>
        </div>
      </section>

      {/* Quick jump nav */}
      <section className="academics-jump-nav section-sm" aria-label="Jump to programme">
        <div className="container">
          <div className="academics-jump-links">
            {ACADEMIC_STAGES.map((stage) => (
              <a
                key={stage.id}
                href={`#${stage.id}`}
                className="academics-jump-link"
              >
                <stage.icon size={15} />
                {stage.label}
                <span className="academics-jump-classes">{stage.classes}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Academic Programmes */}
      <section id="programmes" className="section" aria-labelledby="programmes-heading">
        <div className="container">
          <div className="section-header">
            <h2 id="programmes-heading" className="section-title">
              Academic Programmes
            </h2>
            <p className="section-desc">
              A structured journey from early childhood through senior secondary,
              designed to nurture curious, capable, and confident learners.
            </p>
          </div>

          <div className="academics-stages-list">
            {ACADEMIC_STAGES.map((stage) => (
              <StageCard key={stage.id} stage={stage} />
            ))}
          </div>
        </div>
      </section>

      {/* Teaching Methodology */}
      <section className="section section--alt" aria-labelledby="pedagogy-heading">
        <div className="container">
          <div className="section-header">
            <h2 id="pedagogy-heading" className="section-title">
              How We Teach
            </h2>
            <p className="section-desc">
              Our teaching methodology goes beyond delivering content — we
              focus on building understanding, skills, and the love of learning.
            </p>
          </div>

          <div className="academics-pedagogy-grid">
            {PEDAGOGY_POINTS.map((point) => (
              <div key={point.title} className="academics-pedagogy-card">
                <CheckCircle size={20} className="academics-pedagogy-icon" />
                <h3 className="academics-pedagogy-title">{point.title}</h3>
                <p className="academics-pedagogy-desc">{point.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Co-Curricular Activities */}
      <section className="section" aria-labelledby="cocurricular-heading">
        <div className="container">
          <div className="section-header">
            <h2 id="cocurricular-heading" className="section-title">
              Beyond the Classroom
            </h2>
            <p className="section-desc">
              A complete education includes sports, arts, leadership, and
              community. IPS Mohania offers a rich co-curricular programme
              alongside strong academics.
            </p>
          </div>

          <div className="academics-co-grid">
            {CO_CURRICULAR.map((activity) => {
              const Icon = activity.icon;
              return (
                <div key={activity.title} className="academics-co-card">
                  <div className="academics-co-icon">
                    <Icon size={24} />
                  </div>
                  <h3 className="academics-co-title">{activity.title}</h3>
                  <p className="academics-co-desc">{activity.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section className="section section--alt" aria-labelledby="facilities-heading">
        <div className="container">
          <div className="section-header">
            <h2 id="facilities-heading" className="section-title">
              Learning Facilities
            </h2>
            <p className="section-desc">
              Purpose-built spaces that support hands-on, inquiry-based, and
              technology-enhanced learning.
            </p>
          </div>

          <div className="academics-facilities-grid">
            {FACILITIES.map((facility) => {
              const Icon = facility.icon;
              return (
                <div key={facility.label} className="academics-facility-card">
                  <div className="academics-facility-icon">
                    <Icon size={28} />
                  </div>
                  <p className="academics-facility-label">{facility.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Assessment section */}
      <section className="section" aria-labelledby="assessment-heading">
        <div className="container">
          <div className="academics-assessment-wrap">
            <div className="academics-assessment-content">
              <div className="section-eyebrow">
                <Award size={15} />
                Examinations
              </div>
              <h2 id="assessment-heading" className="section-title">
                Assessment &amp; Evaluation
              </h2>
              <p>
                We follow the CBSE Continuous and Comprehensive Evaluation
                (CCE) framework alongside formal periodic assessments. Students
                are assessed not only on academic performance but also on
                co-curricular participation and personal development.
              </p>

              <div className="academics-assessment-types">
                <div className="academics-assessment-type">
                  <h3>Periodic Tests</h3>
                  <p>
                    Three periodic tests per academic year in all subjects,
                    counting towards the final assessment.
                  </p>
                </div>
                <div className="academics-assessment-type">
                  <h3>Half-Yearly &amp; Annual Exams</h3>
                  <p>
                    Formal examinations at mid-year and year-end covering the
                    full syllabus. Board examinations for Classes X and XII
                    are conducted by CBSE.
                  </p>
                </div>
                <div className="academics-assessment-type">
                  <h3>Internal Assessments</h3>
                  <p>
                    Practical work, projects, assignments, and class
                    participation contribute to the internal assessment
                    component for all classes.
                  </p>
                </div>
                <div className="academics-assessment-type">
                  <h3>Progress Reports</h3>
                  <p>
                    Detailed progress reports are shared with parents at
                    regular intervals throughout the academic year.
                  </p>
                </div>
              </div>
            </div>

            <div className="academics-assessment-sidebar">
              <div className="academics-calendar-card">
                <h3>Academic Calendar</h3>
                <div className="academics-calendar-items">
                  {[
                    { month: "April", event: "New academic year begins" },
                    { month: "June–July", event: "First Periodic Test" },
                    { month: "September", event: "Half-Yearly Examinations" },
                    { month: "October–Nov", event: "Second Periodic Test" },
                    { month: "December", event: "Annual Sports Day" },
                    { month: "January–Feb", event: "Pre-Board Examinations" },
                    { month: "February", event: "CBSE Board Exams (X, XII)" },
                    { month: "March", event: "Annual Examinations & Results" },
                  ].map((item) => (
                    <div key={item.month} className="academics-calendar-item">
                      <span className="academics-calendar-month">
                        {item.month}
                      </span>
                      <span className="academics-calendar-event">
                        {item.event}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="academics-calendar-note">
                  * Exact dates are announced at the start of each academic
                  year. Check the Notices board for updates.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section section--cta" aria-label="Admission call to action">
        <div className="container">
          <div className="cta-block">
            <div className="cta-eyebrow">
              <GraduationCap size={16} />
              Ready to Join?
            </div>
            <h2 className="cta-heading">
              Give your child the IPS Mohania
              <span className="cta-heading-accent"> advantage.</span>
            </h2>
            <p className="cta-desc">
              A strong academic foundation, experienced faculty, and a
              nurturing community — all in one school.
            </p>
            <div className="cta-actions">
              <Link
                href="/admissions#apply"
                className="btn btn-primary-inverted btn-xl"
              >
                Apply for Admission
                <ChevronRight size={20} />
              </Link>
              <Link href="/contact" className="btn btn-outline-inverted btn-xl">
                Ask a Question
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
