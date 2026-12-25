import { Fragment, type ReactNode } from "react";
import { Drone, Rover } from "@/components/icons";

const statement =
  "I started out building drones and rovers. Now I build the backends and AI that keep products flying. Mining engineer by degree, hackathon freak on weekends.";

/** Words that bring a small drawing with them. */
const drawings: Record<string, ReactNode> = { drones: <Drone />, "rovers.": <Rover /> };

/** Shows the text straight away when there is no JavaScript to draw the opening. */
const withoutScript =
  ".hstage>canvas{background:none!important}.hname{color:var(--ink)!important}.hline{opacity:1!important}.say i{transform:none!important}.hero{height:auto!important}.say{position:relative!important;margin:0!important}";

export function Hero() {
  return (
    <header className="hero" data-ground="light" data-el="hero">
      <noscript>
        <style>{withoutScript}</style>
      </noscript>
      <div className="hstage">
        <h1 className="hname">Meet Dhrutinandan</h1>
        <canvas
          className="fill"
          data-el="hero-canvas"
          role="img"
          aria-label="A faceless developer with glowing glasses and headphones round his neck, turning to follow the cursor"
        />
        <p className="hline" data-el="hero-line">
          Backend and AI engineer. I build the quiet systems that make a product feel instant.
        </p>
        <div className="grain" data-el="hero-grain" />
      </div>
      <div className="say" id="about">
        <div className="wrap">
          <p className="st">
            {statement.split(" ").map((word, i) => (
              <Fragment key={i}>
                <span>
                  <i>
                    {drawings[word]}
                    {word}
                  </i>
                </span>{" "}
              </Fragment>
            ))}
          </p>
        </div>
      </div>
    </header>
  );
}
