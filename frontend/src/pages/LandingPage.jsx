import { Link } from "react-router-dom";

const features = [
  ["◉", "Chest X-ray intelligence", "Analyze chest radiographs with a deep-learning image classification workflow."],
  ["⌁", "Visual explainability", "Review Grad-CAM visualizations as model-attention aids alongside the original image."],
  ["✚", "Clinical assessment", "Combine imaging results with structured patient information and clinical indicators."],
  ["⌗", "Risk decision support", "Present severity and risk estimates to support clinician review and documentation."],
];

function HeartArtwork() {
  return <div className="pg-heart-art" aria-hidden="true"><div className="pg-heart-glow" /><svg viewBox="0 0 520 560">
    <defs>
      <linearGradient id="pgHeartFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d7a6ff" stopOpacity=".48"/><stop offset=".5" stopColor="#8b5cf6" stopOpacity=".25"/><stop offset="1" stopColor="#36b9ff" stopOpacity=".22"/></linearGradient>
      <linearGradient id="pgHeartStroke" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d9a7ff"/><stop offset=".55" stopColor="#a78bfa"/><stop offset="1" stopColor="#55c8ff"/></linearGradient>
    </defs>
    <path className="pg-heart-vessel" d="M206 150 C185 100 194 49 226 26 C250 8 278 22 277 53 L274 126 M290 136 C291 82 319 44 349 49 C377 54 380 88 361 117 L332 164 M175 175 C148 126 116 115 98 139 C81 163 102 196 139 215"/>
    <path className="pg-heart-main" d="M260 177 C226 135 171 143 143 182 C106 233 126 297 159 354 C192 412 239 475 276 503 C303 481 360 423 396 359 C434 292 444 229 403 186 C367 148 311 146 282 187 C275 195 267 190 260 177 Z"/>
    <path className="pg-heart-detail" d="M260 181 C249 232 259 276 280 315 C302 355 312 401 294 475 M280 215 C320 237 348 274 351 315 M243 232 C211 255 197 291 204 330 M167 209 C191 221 207 241 216 266 M382 207 C360 226 347 247 339 272 M190 356 C224 359 246 381 257 416 M365 351 C337 361 320 383 310 414"/>
  </svg><i className="pg-heart-particle pg-particle-one"/><i className="pg-heart-particle pg-particle-two"/><i className="pg-heart-particle pg-particle-three"/></div>;
}

export default function LandingPage() {
  return <div className="pg-landing">
    <header className="pg-landing-nav">
      <Link to="/" className="pg-landing-brand"><span className="pg-brand-mark">P</span><span>Pneumo<span>Guard</span></span></Link>
      <nav className="pg-landing-links"><a className="active" href="#home">Home</a><a href="#features">Features</a><a href="#workflow">How it works</a><Link to="/project-information">About</Link></nav>
      <div className="pg-landing-actions"><Link className="pg-nav-login" to="/login">Log In</Link><Link className="pg-button pg-button-small" to="/signup">Get Started <span>↗</span></Link></div>
    </header>
    <main>
      <section className="pg-hero" id="home"><div className="pg-hero-grid"/><HeartArtwork/>
        <div className="pg-hero-content"><div className="pg-eyebrow"><span className="pg-live-dot"/> AI-ASSISTED RESPIRATORY CARE</div>
          <h1>AI-Powered <span>Pneumonia</span><br/>Detection System</h1>
          <p className="pg-hero-copy">Bringing chest X-ray analysis and clinical assessment together to support informed respiratory care decisions.</p>
          <div className="pg-hero-buttons"><Link to="/signup" className="pg-button">Explore PneumoGuard <span>→</span></Link><a href="#features" className="pg-button-ghost">Discover the platform</a></div>
          <div className="pg-hero-stats"><div className="pg-stat-card"><span>⌁</span><strong>AI</strong><small>Image analysis</small></div><div className="pg-stat-card"><span>◎</span><strong>3-class</strong><small>X-ray classification</small></div><div className="pg-stat-card"><span>✚</span><strong>Clinical</strong><small>Assessment workflow</small></div><div className="pg-stat-card"><span>⌗</span><strong>Explainable</strong><small>Model visualization</small></div></div>
        </div><a className="pg-scroll-cue" href="#features"><span>⌄</span> SCROLL TO EXPLORE</a>
      </section>
      <section className="pg-section pg-features" id="features"><div className="pg-section-heading"><span className="pg-section-kicker">BUILT FOR CLINICAL WORKFLOWS</span><h2>Intelligence across the <span>care journey</span></h2><p>A connected workflow designed to organize imaging insights and clinical information in one place.</p></div>
        <div className="pg-feature-grid">{features.map(([icon,title,description],i)=><article className="pg-feature-card" key={title}><div className="pg-feature-top"><span className="pg-feature-icon">{icon}</span><span className="pg-feature-number">0{i+1}</span></div><h3>{title}</h3><p>{description}</p><span className="pg-feature-line"/></article>)}</div>
      </section>
      <section className="pg-section pg-workflow" id="workflow"><div className="pg-section-heading"><span className="pg-section-kicker">A CLEAR, CONNECTED PROCESS</span><h2>From image to <span>clinical insight</span></h2><p>Each stage supports a structured review process while keeping the clinician in control.</p></div>
        <div className="pg-workflow-steps">{[["01","Register patient","Create or select a patient record."],["02","Analyze X-ray","Run the chest X-ray classification workflow."],["03","Review assessment","Consider imaging output and clinical indicators."],["04","Review results","Inspect decision-support results and explanations."]].map(([n,t,d])=><div className="pg-workflow-step" key={n}><span>{n}</span><div><h3>{t}</h3><p>{d}</p></div></div>)}</div>
      </section>
      <section className="pg-cta-section"><div><span className="pg-section-kicker">EXPLORE THE PLATFORM</span><h2>Bring imaging and clinical context together.</h2><p>Enter the PneumoGuard workspace to explore its assessment workflow.</p></div><Link to="/login" className="pg-button">Go to Sign In <span>→</span></Link></section>
    </main>
    <footer className="pg-landing-footer"><Link to="/" className="pg-landing-brand"><span className="pg-brand-mark">P</span><span>Pneumo<span>Guard</span></span></Link><p>Academic clinical decision-support prototype. Not a substitute for professional medical judgment.</p><div><Link to="/project-information">Project information</Link><Link to="/project-information#disclaimer">Medical disclaimer</Link><a href="https://github.com/Pranay-SK" target="_blank" rel="noreferrer">GitHub ↗</a></div><small>© {new Date().getFullYear()} PneumoGuard · Academic project</small></footer>
  </div>;
}
