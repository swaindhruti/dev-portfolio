"use client";

import { useId, useState, type SubmitEvent } from "react";
import { Arrow } from "@/components/icons";
import { EMAIL, socials } from "@/data/links";

const topics = [
  { label: "A role", subject: "A role" },
  { label: "Freelance build", subject: "Freelance build" },
  { label: "UI/UX design", subject: "UI/UX design" },
  { label: "Just saying hi", subject: "Hello" },
];

/** Writes the message into the visitor's own email app; nothing is sent from the site. */
export function ContactForm() {
  const [topic, setTopic] = useState(1);
  const id = useId();

  function send(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name"));
    const subject = `${topics[topic].subject} from ${name}`;
    const body = `${data.get("message")}\n\n${name}\n${data.get("email")}`;
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="form" onSubmit={send}>
      <h1 className="st">Tell me what you are building</h1>
      <fieldset>
        <legend>What is it about?</legend>
        <div className="pills">
          {topics.map(({ label }, i) => (
            <button
              key={label}
              type="button"
              className={topic === i ? "on" : undefined}
              aria-pressed={topic === i}
              onClick={() => setTopic(i)}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="two">
        <div>
          <label htmlFor={`${id}-name`}>Your name</label>
          <input id={`${id}-name`} name="name" autoComplete="name" required />
        </div>
        <div>
          <label htmlFor={`${id}-email`}>Your email</label>
          <input id={`${id}-email`} name="email" type="email" autoComplete="email" required />
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-message`}>Message</label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={3}
          placeholder="What it does, who it is for, and when you need it"
          required
        />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 24px", alignItems: "center" }}>
        <button className="btn" type="submit">
          <b>Send message</b>
          <i>
            <Arrow />
          </i>
        </button>
        <p style={{ fontSize: 16, color: "var(--mute)" }}>Opens in your email app, ready to send.</p>
      </div>
      <div className="links">
        <a className="tl" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        {socials.map((link) => (
          <a key={link.href} className="tl" href={link.href}>
            {link.label}
          </a>
        ))}
      </div>
    </form>
  );
}
