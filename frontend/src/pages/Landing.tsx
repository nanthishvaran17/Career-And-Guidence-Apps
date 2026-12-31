import {Link} from 'react-router-dom';
import {Compass, GraduationCap, ArrowRight, ListChecks, Bookmark} from 'lucide-react';

export function Landing(){
  return <div className="welcome">
    <header><strong><Compass/> TrustPath</strong><Link to="/login">Sign in</Link></header>
    <main>
      <section>
        <small>CAREER & EDUCATION GUIDE</small>
        <h1>Find a career that fits your interests.</h1>
        <p>Try four short questions, compare possible careers and choose a project to start this week.</p>
        <a href="/guide/" className="begin">Find my path <ArrowRight/></a>
        <p><small>No account needed. Your guide stays on this device.</small></p>
      </section>
      <h2>Start where you are</h2>
      <div className="choices">
        <a href="/guide/#explore"><Compass/>Explore careers<span>Browse 12 career paths</span></a>
        <a href="/guide/#compare"><Bookmark/>Compare options<span>See study routes and daily work</span></a>
        <a href="/guide/#resources"><GraduationCap/>Student resources<span>Find scholarships and internships</span></a>
        <a href="/guide/#plan"><ListChecks/>My plan<span>Continue your saved checklist</span></a>
      </div>
      <footer><h2>Student account</h2><p>Use the full web dashboard for aptitude tests, education guidance and advisor tools.</p>
      <Link className="begin" to="/signup">Create account <ArrowRight/></Link> <Link to="/login">Sign in</Link></footer>
    </main>
  </div>
}
