import { createFileRoute } from "@tanstack/react-router";
import GlassHero from "@/components/glass-hero";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mohammed Kashimji — AI & ML Student, GenAI Enthusiast" },
      {
        name: "description",
        content:
          "Portfolio of Mohammed Kashimji, an Artificial Intelligence & Machine Learning student building at the intersection of AI, innovation and business.",
      },
      { property: "og:title", content: "Mohammed Kashimji — AI & ML Student" },
      {
        property: "og:description",
        content:
          "Building tomorrow with Artificial Intelligence. Selected work in computer vision, generative AI and adaptive learning.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main id="top">
      <GlassHero />

      <section id="about" className="mk-section" aria-labelledby="about-heading">
        <div className="mk-section-head">
          <span className="mk-mono">About</span>
          <h2 id="about-heading" className="mk-h2">
            Turning ideas into meaningful solutions.
          </h2>
        </div>
        <div className="mk-about-body">
          <p>
            I&rsquo;m Mohammed Kashimji, an Artificial Intelligence &amp; Machine Learning student passionate about
            exploring how technology can turn ideas into meaningful solutions.
          </p>
          <p>
            My interests lie in Artificial Intelligence, Generative AI, innovation, and technology-driven problem
            solving. Alongside my technical foundation in Python, Java, and C, I&rsquo;m also interested in the broader
            side of technology—including project management, business, teamwork, and turning concepts into practical
            outcomes.
          </p>
          <p>
            I enjoy learning new technologies, experimenting with ideas, and continuously expanding my perspective
            beyond the classroom. I&rsquo;m currently focused on building projects, developing my skills, and
            discovering opportunities where AI, innovation, and real-world impact come together.
          </p>
          <p>I believe the best technology isn&rsquo;t just intelligent—it solves problems that matter.</p>
        </div>
      </section>

      <section id="work" className="mk-section" aria-labelledby="work-heading">
        <div className="mk-section-head">
          <span className="mk-mono">Work</span>
          <h2 id="work-heading" className="mk-h2">
            Selected Work
          </h2>
        </div>

        <p className="mk-mono mk-group-label">Completed Projects</p>

        <article className="mk-project">
          <div className="mk-mono">
            01
            <br />
            Completed
          </div>
          <div>
            <h3>Dynamic Traffic Light Control Using AI &amp; Computer Vision</h3>
            <p>
              Developed collaboratively with friends, this project explores the use of Artificial Intelligence and
              Computer Vision for dynamic traffic-light control, with the goal of creating a smarter and more adaptive
              traffic-management system.
            </p>
            <ul className="mk-concepts">
              <li>Artificial Intelligence</li>
              <li>Computer Vision</li>
              <li>Smart Traffic Management</li>
            </ul>
          </div>
        </article>

        <article className="mk-project">
          <div className="mk-mono">
            02
            <br />
            Completed
          </div>
          <div>
            <h3>Recipe Database Management System</h3>
            <p>
              A DBMS project developed to manage and organize recipe-related information efficiently, built on a
              foundational knowledge of database management systems.
            </p>
            <ul className="mk-concepts">
              <li>Database Management</li>
              <li>DBMS</li>
              <li>Data Organization</li>
            </ul>
          </div>
        </article>

        <p className="mk-mono mk-group-label">Currently Working On</p>

        <article className="mk-project mk-project-current">
          <div className="mk-mono">
            03
            <br />
            Currently working on
          </div>
          <div>
            <h3>
              Autonomous Cognitive Load Intervention Using Facial Micro-Expression Tracking and Generative AI in
              Adaptive E-Learning Environments
            </h3>
            <p>
              An advanced AI project exploring the combination of facial micro-expression tracking, computer vision,
              Generative AI, cognitive-load analysis, adaptive e-learning, and personalized educational intervention.
            </p>
            <ul className="mk-concepts">
              <li>Facial Micro-Expression Tracking</li>
              <li>Computer Vision</li>
              <li>Generative AI</li>
              <li>Cognitive-Load Analysis</li>
              <li>Adaptive E-Learning</li>
              <li>Personalized Educational Intervention</li>
            </ul>
          </div>
        </article>
      </section>

      <footer className="mk-footer">
        <span className="mk-mono">Mohammed Kashimji</span>
        <span className="mk-mono">AI &amp; ML Student</span>
      </footer>
    </main>
  );
}
