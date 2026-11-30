export function Kpis() {
  return (
    <div className="grid k">
      <div className="card s">Revenue<div className="big">€48 200</div>+12% this month</div>
      <div className="card"><span className="muted">New customers</span><div className="big">312</div><span className="up">▲ 8%</span></div>
      <div className="card"><span className="muted">Orders</span><div className="big">1 094</div><span className="up">▲ 3%</span></div>
    </div>
  );
}

const SALES = [["Jun", 55], ["Jul", 72], ["Aug", 64], ["Sep", 90], ["Oct", 81], ["Nov", 118]] as const;

export function BarChart() {
  return (
    <div className="card">
      <h3>Sales per month</h3>
      <svg viewBox="0 0 300 150" role="img" aria-label="Example bar chart">
        {SALES.map(([month, h], i) => (
          <g key={month}>
            <rect x={12 + i * 48} y={128 - h} width="32" height={h} rx="3" style={{ fill: i === 5 ? "var(--acc)" : "var(--sec)" }} />
            <text x={28 + i * 48} y="144" textAnchor="middle" fontSize="11" style={{ fill: "var(--text)" }}>{month}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

const CHANNELS = [
  { label: "Web", value: 60, offset: 0, colour: "var(--sec)" },
  { label: "Store", value: 30, offset: -60, colour: "var(--muted)" },
  { label: "Other", value: 10, offset: -90, colour: "var(--acc)" },
];

export function DonutChart() {
  return (
    <div className="card">
      <h3>Sales by channel</h3>
      <svg viewBox="0 0 300 150" role="img" aria-label="Example donut: web 60, store 30, other 10 percent">
        <g transform="rotate(-90 75 75)" fill="none" strokeWidth="26">
          {CHANNELS.map((c) => (
            <circle key={c.label} cx="75" cy="75" r="55" pathLength={100} style={{ stroke: c.colour }} strokeDasharray={`${c.value} ${100 - c.value}`} strokeDashoffset={c.offset} />
          ))}
        </g>
        <g fontSize="13">
          {CHANNELS.map((c, i) => (
            <g key={c.label}>
              <rect x="165" y={42 + i * 27} width="12" height="12" style={{ fill: c.colour }} />
              <text x="185" y={53 + i * 27} style={{ fill: "var(--text)" }}>{c.label} {c.value}%</text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

export function OrdersTable() {
  return (
    <div className="card">
      <h3>Latest orders</h3>
      <table>
        <thead><tr><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>Nordic AB</td><td>€1 200</td><td><span className="tag">New</span></td></tr>
          <tr><td>Lund Studio</td><td>€860</td><td>Paid</td></tr>
          <tr><td>Fika &amp; Co</td><td>€430</td><td>Paid</td></tr>
        </tbody>
      </table>
    </div>
  );
}

export function Priorities() {
  return (
    <div className="card">
      <h3>Top priorities</h3>
      <ol><li>Follow up on new leads</li><li>Update the price list</li><li>Plan the spring campaign</li><li>Review the budget</li></ol>
    </div>
  );
}

export function Business() {
  return (
    <>
      <h3>Monthly overview</h3>
      <Kpis />
      <div className="grid two"><BarChart /><DonutChart /></div>
      <div className="grid two"><OrdersTable /><Priorities /></div>
    </>
  );
}

export function Landscape() {
  return (
    <div className="img">
      <svg viewBox="0 0 640 260" role="img" aria-label="Illustration of hills and a lake">
        <rect width="640" height="260" style={{ fill: "var(--card)" }} />
        <circle cx="500" cy="70" r="34" style={{ fill: "var(--acc)" }} />
        <path d="M0 190L160 80L300 180L430 110L640 200V260H0Z" style={{ fill: "var(--sec)" }} />
        <path d="M0 205H640V260H0Z" style={{ fill: "var(--muted)" }} />
      </svg>
    </div>
  );
}

export const Quote = () => <blockquote>“If everything is highlighted, nothing is.”</blockquote>;

const INTRO = "Long text is where a palette is really tested. Colours that look exciting in a small swatch can feel tiring after three paragraphs, so read this slowly and notice how your eyes feel.";

export function TextSection() {
  return (<><h2>A slow morning by the lake</h2><p>{INTRO}</p></>);
}

export function Blog() {
  return (
    <article>
      <span className="tag">Journal</span>
      <h2>A slow morning by the lake</h2>
      <p className="muted">By Alex · 5 min read</p>
      <Landscape />
      <p>{INTRO}</p>
      <p>The background should stay calm and the text should be easy to separate from it. Links, like <a href="#blog">this example link</a>, need to stand out without shouting.</p>
      <hr />
      <h3>Small details</h3>
      <p>Dividers, quotes and captions are good places for the accent colour. Use it sparingly and the reader will know where to look.</p>
      <Quote />
      <div className="img">
        <svg viewBox="0 0 640 160" role="img" aria-label="Abstract illustration">
          <rect width="640" height="160" style={{ fill: "var(--sec)" }} />
          <circle cx="180" cy="90" r="55" style={{ fill: "var(--bg)" }} />
          <rect x="300" y="35" width="95" height="95" rx="12" style={{ fill: "var(--muted)" }} />
          <path d="M500 30L565 130H435Z" style={{ fill: "var(--acc)" }} />
        </svg>
      </div>
      <p className="muted">Caption: a second image to break up the text.</p>
      <button className="cta">Subscribe</button>
    </article>
  );
}

const EVENTS: Record<number, [string, string]> = {
  3: ["Meeting", ""], 9: ["Deadline", "a"], 13: ["Lucia", ""], 17: ["Review", ""], 24: ["Julafton", "a"],
};

export function Calendar() {
  return (
    <div className="cal">
      {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <b key={d}>{d}</b>)}
      <span />
      {Array.from({ length: 31 }, (_, i) => {
        const day = i + 1;
        const event = EVENTS[day];
        return (
          <div key={day} className={day === 1 ? "day today" : "day"}>
            {day}
            {event && <span className={`ev ${event[1]}`}>{event[0]}</span>}
          </div>
        );
      })}
    </div>
  );
}

export function Todo() {
  return (
    <div className="card">
      <h3>To do</h3>
      <label className="todo"><input type="checkbox" defaultChecked /> Book the room</label>
      <label className="todo"><input type="checkbox" /> Send invitations</label>
      <label className="todo"><input type="checkbox" /> Buy supplies</label>
    </div>
  );
}

export function Notes({ text = "Write here." }: { text?: string }) {
  return (<><h3>Notes</h3><textarea className="note" aria-label="Notes" defaultValue={text} /></>);
}

export function Planner() {
  return (
    <>
      <h3>December 2026</h3>
      <div className="plan">
        <Calendar />
        <div>
          <div style={{ marginBottom: 12 }}><Todo /></div>
          <Notes text={"Ideas for the week:\n- Finish the draft\n- Call Sam on Thursday\nTry typing here."} />
          <p><button className="cta">+ Add event</button></p>
        </div>
      </div>
    </>
  );
}
