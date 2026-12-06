import { ARCH_ICON, capabilities as c, type ArchNode } from '@/content/capabilities';

/** 24x24 line icon; the path markup is static content from src/content/capabilities.ts. */
function Icon({ id }: { id: ArchNode['id'] }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ARCH_ICON[id] }} />
  );
}

function NodeBody({ n }: { n: ArchNode }) {
  return (
    <>
      <Icon id={n.id} />
      <span><b>{n.title}</b><small>{n.sub}</small></span>
    </>
  );
}

/**
 * Capabilities: one architecture in four layers (inputs, intelligence, platform, delivered).
 * Wires, travelling packets and the focus cycle are drawn by fx/capabilities.ts from the real node positions.
 */
export default function Capabilities() {
  return (
    <section className="sec" id="capabilities">
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">{c.num}</span>
          <div className="sec-label mono"><span className="n">{c.num}</span><span>{c.label}</span></div>
          <h2 className="h2 lines">
            {c.headline.map((l) => (
              <span className="ln" key={l.text}><span>{l.em ? <em>{l.text}</em> : l.text}</span></span>
            ))}
          </h2>
          <p className="sec-lede rise d2">{c.lede}</p>
        </div>
        <div className="arch rise" id="arch" data-reveal>
          <svg className="arch-wires" id="arch-wires" aria-hidden="true" />
          <div className="arch-col">
            <span className="arch-h mono">01 · Inputs</span>
            {c.inputs.map((n) => <div className="an" data-n={n.id} key={n.id}><NodeBody n={n} /></div>)}
          </div>
          <div className="arch-col">
            <span className="arch-h mono">02 · Intelligence</span>
            {c.intelligence.map((n) => (
              <button type="button" aria-pressed="false" className="an key" data-n={n.id} key={n.id}><NodeBody n={n} /></button>
            ))}
          </div>
          <div className="arch-col">
            <span className="arch-h mono">03 · Platform</span>
            {c.platform.map((n) => (
              <button type="button" aria-pressed="false" className="an key" data-n={n.id} key={n.id}><NodeBody n={n} /></button>
            ))}
            <div className="arch-lead"><span className="mono">{c.lead.kicker}</span><b>{c.lead.title}</b><small>{c.lead.sub}</small></div>
          </div>
          <div className="arch-col">
            <span className="arch-h mono">04 · Delivered</span>
            <ul className="arch-out">
              {c.delivered.map((p, i) => (
                <li className="ao" data-n={`p${i}`} data-p={p.via.join(' ')} key={p.title}>{p.title}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
