/* Hand-built SVG/HTML diagrams used inside chapter notes. Colors come from CSS variables in globals.css. */

export function BuildingBlocks() {
  const blocks = [
    { need: "Store data and find it again later", block: "Database", eg: "orders, user profiles" },
    { need: "Remember an expensive result to speed up reads", block: "Cache", eg: "computed product price" },
    { need: "Search by keyword or filter many ways", block: "Search index", eg: "“red shoes under $50”" },
    { need: "React to events as they happen", block: "Stream processing", eg: "live “trending now”" },
    { need: "Periodically crunch lots of accumulated data", block: "Batch processing", eg: "nightly recommendations" },
  ];
  return (
    <figure className="diagram">
      <div className="bb-grid">
        {blocks.map((b) => (
          <div className="bb-row" key={b.block}>
            <div className="bb-need">{b.need}</div>
            <div className="bb-arrow" aria-hidden>→</div>
            <div className="bb-block">
              <strong>{b.block}</strong>
              <span>{b.eg}</span>
            </div>
          </div>
        ))}
      </div>
      <figcaption>Need → building block (examples are mine)</figcaption>
    </figure>
  );
}

export function StatelessFlow() {
  return (
    <figure className="diagram">
      <svg viewBox="0 0 640 220" role="img" aria-label="Client sends requests to any of several stateless app servers; state lives in the client or the database">
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="svg-arrowhead" />
          </marker>
        </defs>
        <rect x="10" y="80" width="130" height="60" rx="10" className="svg-box accent" />
        <text x="75" y="106" className="svg-label">Client</text>
        <text x="75" y="124" className="svg-sub">holds token / cookie</text>

        {[30, 95, 160].map((y, i) => (
          <g key={y}>
            <rect x="250" y={y} width="140" height="44" rx="10" className="svg-box" />
            <text x="320" y={y + 27} className="svg-label">App server {i + 1}</text>
            <line x1="140" y1="110" x2="248" y2={y + 22} className="svg-line" markerEnd="url(#arr)" />
            <line x1="390" y1={y + 22} x2="488" y2="110" className="svg-line" markerEnd="url(#arr)" />
          </g>
        ))}
        <text x="320" y="218" className="svg-sub">forgets each request after replying</text>

        <rect x="490" y="80" width="140" height="60" rx="10" className="svg-box accent2" />
        <text x="560" y="106" className="svg-label">Data infra</text>
        <text x="560" y="124" className="svg-sub">DB · cache · queue</text>
      </svg>
      <figcaption>Any server can take any request, because the state isn&apos;t kept on the servers</figcaption>
    </figure>
  );
}

export function OpVsAnalytical() {
  return (
    <figure className="diagram">
      <svg viewBox="0 0 660 230" role="img" aria-label="Users interact with backend services and operational database; data is copied into a separate read-only analytical system used by analysts and data scientists">
        <defs>
          <marker id="arr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="svg-arrowhead" />
          </marker>
        </defs>
        <rect x="5" y="20" width="310" height="190" rx="14" className="svg-zone" />
        <text x="160" y="44" className="svg-zone-label">OPERATIONAL</text>
        <rect x="25" y="70" width="110" height="50" rx="10" className="svg-box" />
        <text x="80" y="100" className="svg-label">Users</text>
        <rect x="185" y="70" width="110" height="50" rx="10" className="svg-box" />
        <text x="240" y="93" className="svg-label">Backend</text>
        <text x="240" y="110" className="svg-sub">services</text>
        <rect x="185" y="145" width="110" height="50" rx="10" className="svg-box accent" />
        <text x="240" y="168" className="svg-label">Operational</text>
        <text x="240" y="185" className="svg-sub">DB (read+write)</text>
        <line x1="135" y1="95" x2="183" y2="95" className="svg-line" markerEnd="url(#arr2)" markerStart="url(#arr2)" />
        <line x1="240" y1="120" x2="240" y2="143" className="svg-line" markerEnd="url(#arr2)" markerStart="url(#arr2)" />

        <line x1="297" y1="170" x2="383" y2="170" className="svg-line dashed" markerEnd="url(#arr2)" />
        <text x="340" y="160" className="svg-sub">copy</text>

        <rect x="345" y="20" width="310" height="190" rx="14" className="svg-zone alt" />
        <text x="500" y="44" className="svg-zone-label">ANALYTICAL</text>
        <rect x="385" y="145" width="120" height="50" rx="10" className="svg-box accent2" />
        <text x="445" y="168" className="svg-label">Analytical</text>
        <text x="445" y="185" className="svg-sub">store (read-only)</text>
        <rect x="530" y="70" width="110" height="50" rx="10" className="svg-box" />
        <text x="585" y="93" className="svg-label">Analysts</text>
        <text x="585" y="110" className="svg-sub">BI reports</text>
        <rect x="530" y="145" width="110" height="50" rx="10" className="svg-box" />
        <text x="585" y="168" className="svg-label">Data</text>
        <text x="585" y="185" className="svg-sub">scientists · ML</text>
        <line x1="505" y1="160" x2="528" y2="100" className="svg-line" markerEnd="url(#arr2)" />
        <line x1="505" y1="170" x2="528" y2="170" className="svg-line" markerEnd="url(#arr2)" />
      </svg>
      <figcaption>Data engineers build and own the copy step in the middle</figcaption>
    </figure>
  );
}

export function OltpVsOlap() {
  return (
    <figure className="diagram">
      <div className="compare">
        <div className="compare-col">
          <h4>OLTP · online transaction processing</h4>
          <ul>
            <li><b>Reads:</b> a few records looked up by key (a <i>point query</i>)</li>
            <li><b>Writes:</b> insert / update / delete from user input</li>
            <li><b>Feel:</b> interactive, low latency</li>
          </ul>
          <code>SELECT status FROM orders WHERE id = 1234;</code>
        </div>
        <div className="compare-col alt">
          <h4>OLAP · online analytical processing</h4>
          <ul>
            <li><b>Reads:</b> scan huge numbers of records</li>
            <li><b>Returns:</b> aggregates (count, sum, average), not rows</li>
            <li><b>Used for:</b> BI reports that guide decisions</li>
          </ul>
          <code>SELECT store, SUM(amount) FROM sales GROUP BY store;</code>
        </div>
      </div>
      <figcaption>Same database technology can serve both, but the access patterns are very different</figcaption>
    </figure>
  );
}

export function EtlPipeline() {
  const sources = [
    { app: "E-commerce site", db: "Sales DB" },
    { app: "Stock-keeping app", db: "Inventory DB" },
    { app: "Route planner", db: "Geo DB" },
  ];
  return (
    <figure className="diagram">
      <div className="etl">
        <div className="etl-zone op">
          <div className="etl-label">Operational systems (OLTP), one DB each</div>
          <div className="etl-sources">
            {sources.map((s) => (
              <div key={s.db} className="etl-src"><b>{s.db}</b><span>{s.app}</span></div>
            ))}
          </div>
        </div>
        <div className="etl-steps">
          <span>Extract<small>dump or stream</small></span>
          <span>Transform<small>clean, reshape</small></span>
          <span>Load</span>
        </div>
        <div className="etl-zone an">
          <div className="etl-label">Analytical system</div>
          <div className="etl-dw"><b>Data warehouse</b><span>read-only copy of all sources, queried by analysts</span></div>
        </div>
      </div>
      <figcaption>ETL into a warehouse. In ELT, data is loaded first and transformed inside the warehouse.</figcaption>
    </figure>
  );
}

export function SorVsDerived() {
  return (
    <figure className="diagram">
      <div className="sor">
        <div className="sor-src"><b>System of record</b><span>written first · authoritative · wins conflicts</span><em>e.g. orders table</em></div>
        <div className="sor-arrow" aria-hidden>derive →</div>
        <div className="sor-derived">
          {["Cache", "Search index", "Materialized view", "Data warehouse", "Trained ML model"].map((d) => (
            <div key={d}>{d}</div>
          ))}
          <span>Derived: redundant, rebuildable from the source</span>
        </div>
      </div>
      <figcaption>Same database product can play either role. It depends on how you use it.</figcaption>
    </figure>
  );
}

export function BuildRunSpectrum() {
  const pts = [
    { who: "In-house software, in-house operations", eg: "your application code" },
    { who: "Off-the-shelf software, in-house operations", eg: "Postgres/MySQL you install on your servers or a cloud VM (IaaS)" },
    { who: "Off-the-shelf software, outsourced operations", eg: "cloud service / SaaS" },
  ];
  return (
    <figure className="diagram">
      <div className="spectrum">
        {pts.map((p) => (
          <div key={p.who} className="spec-pt"><b>{p.who}</b><span>{p.eg}</span></div>
        ))}
      </div>
      <div className="spec-axis"><span>More control · bigger investment</span><span>Less control · smaller investment</span></div>
      <figcaption>Who builds it, and who runs it</figcaption>
    </figure>
  );
}

export const diagramComponents = { BuildingBlocks, StatelessFlow, OpVsAnalytical, OltpVsOlap, EtlPipeline, SorVsDerived, BuildRunSpectrum };
