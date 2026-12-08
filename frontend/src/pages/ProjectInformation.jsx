import { Link } from "react-router-dom";

const ProjectInformation = () => {
  return (
    <main className="pi-page">
      <div className="pi-shell">
        <header className="pi-header">
          <p className="pi-eyebrow">PNEUMOGUARD · PROJECT INFORMATION</p>
          <h1>Project information &amp; policies</h1>
          <p>
            An overview of the PneumoGuard academic project, its intended use,
            privacy considerations and conditions for using this application.
          </p>
          <Link className="pi-back" to="/">← Back to workspace</Link>
        </header>

        <nav className="pi-nav" aria-label="Project information sections">
          <a href="#about">About</a>
          <a href="#workflow">Workflow</a>
          <a href="#technology">Technology</a>
          <a href="#privacy">Privacy</a>
          <a href="#disclaimer">Disclaimer</a>
          <a href="#terms">Terms</a>
          <a href="#developer">Developer</a>
        </nav>

        <section className="pi-card" id="about">
          <p className="pi-eyebrow">01 · OVERVIEW</p>
          <h2>About PneumoGuard</h2>
          <p>
            PneumoGuard is an academic clinical decision-support project
            designed to demonstrate a workflow for reviewing patient
            information, recording clinical assessments and analyzing chest
            X-ray images with machine-learning models.
          </p>
          <p>
            The application presents model outputs and supporting visual
            explanations to assist a qualified clinician's review. It is not
            a substitute for professional medical judgment, radiology
            interpretation or established diagnostic procedures.
          </p>
        </section>

        <section className="pi-card" id="workflow">
          <p className="pi-eyebrow">02 · WORKFLOW</p>
          <h2>Clinical workflow</h2>
          <ol>
            <li>Register or select a patient record.</li>
            <li>Enter the clinical assessment and relevant observations.</li>
            <li>Upload an eligible chest X-ray for CNN classification.</li>
            <li>Review the model output and available visual explanations.</li>
            <li>A doctor independently reviews the evidence and records the final diagnosis.</li>
          </ol>
        </section>

        <section className="pi-card" id="technology">
          <p className="pi-eyebrow">03 · TECHNICAL OVERVIEW</p>
          <h2>Technology</h2>
          <p>
            The project uses a React-based user interface and a Django REST
            backend, with a relational database and machine-learning
            components for clinical and chest X-ray analysis. The exact
            deployed configuration may vary by development environment.
          </p>
          <p>
            Grad-CAM and activation-localization graphics are model
            explainability aids. They indicate image regions associated with
            model activation; they are not verified lesion boundaries,
            segmentation masks or proof of disease.
          </p>
        </section>

        <section className="pi-card" id="privacy">
          <p className="pi-eyebrow">04 · PRIVACY</p>
          <h2>Privacy policy</h2>
          <p>
            PneumoGuard may process patient identifiers, demographic details,
            clinical observations and uploaded medical images as part of its
            demonstration workflow. Such information should be treated as
            confidential health information.
          </p>
          <h3>Data minimization</h3>
          <p>
            Use only data that is necessary for authorized testing or
            evaluation. Do not upload identifiable patient information to a
            development or demonstration environment unless you have the
            required authorization and a lawful basis to do so.
          </p>
          <h3>Access and security</h3>
          <p>
            Access should be limited to authorized accounts. Authentication,
            application permissions, secure transport, database protection,
            backups and retention practices must be configured and verified
            by the team operating the deployment.
          </p>
          <h3>Retention and deletion</h3>
          <p>
            Data retention and deletion depend on the backend, database,
            storage and hosting configuration. Contact the project operator
            for questions about records in a particular deployment.
          </p>
          <p className="pi-note">
            This page describes intended privacy practices; it does not
            certify that a particular deployment meets any legal or
            regulatory standard.
          </p>
        </section>

        <section className="pi-card" id="disclaimer">
          <p className="pi-eyebrow">05 · MEDICAL SAFETY</p>
          <h2>Medical disclaimer</h2>
          <div className="pi-warning">
            PneumoGuard is an academic clinical decision-support prototype.
            It is not a medical device validated for independent diagnosis or
            treatment decisions.
          </div>
          <p>
            AI predictions may be incorrect, incomplete or affected by image
            quality, patient population, acquisition conditions and model
            limitations. Model confidence is not the same as clinical
            certainty.
          </p>
          <p>
            Grad-CAM and localization visualizations explain aspects of model
            activation. They do not establish the presence, absence, location
            or boundaries of a pneumonia lesion.
          </p>
          <p>
            A qualified healthcare professional must independently review
            the patient's history, examination, imaging and other appropriate
            investigations. Do not delay or withhold urgent care based on
            this application.
          </p>
        </section>

        <section className="pi-card" id="terms">
          <p className="pi-eyebrow">06 · APPLICATION USE</p>
          <h2>Terms of use</h2>
          <ol>
            <li>
              <strong>Academic purpose:</strong> The application is provided
              for academic demonstration, development and evaluation.
            </li>
            <li>
              <strong>Authorized use:</strong> Use the application only with
              appropriate account access and authorization to handle any
              information entered.
            </li>
            <li>
              <strong>No standalone clinical reliance:</strong> Do not use
              model outputs as the sole basis for diagnosis, treatment,
              triage or other patient-care decisions.
            </li>
            <li>
              <strong>Data responsibility:</strong> Do not submit information
              that you are not authorized to process. Follow your
              institution's data protection and research requirements.
            </li>
            <li>
              <strong>Availability:</strong> Features, model outputs and
              stored records may change during development. No uptime or
              uninterrupted availability is promised.
            </li>
            <li>
              <strong>Intellectual property:</strong> Project code, model
              assets, documentation and third-party components remain subject
              to their respective licenses and ownership terms.
            </li>
          </ol>
          <p className="pi-note">
            These are project-use terms for an academic prototype, not a
            substitute for legal review or a binding institutional policy.
          </p>
        </section>

        <section className="pi-card pi-developer-card" id="developer">
          <p className="pi-eyebrow">07 · PROJECT DEVELOPER</p>
          <h2>Developer contact</h2>
          <div className="pi-developer">
            <div className="pi-developer-avatar">PK</div>
            <div>
              <strong>Pranay Khairnar</strong>
              <span>PneumoGuard project developer</span>
              <a href="mailto:khairnarpranay89@gmail.com">
                khairnarpranay89@gmail.com
              </a>
              <div className="pi-socials">
                <a href="https://github.com/Pranay-SK" target="_blank" rel="noreferrer">GitHub ↗</a>
                <a href="https://www.linkedin.com/in/pranay-khairnar-4a9726301/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
              </div>
            </div>
          </div>
        </section>

        <footer className="pi-bottom">
          <span>© {new Date().getFullYear()} PneumoGuard</span>
          <Link to="/">Return to application</Link>
        </footer>
      </div>
    </main>
  );
};

export default ProjectInformation;
