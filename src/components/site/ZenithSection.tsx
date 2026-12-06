import { publicCaseStudies, publicNotes } from '@/lib/zenith-knowledge';
import { projects } from '@/content/projects';
import { ZENITH_SUGGESTIONS } from '@/components/Zenith/suggestions';

const ARROW = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>;

/**
 * Ask Zenith: the console is static server HTML. Any interaction (a suggestion, a typed question) is handed
 * by fx/zenith.ts to the real assistant (ZenithAssistant in the layout: ZenithChat + /api/chat, with its
 * rate limit and email/WhatsApp fallback), which loads only then.
 */
export default function ZenithSection() {
  return (
    <section className="sec ink-sec" id="zenith">
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">09</span>
          <div className="sec-label mono"><span className="n">09</span><span>Ask my AI</span></div>
          <h2 className="h2 lines"><span className="ln"><span>Ask Zenith</span></span><span className="ln"><span><em>about the work.</em></span></span></h2>
          <p className="sec-lede rise d2">Zenith is the assistant that lives on this site. It knows the work, the case studies and the notes, and it answers with links you can open.</p>
        </div>
        <div className="zen" data-reveal>
          <div className="zside rise">
            <h3>Grounded, not generic</h3>
            <p>Every answer is assembled from what is published here. Ask about a product, a model, a platform or how a system reaches production.</p>
            <ul className="zstats">
              <li><span>Projects indexed</span><b>{projects.length}</b></li>
              <li><span>Case studies</span><b>{publicCaseStudies.length}</b></li>
              <li><span>Notes</span><b>{publicNotes.length}</b></li>
              <li><span>Answers</span><b>with links</b></li>
            </ul>
          </div>
          <div className="console rise d1" id="zconsole">
            <div className="chead">
              <span className="zid"><span className="zorb" aria-hidden="true" /><span><b>Zenith</b><small>Answers from this portfolio, with sources</small></span></span>
              <span className="zon mono"><i />Online</span>
            </div>
            <div className="cbody">
              <div className="empty">
                <p className="zhi">Hi, I am Zenith. I know Adil’s products, platforms, case studies and notes.</p>
                <p className="zpick mono">Suggested questions</p>
                <div className="sugs">
                  {ZENITH_SUGGESTIONS.map((q) => <button key={q} className="sug" type="button" data-q={q}>{q}{ARROW}</button>)}
                </div>
              </div>
            </div>
            <form className="cform" id="cform" action="/#zenith" autoComplete="off">
              <label className="sr" htmlFor="zq">Ask Zenith</label>
              <input id="zq" name="q" placeholder="Ask about NovaScope, LAMIS, QGIS MCP..." maxLength={2000} enterKeyHint="send" />
              <button type="submit" aria-label="Send">{ARROW}</button>
            </form>
            <div className="cfoot mono"><span>Answers open in the Zenith chat.</span><button id="zreset" type="button">New chat</button></div>
          </div>
        </div>
      </div>
    </section>
  );
}
