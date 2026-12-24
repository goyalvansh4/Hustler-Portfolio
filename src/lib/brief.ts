/* A project enquiry in three taps. Each answer adds one sentence, so the email
   reads like a person wrote it. */

export const QUESTIONS = [
  {
    id: "need",
    ask: "What do you need?",
    options: [
      { label: "Web app", says: "I need a web app." },
      { label: "Online store", says: "I need an online store." },
      { label: "Website", says: "I need a website." },
      { label: "API or backend", says: "I need help with an API or backend." },
    ],
  },
  {
    id: "state",
    ask: "Where is it now?",
    options: [
      { label: "Just an idea", says: "It’s only an idea so far." },
      { label: "Designs ready", says: "The designs are ready." },
      { label: "Already live", says: "It’s already live and needs work." },
    ],
  },
  {
    id: "time",
    ask: "When do we start?",
    options: [
      { label: "This month", says: "I’d like to start this month." },
      { label: "Next few months", says: "I’d like to start in the next few months." },
      { label: "No rush", says: "There’s no rush." },
    ],
  },
] as const;

/** Index of the chosen option per question; undefined until answered. */
export type Answers = (number | undefined)[];

export const sentences = (answers: Answers) => QUESTIONS.map((q, i) => (answers[i] === undefined ? null : q.options[answers[i]].says));

export const briefText = (answers: Answers) => ["Hi Vansh,", sentences(answers).filter(Boolean).join(" ")].filter(Boolean).join("\n\n");

export const briefMailto = (email: string, answers: Answers) => {
  const need = answers[0] === undefined ? "Project enquiry" : `Project enquiry: ${QUESTIONS[0].options[answers[0]].label}`;
  return `mailto:${email}?subject=${encodeURIComponent(need)}&body=${encodeURIComponent(`${briefText(answers)}\n\n`)}`;
};

/** Cal.com fills its "additional notes" field from ?notes=. */
export const briefCallUrl = (callUrl: string, answers: Answers) => {
  const text = sentences(answers).filter(Boolean).join(" ");
  return text ? `${callUrl}?notes=${encodeURIComponent(text)}` : callUrl;
};
