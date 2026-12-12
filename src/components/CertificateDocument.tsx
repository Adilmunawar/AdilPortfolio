type Theme = 'mit' | 'euspa' | 'google' | 'classic';

export interface CertificateDocumentProps {
  title: string;
  issuer: string;
  issued?: string;
  credentialId?: string;
}

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = 'inherit';
const MONO = 'ui-monospace, Menlo, Consolas, monospace';

const themeFor = (issuer: string): Theme => {
  if (/\bMIT\b/i.test(issuer)) return 'mit';
  if (/EUSPA|European|EU /i.test(issuer)) return 'euspa';
  if (/Google/i.test(issuer)) return 'google';
  return 'classic';
};

const wrap = (text: string, max: number): string[] => {
  if (text.length <= max) return [text];
  const cut = text.lastIndexOf(' ', max);
  return cut > 0 ? [text.slice(0, cut), text.slice(cut + 1)] : [text];
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const repeatTo = (text: string, chars: number) =>
  text.repeat(Math.max(1, Math.ceil(chars / text.length))).slice(0, Math.max(1, chars));

/* Engraved-document primitives. Geometry, gradients and tiled patterns only:
   no SVG filter is used anywhere, because feTurbulence / feGaussianBlur across
   several plates is exactly the kind of paint cost this site budgets against. */

const PaperDefs = ({ id, ink, accent }: { id: string; ink: string; accent: string }) => (
  <>
    <pattern id={`${id}-laid`} width="24" height="4" patternUnits="userSpaceOnUse">
      <line x1="0" y1="3.5" x2="24" y2="3.5" stroke={ink} strokeOpacity="0.045" strokeWidth="0.6" />
      <line x1="0.5" y1="0" x2="0.5" y2="4" stroke={ink} strokeOpacity="0.05" strokeWidth="0.6" />
    </pattern>
    <pattern id={`${id}-guilloche`} width="28" height="14" patternUnits="userSpaceOnUse">
      <path d="M0 7 Q7 0.5 14 7 T28 7" fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="0.5" />
      <path d="M0 7 Q7 13.5 14 7 T28 7" fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="0.5" />
      <path d="M14 7 Q21 1.5 28 7" fill="none" stroke={accent} strokeOpacity="0.28" strokeWidth="0.5" />
    </pattern>
    <radialGradient id={`${id}-vignette`} cx="50%" cy="46%" r="72%">
      <stop offset="0.68" stopColor="#000000" stopOpacity="0" />
      <stop offset="1" stopColor="#000000" stopOpacity="0.07" />
    </radialGradient>
    <radialGradient id={`${id}-dome`} cx="36%" cy="30%" r="72%">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0.62" />
      <stop offset="0.55" stopColor="#ffffff" stopOpacity="0.08" />
      <stop offset="1" stopColor="#000000" stopOpacity="0.24" />
    </radialGradient>
  </>
);

const Paper = ({ id }: { id: string }) => (
  <>
    <rect width="640" height="480" fill={`url(#${id}-paper)`} />
    <rect width="640" height="480" fill={`url(#${id}-laid)`} />
  </>
);

const Vignette = ({ id }: { id: string }) => (
  <rect width="640" height="480" fill={`url(#${id}-vignette)`} pointerEvents="none" />
);

/* Rosette drawn as N rotated ellipses rather than a sampled polyline: same
   spirograph read, a fraction of the path data in the server HTML. */
const Rosette = ({
  cx, cy, rx, ry, count = 18, color, opacity = 0.5, width = 0.5,
}: { cx: number; cy: number; rx: number; ry: number; count?: number; color: string; opacity?: number; width?: number }) => (
  <g transform={`translate(${cx} ${cy})`} fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={width}>
    <g className="cd-rot">
      {Array.from({ length: count }, (_, i) => (
        <ellipse key={i} rx={rx} ry={ry} transform={`rotate(${(180 / count) * i})`} />
      ))}
    </g>
  </g>
);

const GuillocheBand = ({ id, x, y, width, height }: { id: string; x: number; y: number; width: number; height: number }) => (
  <rect x={x} y={y} width={width} height={height} fill={`url(#${id}-guilloche)`} />
);

/* Reads as a hairline at tile size and as real lettering when zoomed. */
const Microtext = ({ x, y, width, text, color, size = 3.2 }: { x: number; y: number; width: number; text: string; color: string; size?: number }) => (
  <text
    x={x}
    y={y}
    fontFamily={SANS}
    fontSize={size}
    letterSpacing="0.35"
    fill={color}
    fillOpacity="0.55"
    textLength={width}
    lengthAdjust="spacingAndGlyphs"
  >
    {repeatTo(`${text} · `, Math.round(width / (size * 0.5)))}
  </text>
);

const Corners = ({ color, inset = 30, size = 22, top }: { color: string; inset?: number; size?: number; top?: number }) => {
  const a = inset;
  const t = top ?? inset;
  const b = 640 - inset;
  const c = 480 - inset;
  return (
    <g fill="none" stroke={color} strokeWidth="1.25">
      <path d={`M${a} ${t + size} V${t} H${a + size}`} />
      <path d={`M${b - size} ${t} H${b} V${t + size}`} />
      <path d={`M${a} ${c - size} V${c} H${a + size}`} />
      <path d={`M${b - size} ${c} H${b} V${c - size}`} />
    </g>
  );
};

/* Domed, milled-rim seal: the dash pattern on the thick ring reads as the
   serrations on a struck medal, and the radial gradient supplies the relief. */
const Seal = ({ id, cx, cy, ring, core, text, font = SANS }: { id: string; cx: number; cy: number; ring: string; core: string; text: string; font?: string }) => (
  <g transform={`translate(${cx} ${cy})`}>
    <defs>
      <path id={`${id}-arc`} d="M 0 28 a 28 28 0 1 1 0 -56 a 28 28 0 1 1 0 56" />
    </defs>
    <Rosette cx={0} cy={0} rx={30} ry={11} count={16} color={ring} opacity={0.22} width={0.4} />
    <circle className="cd-rot rev" r="40" fill="none" stroke={ring} strokeOpacity="0.85" strokeWidth="3.2" strokeDasharray="1.6 3.1" />
    <circle r="38" fill="none" stroke={ring} strokeWidth="1.5" />
    <circle r="36.2" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="0.7" />
    <circle r="34" fill="none" stroke={ring} strokeOpacity="0.45" strokeWidth="0.75" strokeDasharray="2 2.5" />
    <circle r="17.8" fill={ring} fillOpacity="0.28" />
    <circle r="17" fill={core} />
    <circle r="17" fill={`url(#${id}-dome)`} />
    <text fontFamily={font} fontSize="6" letterSpacing="1.1" fill={ring} fontWeight="600">
      <textPath href={`#${id}-arc`} startOffset="50%" textAnchor="middle">
        {text}
      </textPath>
    </text>
    <path d="M -6 0.5 L -2 4.5 L 6.5 -4.5" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const Footer = ({ issued, credentialId, ink, muted, x = 60, y = 402 }: { issued?: string; credentialId?: string; ink: string; muted: string; x?: number; y?: number }) => (
  <g>
    {issued && (
      <>
        <text x={x} y={y} fontFamily={SANS} fontSize="8.5" letterSpacing="1.6" fill={muted}>ISSUED</text>
        <text x={x} y={y + 16} fontFamily={SANS} fontSize="12" fill={ink}>{issued}</text>
      </>
    )}
    {credentialId && (
      <>
        <text x={x + 130} y={y} fontFamily={SANS} fontSize="8.5" letterSpacing="1.6" fill={muted}>CREDENTIAL ID</text>
        <text x={x + 130} y={y + 16} fontFamily={MONO} fontSize="11.5" fill={ink}>{credentialId}</text>
      </>
    )}
    <text x={x} y={y + 40} fontFamily={SANS} fontSize="9" fill={muted}>Verifiable with the issuer using the credential ID. Awarded to Adil Munawar.</text>
  </g>
);

const MitBars = ({ red, dark }: { red: string; dark: string }) => (
  <>
    <rect x="0" y="0" width="7" height="30" fill={red} />
    <rect x="11" y="0" width="7" height="30" fill={red} />
    <rect x="22" y="0" width="7" height="18" fill={red} />
    <rect x="22" y="22" width="7" height="8" fill={red} />
    <rect x="33" y="0" width="7" height="30" fill={dark} />
  </>
);

/* Clean certificate used for MIT and EUSPA: white paper, one accent, clear hierarchy, no ornament. */
const CleanDocument = ({
  id, title, issued, credentialId, accent, deep, ink, muted, mark, org, orgSub, issuerShort, sealText,
}: CertificateDocumentProps & {
  id: string; accent: string; deep: string; ink: string; muted: string; mark: React.ReactNode; org: string; orgSub: string;
  issuerShort: string; sealText: string;
}) => {
  const lines = wrap(title, 34);
  const ty = lines.length > 1 ? 262 : 276;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f6f8fb" />
        </linearGradient>
        <path id={`${id}-arc`} d="M 0 25 a 25 25 0 1 1 0 -50 a 25 25 0 1 1 0 50" />
      </defs>
      <rect width="640" height="480" fill={`url(#${id}-paper)`} />
      <rect x="0" y="0" width="640" height="6" fill={accent} />
      <rect x="20" y="26" width="600" height="434" rx="6" fill="none" stroke="#e3e8ef" strokeWidth="1" />

      <g transform="translate(52 58)">{mark}</g>
      <text x="104" y="72" fontFamily={SANS} fontSize="15" fontWeight="700" fill={ink} letterSpacing="0.2">{org}</text>
      <text x="104" y="89" fontFamily={SANS} fontSize="10" fill={muted} letterSpacing="0.3">{orgSub}</text>
      <text x="588" y="72" textAnchor="end" fontFamily={SANS} fontSize="9" fontWeight="600" letterSpacing="2.2" fill={accent}>CERTIFICATE</text>
      <text x="588" y="87" textAnchor="end" fontFamily={SANS} fontSize="9" letterSpacing="2.2" fill={muted}>OF COMPLETION</text>
      <line x1="52" y1="114" x2="588" y2="114" stroke="#e3e8ef" strokeWidth="1" />

      <text x="52" y="156" fontFamily={SANS} fontSize="10" letterSpacing="2" fill={muted}>AWARDED TO</text>
      <text x="52" y="200" fontFamily={SERIF} fontSize="40" fill={ink}>Adil Munawar</text>
      <rect x="52" y="214" width="56" height="3" rx="1.5" fill={accent} />
      <text x="52" y={ty - 22} fontFamily={SANS} fontSize="10" letterSpacing="2" fill={muted}>FOR COMPLETING</text>
      {lines.map((line, i) => (
        <text key={line} x="52" y={ty + 4 + i * 30} fontFamily={SANS} fontSize="23" fontWeight="700" fill={deep} letterSpacing="-0.3">
          {line}
        </text>
      ))}

      <line x1="52" y1="372" x2="588" y2="372" stroke="#e3e8ef" strokeWidth="1" />
      {[
        ['ISSUED', issued ?? 'Completed', SANS],
        ['CREDENTIAL ID', credentialId ?? 'On record', MONO],
        ['ISSUER', issuerShort, SANS],
      ].map(([k, v, f], i) => (
        <g key={k} transform={`translate(${52 + i * 150} 398)`}>
          <text fontFamily={SANS} fontSize="10" letterSpacing="1.8" fill={muted}>{k}</text>
          <text y="22" fontFamily={f} fontSize={f === MONO ? 12.5 : 15} fontWeight={f === MONO ? 400 : 600} fill={ink}>{v.length > (f === MONO ? 15 : 16) ? v.slice(0, f === MONO ? 14 : 15) + '…' : v}</text>
        </g>
      ))}

      <g transform="translate(548 412)">
        <circle className="cd-rot rev" r="32" fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="1.4 3" />
        <circle r="27" fill="#ffffff" stroke={accent} strokeWidth="1.2" />
        <text fontFamily={SANS} fontSize="5.4" letterSpacing="1.4" fill={accent} fontWeight="600">
          <textPath href={`#${id}-arc`} startOffset="50%" textAnchor="middle">{sealText}</textPath>
        </text>
        <circle r="13" fill={accent} />
        <path d="M -5.5 0.5 L -1.8 4.2 L 5.8 -4" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
};

const MitDocument = (p: CertificateDocumentProps & { id: string }) => (
  <CleanDocument {...p} accent="#a31f34" deep="#1b1b1f" ink="#1b1b1f" muted="#6b6f78"
    mark={<g transform="scale(1.05)"><MitBars red="#a31f34" dark="#8a8b8c" /></g>}
    org="MIT Professional Education" orgSub="Massachusetts Institute of Technology"
    issuerShort="MIT" sealText="RECORD OF COMPLETION · MIT ·" />
);

const EuspaMark = () => (
  <g>
    <rect width="40" height="32" rx="5" fill="#0b2a6f" />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <circle key={i} cx={20 + Math.cos(a) * 10} cy={16 + Math.sin(a) * 10} r="1.5" fill="#f2c200" />;
    })}
  </g>
);

const EuspaDocument = (p: CertificateDocumentProps & { id: string }) => (
  <CleanDocument {...p} accent="#1a4fd8" deep="#0b2a6f" ink="#111a2e" muted="#5f6b84"
    mark={<EuspaMark />} org="EUSPA" orgSub="EU Agency for the Space Programme"
    issuerShort="EUSPA" sealText="EU SPACE PROGRAMME · EUSPA ·" />
);

const GoogleDocument = ({ id, title, issuer, issued, credentialId }: CertificateDocumentProps & { id: string }) => {
  const blue = '#1a73e8';
  const ink = '#202124';
  const muted = '#5f6368';
  const lines = wrap(title, 26);
  return (
    <>
      <defs>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f3f6fc" />
        </linearGradient>
        <pattern id={`${id}-dots`} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill={blue} fillOpacity="0.12" />
        </pattern>
        <PaperDefs id={id} ink={ink} accent={blue} />
      </defs>
      <Paper id={id} />
      <rect x="400" y="0" width="240" height="480" fill={`url(#${id}-dots)`} />
      <Rosette cx={534} cy={382} rx={46} ry={17} count={18} color={blue} opacity={0.16} width={0.45} />
      <rect x="0" y="0" width="160" height="8" fill="#4285f4" />
      <rect x="160" y="0" width="160" height="8" fill="#ea4335" />
      <rect x="320" y="0" width="160" height="8" fill="#fbbc04" />
      <rect x="480" y="0" width="160" height="8" fill="#34a853" />

      <text x="56" y="66" fontFamily={SANS} fontSize="10" letterSpacing="2.4" fill={muted} fontWeight="600">{issuer.toUpperCase()}</text>
      <text x="56" y="88" fontFamily={SANS} fontSize="13" fill={blue} fontWeight="600">Certificate of Completion</text>
      <Microtext x={56} y={104} width={330} text="GOOGLE CLOUD SKILLS BOOST" color={blue} />

      <text x="56" y="140" fontFamily={SANS} fontSize="11.5" fill={muted}>Awarded to</text>
      <text x="56" y="184" fontFamily={SANS} fontSize="36" fill={ink} fontWeight="700">Adil Munawar</text>
      <text x="56" y="226" fontFamily={SANS} fontSize="11.5" fill={muted}>for completing the course</text>
      {lines.map((line, i) => (
        <text key={line} x="56" y={264 + i * 36} fontFamily={SANS} fontSize="30" fill={blue} fontWeight="700">
          {line}
        </text>
      ))}
      <g transform={`translate(56 ${lines.length > 1 ? 326 : 290})`}>
        <rect x="0" y="0" width="118" height="24" rx="12" fill="#e8f0fe" />
        <text x="59" y="16" textAnchor="middle" fontFamily={SANS} fontSize="10.5" fill={blue} fontWeight="600">{/SOAR/i.test(title) ? 'Security · SOAR' : 'Google Cloud'}</text>
        <rect x="126" y="0" width="86" height="24" rx="12" fill="#e6f4ea" />
        <text x="169" y="16" textAnchor="middle" fontFamily={SANS} fontSize="10.5" fill="#137333" fontWeight="600">{/Developer/i.test(title) ? 'Developer' : 'Course'}</text>
      </g>

      <g transform="translate(534 382)">
        <path d="M0 -40 L34.6 -20 L34.6 20 L0 40 L-34.6 20 L-34.6 -20 Z" fill="none" stroke={blue} strokeWidth="2" strokeLinejoin="round" />
        <path d="M0 -28 L24.2 -14 L24.2 14 L0 28 L-24.2 14 L-24.2 -14 Z" fill={blue} fillOpacity="0.08" stroke={blue} strokeOpacity="0.5" strokeWidth="1" strokeLinejoin="round" />
        <path d="M -9 1 L -3 7 L 10 -7" fill="none" stroke={blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Footer issued={issued} credentialId={credentialId} ink={ink} muted={muted} x={56} />
      <Vignette id={id} />
    </>
  );
};

const ClassicDocument = ({ id, title, issuer, issued, credentialId }: CertificateDocumentProps & { id: string }) => {
  const navy = '#0b3d91';
  const ink = '#101828';
  const muted = '#5b6472';
  const lines = wrap(title, 32);
  return (
    <>
      <defs>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbfbf9" />
          <stop offset="1" stopColor="#eef1f6" />
        </linearGradient>
        <PaperDefs id={id} ink={ink} accent={navy} />
      </defs>
      <Paper id={id} />
      <rect x="0" y="0" width="640" height="10" fill={navy} />
      <rect x="26" y="30" width="588" height="424" fill="none" stroke={navy} strokeOpacity="0.25" strokeWidth="1" />
      <rect x="31" y="35" width="578" height="414" fill="none" stroke={navy} strokeOpacity="0.12" strokeWidth="0.6" />
      <Corners color={navy} inset={34} />
      <text x="60" y="74" fontFamily={SERIF} fontSize="15" letterSpacing="2" fill={navy} fontWeight="600">{issuer}</text>
      <text x="580" y="74" textAnchor="end" fontFamily={SANS} fontSize="9" letterSpacing="2.6" fill={muted}>CERTIFICATE OF COMPLETION</text>
      <line x1="60" y1="92" x2="580" y2="92" stroke={navy} strokeOpacity="0.35" strokeWidth="1" />
      <Microtext x={60} y={100} width={520} text={issuer.toUpperCase()} color={navy} />
      <GuillocheBand id={id} x={60} y={430} width={520} height={12} />
      <text x="60" y="150" fontFamily={SANS} fontSize="11.5" fill={muted}>This certifies that</text>
      <text x="60" y="196" fontFamily={SERIF} fontSize="38" fill={ink}>Adil Munawar</text>
      <line x1="60" y1="210" x2="330" y2="210" stroke={navy} strokeWidth="1.5" />
      <text x="60" y="244" fontFamily={SANS} fontSize="11.5" fill={muted}>has successfully completed</text>
      {lines.map((line, i) => (
        <text key={line} x="60" y={282 + i * 30} fontFamily={SERIF} fontSize="25" fill={navy} fontWeight="600">
          {line}
        </text>
      ))}
      <Seal id={id} cx={534} cy={382} ring={navy} core={navy} text="RECORD OF COMPLETION" />
      <Footer issued={issued} credentialId={credentialId} ink={ink} muted={muted} />
      <Vignette id={id} />
    </>
  );
};

export const CertificateDocument = (props: CertificateDocumentProps) => {
  const id = `cert-${slug(props.title)}`;
  const theme = themeFor(props.issuer);
  const Body = theme === 'mit' ? MitDocument : theme === 'euspa' ? EuspaDocument : theme === 'google' ? GoogleDocument : ClassicDocument;
  return (
    <svg viewBox="0 0 640 480" width="100%" height="100%" role="img" aria-label={`${props.title}, ${props.issuer}`} className="block">
      <Body id={id} {...props} />
      {/* foil sheen: a soft diagonal light that crosses the document every few seconds (CSS .cd-foil) */}
      <defs>
        <linearGradient id={`${id}-foil`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="cd-foil" d="M 0 0 L 110 0 L 10 480 L -100 480 Z" fill={`url(#${id}-foil)`} pointerEvents="none" />
    </svg>
  );
};
