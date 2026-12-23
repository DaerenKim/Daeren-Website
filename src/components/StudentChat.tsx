import { useEffect, useRef, useState } from "react";
import { Users } from "lucide-react";
import { CountUp, Reveal, useInView } from "@/components/motion";
import { cn } from "@/lib/utils";

/* Verbatim comments from official NUS student feedback reports (DSA1101 tutorials). */
const messages = [
  {
    sem: "AY24/25 Sem 2",
    text: "He goes beyond the normal TA role so that his students could understand better and improve: including additional notes, materials, and well–elaborated explanations",
  },
  {
    sem: "AY24/25 Sem 2",
    text: "Very good. I could tell that he is very passionate in this field.",
  },
  {
    sem: "AY24/25 Sem 2",
    text: "Explained concepts clearly and patiently, even when students were confused or needed multiple clarifications.",
  },
  {
    sem: "AY24/25 Sem 2",
    text: "Went the extra mile to provide students with learning materials. Extremely skilled at explaining concepts!",
  },
  {
    sem: "AY25/26 Sem 1",
    text: "Despite getting subpar grades, I still am so interested in the subject because of Daeren.",
  },
  {
    sem: "AY25/26 Sem 1",
    text: "The most helpful TA I’ve had this semester. He sends us past year papers and even suggested answers and also his own notes. goes above and beyond and you can tell he actually wants us to do well (can’t say the same for all other TAs)",
  },
  {
    sem: "AY25/26 Sem 1",
    text: "He is the best. He is very articulate and goes through the material very meticulously, making class very engaging and engrossing. He also provides us with lots of super helpful material and does his best to make time for consultation sessions. He could even be a lecturer.",
  },
  {
    sem: "AY25/26 Sem 1",
    text: "He is very patient and doesn’t make you feel bad for asking questions.\nAlso really appreciate that he sends us practice papers and his own summaries, you can tell he really wants us to do well.",
  },
  {
    sem: "AY25/26 Sem 1",
    text: "he is very good at breaking down a complex problem into something more understandable, and with every step he explains it clearly making sure he does not just quickly skip to the answer",
  },
  {
    sem: "AY26/27 Sem 1",
    text: "He's a responsible tutor. Compared with other tutors, he teaches the content so well, sometimes even clearer than the lecturer does, especially in the QQ plot part. On a side note, he tries to remember the name of every single student.",
  },
  {
    sem: "AY26/27 Sem 1",
    text: "He is able to break down difficult parts of the code and allow us to better understand its function. It allows students especially without a coding background to further understand and digest concepts that may prove to be difficult without help.",
  },
  {
    sem: "AY26/27 Sem 1",
    text: "He explains concepts clearly and easily, don't need to watch lecture, can just learn from him",
  },
];

const stats = [
  { value: "40", label: "Teaching award nominations" },
  { value: "4.7", label: "Overall effectiveness / 5 · dept avg 4.1" },
  { value: "3", label: "Semesters teaching DSA1101" },
];

// Soft per-sender avatar tints, cycled so neighbours look like different people.
const tints = [
  "bg-sky-500/15 text-sky-600 dark:text-sky-300",
  "bg-violet-500/15 text-violet-600 dark:text-violet-300",
  "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
  "bg-amber-500/15 text-amber-600 dark:text-amber-300",
  "bg-rose-500/15 text-rose-600 dark:text-rose-300",
];

const TYPING_MS = 650;
const GAP_MS = 350;

const StudentChat = () => {
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);

  // Play messages in one by one once the chat scrolls into view.
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(messages.length);
      return;
    }
    if (shown >= messages.length) {
      setTyping(false);
      return;
    }
    setTyping(true);
    const t = setTimeout(() => {
      setTyping(false);
      setShown((s) => s + 1);
    }, shown === 0 ? TYPING_MS : TYPING_MS + GAP_MS);
    return () => clearTimeout(t);
  }, [inView, shown]);

  // Keep the newest message in view inside the chat window (not the page).
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [shown, typing]);

  const done = shown >= messages.length;

  return (
    <div className="mt-24 md:mt-32 grid lg:grid-cols-[280px_1fr] gap-12 lg:gap-20">
      <div>
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-5">
            <span className="text-primary">(TA)</span> — From my students
          </p>
          <h3 className="font-display text-4xl md:text-5xl">
            In their own words<span className="text-primary">.</span>
          </h3>
          <p className="mt-5 text-muted-foreground leading-relaxed">
            Unedited comments from official NUS student feedback for my DSA1101 Introduction to
            Data Science tutorials.
          </p>
        </Reveal>

        <div className="mt-10 border-t">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 90} className="border-b py-5">
              <CountUp value={s.value} className="font-display block text-4xl tabular-nums" />
              <p className="mt-2 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
                {s.label}
              </p>
            </Reveal>
          ))}
        </div>
      </div>

      <Reveal>
        <div ref={ref} className="rounded-2xl border bg-background overflow-hidden shadow-sm">
          <div className="flex items-center gap-3 border-b px-5 py-4">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground">
              <Users className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold leading-tight">DSA1101 Tutorial Group</p>
              <p className="text-xs text-muted-foreground truncate">
                {typing ? "a student is typing…" : "Daeren, and 170+ students across 3 cohorts"}
              </p>
            </div>
            {!done && inView && (
              <button
                onClick={() => {
                  setShown(messages.length);
                  setTyping(false);
                }}
                className="ml-auto font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground hover:text-foreground transition-colors"
              >
                Show all
              </button>
            )}
          </div>

          <div
            ref={bodyRef}
            className="h-[560px] md:h-[620px] overflow-y-auto px-4 md:px-6 py-6 space-y-5"
          >
            <div className="flex justify-end">
              <div className="max-w-[80%]">
                <div className="rounded-2xl rounded-br-md bg-primary text-primary-foreground px-4 py-2.5 text-[15px] leading-relaxed">
                  What are my strengths as your TA? 🙂
                </div>
                <p className="mt-1.5 text-right text-[11px] text-muted-foreground">Daeren</p>
              </div>
            </div>

            {messages.slice(0, shown).map((m, i) => (
              <div key={i} className="chat-in flex items-end gap-2.5">
                <span
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold",
                    tints[i % tints.length]
                  )}
                  aria-hidden
                >
                  S
                </span>
                <div className="max-w-[85%] md:max-w-[75%]">
                  <p className="mb-1 ml-1 text-[11px] text-muted-foreground">
                    Anonymous student · <span className="font-mono">{m.sem}</span>
                  </p>
                  <div className="rounded-2xl rounded-bl-md bg-card border px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-line">
                    {m.text}
                  </div>
                </div>
              </div>
            ))}

            {typing && (
              <div className="chat-in flex items-end gap-2.5" aria-hidden>
                <span
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold",
                    tints[shown % tints.length]
                  )}
                >
                  S
                </span>
                <div className="rounded-2xl rounded-bl-md bg-card border px-4 py-3.5 flex gap-1">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground"
                      style={{ animationDelay: `${d * 150}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Reveal>
    </div>
  );
};

export default StudentChat;
