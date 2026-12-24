import Image from "next/image";
import Link from "next/link";
import { type ReactNode } from "react";
import { ArbotsStage } from "../components/ArbotsStage";

const pilotMail = "mailto:team@arix.pk?subject=VBot%20pilot%20home";

const devices = [
  { id: "camera", name: "Room camera", job: "Watches over the whole room", status: "First half of 2027" },
  { id: "vitals", name: "Vitals Kit", job: "Blood pressure, oxygen, temperature", status: "Second half of 2027" },
  { id: "vbot", name: "VBot", job: "She talks, it listens", status: "Early prototype", live: true },
  { id: "imed", name: "iMed pill dispenser", job: "Gives the right dose on time", status: "Second half of 2027" },
  { id: "phone", name: "Family app", job: "The whole picture, anywhere", status: "Working today", live: true },
  { id: "next", name: "The next device", job: "Connects the same way", status: "Later" },
];

const screens = [
  { src: "home", title: "How she is", text: "The first thing you see is whether she is fine and what needs you.", alt: "Family app home screen: Ammi is doing fine, with six things that need attention and a live view of her room" },
  { src: "doses", title: "Her day as it happens", text: "Every dose, talk, rest and walk, with the time and what she said.", alt: "Family app timeline of the day, with medicines marked taken, missed and due" },
  { src: "talks", title: "What she talked about", text: "Her mood and the few things worth knowing, like a knee that hurts twice in a day.", alt: "Family app talks screen: her mood this week and the moments worth knowing" },
  { src: "talking", title: "A call she can’t miss", text: "You speak through VBot. She doesn’t pick up, tap or charge anything.", alt: "Family app call screen: talking to Ammi through VBot" },
];

const stages = [
  { when: "December 2026", name: "Early prototype", shows: "VBot", text: "The AI runs in our cloud and is moving onto the first prototype robot.", now: true },
  { when: "January to June 2027", name: "Our own hardware", shows: "VBot and the room camera", text: "Custom electronics, our own enclosure and the room camera. Five engineering units." },
  { when: "July to December 2027", name: "Devices and pilot", shows: "The iMed pill dispenser and the Vitals Kit", text: "The iMed pill dispenser and the Vitals Kit, then a clinically reviewed pilot in five homes." },
  { when: "2028 to 2030", name: "Launch", shows: "VBot with every care device and the family app", text: "Pakistan in 2028, then the Gulf, then the US and the UK." },
];

const greetings = [
  { lang: "en", text: "Good morning", today: true },
  { lang: "ur", text: "صبح بخیر", knee: "صبح بخیر، امینہ۔ آج آپ کا گھٹنا کیسا ہے؟", today: true },
  { lang: "ar", text: "صباح الخير", knee: "صباح الخير يا أمينة. كيف حال ركبتك اليوم؟" },
  { lang: "es", text: "Buenos días", knee: "Buenos días, Amina. ¿Cómo está su rodilla hoy?" },
  { lang: "hi", text: "सुप्रभात", knee: "सुप्रभात, अमीना। आज आपका घुटना कैसा है?" },
  { lang: "tr", text: "Günaydın", knee: "Günaydın Amina. Diziniz bugün nasıl?" },
  { lang: "zh", text: "早上好", knee: "早上好，阿米娜。您的膝盖今天怎么样？" },
  { lang: "fr", text: "Bonjour", knee: "Bonjour Amina. Comment va votre genou aujourd’hui ?" },
  { lang: "bn", text: "সুপ্রভাত", knee: "সুপ্রভাত, আমিনা। আজ আপনার হাঁটু কেমন আছে?" },
  { lang: "de", text: "Guten Morgen", knee: "Guten Morgen, Amina. Wie geht es Ihrem Knie heute?" },
  { lang: "id", text: "Selamat pagi", knee: "Selamat pagi, Amina. Bagaimana lutut Anda hari ini?" },
];

const facts = [
  { figure: "1 in 6", text: "people will be 60 or older by 2030", source: "WHO, Ageing and health", href: "https://www.who.int/news-room/fact-sheets/detail/ageing-and-health" },
  { figure: "842,000", text: "people died from falls in 2023, and 71% of them were 60 or older", source: "WHO, Falls", href: "https://www.who.int/news-room/fact-sheets/detail/falls" },
  { figure: "11.1 million", text: "health workers the world will be short of by 2030", source: "WHO, health workforce", href: "https://www.who.int/news/item/19-10-2026-one-in-four-doctors-nearing-retirement-age-as-who-warns-of-global-health-workforce-gap" },
];

function AppEvent({ title, status, tone, detail }: { title: string; status: string; tone: "ok" | "calm"; detail: string }) {
  return (
    <div className="ab-event">
      <span className="ab-event-from">On the family’s phones</span>
      <p><strong>{title}</strong><em data-tone={tone}>{status}</em></p>
      <p>{detail}</p>
    </div>
  );
}

function Moment({ id, time, title, tallness, children }: { id?: string; time: string; title: string; tallness?: string; children: ReactNode }) {
  return (
    <section className={`ab-beat ${tallness ?? ""}`} data-beat id={id}>
      <div className="ab-beat-inner">
        <div className="ab-beat-copy">
          <h2><time>{time}</time>{title}</h2>
          {children}
        </div>
      </div>
    </section>
  );
}

export default function ArbotsPage() {
  return (
    <main className="ab-main">
      <ArbotsStage>
        <section className="ab-beat ab-hero" data-beat>
          <div className="ab-beat-inner">
            <div className="ab-hero-copy">
              <h1>Care that stays when you can’t.</h1>
              <p>ARbots is building the home care platform for an aging world. VBot, our AI companion, lives in your parent’s room. Care devices connect around it, and one family app keeps you close from anywhere.</p>
              <div className="ab-actions">
                <a className="ab-button" href="#pilot">Join the pilot</a>
                <a className="ab-link" href="#day">See a day with VBot</a>
              </div>
              <p className="ab-stage-note">VBot is an early prototype. These scenes show the product we are building.</p>
            </div>
          </div>
        </section>

        <section className="ab-beat" data-beat>
          <div className="ab-beat-inner">
            <div className="ab-beat-copy">
              <h2 className="ab-display">Our parents need care. Life keeps us away.</h2>
              <p>Amina is 76 and lives alone. Her son works in another country. Her daughter works long hours. Did she take her medicines? Is she alright right now? They don’t know.</p>
              <p>An attendant costs too much. A camera needs someone watching it. A pendant only helps if she wears it and presses it.</p>
            </div>
          </div>
        </section>

        <Moment id="day" time="08:30" title="Her medicine, on time">
          <blockquote><p>Time for your Metformin, Amina. One tablet with water. Have you taken it?</p></blockquote>
          <p className="ab-reply">“Yes, just now.”</p>
          <p>VBot shows the pill on its face, waits for her answer and writes it down. Reminders still ring when the internet is out.</p>
          <AppEvent title="Metformin 500 mg" status="Taken" tone="ok" detail="She confirmed it out loud at 08:41" />
        </Moment>

        <Moment time="09:12" title="Company, every day">
          <blockquote><p>Good morning, Amina. How is your knee today?</p></blockquote>
          <ul className="ab-tongues" aria-hidden="true">
            {greetings.filter((greeting) => greeting.lang !== "en").map((greeting) => (
              <li key={greeting.lang} lang={greeting.lang} dir={greeting.lang === "ur" || greeting.lang === "ar" ? "rtl" : undefined}>{greeting.knee}</li>
            ))}
          </ul>
          <p>VBot speaks 10+ languages and switches the moment she does. It starts the conversation, remembers yesterday’s, and tells the family when something needs attention.</p>
          <AppEvent title="Talked for 6 minutes" status="Good mood" tone="calm" detail="Her knee still hurts a little." />
        </Moment>

        <Moment time="14:41" title="A fall, and 15 seconds" tallness="is-tall">
          <blockquote><p>Amina, are you alright?</p></blockquote>
          <p>The camera sees what looks like a fall. VBot asks her before it alarms anyone. If she says she is fine, it ends there.</p>
          <p>If she asks for help, or 15 seconds pass in silence, every phone in the family rings at once.</p>
          <div className="ab-ringing">
            <Image src="/arbots/app/ring.webp" unoptimized width={370} height={824} alt="Family app emergency screen: Ammi may have fallen. Living room, 14:41, she didn’t answer V." />
            <Image src="/arbots/app/ring.webp" unoptimized width={370} height={824} alt="" />
          </div>
        </Moment>

        <section className="ab-beat is-tall ab-platform" data-beat id="platform">
          <div className="ab-beat-inner">
            <div className="ab-platform-copy">
              <h2 className="ab-display">One platform, wired into daily life</h2>
              <p>VBot sits at the center. Every care device connects to it, and every signal reaches one family app. Amina needs nothing but her voice.</p>
            </div>
            <ul className="ab-devices">
              {devices.map((device) => (
                <li key={device.id} data-device={device.id}>
                  <strong>{device.name}</strong>
                  <span>{device.job}</span>
                  <em data-live={device.live}>{device.status}</em>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </ArbotsStage>

      <section className="ab-paper ab-family" id="app">
        <div className="ab-shell">
          <div className="ab-head">
            <h2 className="ab-display">The whole family, in one app</h2>
            <p>Sons, daughters and caregivers see the same picture and share the work. Only the family and the people they choose can see it, and photos and fall clips are deleted after 30 days.</p>
          </div>
          <ul className="ab-screens" tabIndex={0} aria-label="Screens from the family app">
            {screens.map((screen) => (
              <li key={screen.src}>
                <div className="ab-phone"><Image src={`/arbots/app/${screen.src}.webp`} unoptimized width={370} height={824} alt={screen.alt} /></div>
                <h3>{screen.title}</h3>
                <p>{screen.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ab-paper ab-progress" id="progress">
        <div className="ab-shell">
          <div className="ab-head">
            <h2 className="ab-display">Where we are today</h2>
            <p>VBot is an early prototype. Its AI already runs around the clock in our cloud, with 32 features tested end to end against a simulated robot. Our own hardware comes next.</p>
          </div>
          <ol className="ab-stages">
            {stages.map((stage, index) => (
              <li key={stage.name} data-now={stage.now}>
                <Image src={`/arbots/stage-${index + 1}.webp`} width={1020} height={450} sizes="(max-width: 760px) 90vw, 25vw" alt={stage.shows} />
                <span>{stage.when}</span>
                <h3>{stage.name}{stage.now && <em>We are here</em>}</h3>
                <p>{stage.text}</p>
              </li>
            ))}
          </ol>
          <p className="ab-fine">Dates are estimates and will move with what testing teaches us. ARbots placed in the top 15 among 300+ startups across Pakistan at the Bahria University Startup Competition 2026.</p>
        </div>
      </section>

      <section className="ab-vision" id="vision">
        <div className="ab-shell">
          <div className="ab-head">
            <h2 className="ab-display">Any elder, in any home, can just talk</h2>
            <p>That is the end goal: home care infrastructure for an aging world. Every device on one platform, in every language. We start in Pakistan, then go wherever families live apart from the people who raised them.</p>
          </div>
          <ul className="ab-greetings" aria-label="Good morning, in the languages we speak today and some we are working toward">
            {greetings.map((greeting) => <li key={greeting.lang} lang={greeting.lang} data-today={greeting.today}>{greeting.text}</li>)}
          </ul>
          <p className="ab-fine">VBot speaks English and Urdu today. We are working toward more than ten languages.</p>
          <dl className="ab-facts">
            {facts.map((fact) => (
              <div key={fact.figure}>
                <dt>{fact.figure}</dt>
                <dd>{fact.text}<a href={fact.href} target="_blank" rel="noreferrer">{fact.source}</a></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="ab-pilot" id="pilot">
        <Image src="/arbots/vbot-evening.webp" alt="" fill sizes="100vw" />
        <div className="ab-shell">
          <h2 className="ab-display">Five homes will have VBot first</h2>
          <p>Our pilot is planned for the second half of 2027 and will be reviewed by clinicians. If one of those homes should be your parent’s, write to us. We also want to hear from clinicians, care partners and investors.</p>
          <div className="ab-actions">
            <a className="ab-button" href={pilotMail}>Email team@arix.pk</a>
            <Link className="ab-link" href="/arbots/survey">Answer ten questions instead</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
