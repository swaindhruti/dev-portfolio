import Image from "next/image";
import type { CSSProperties } from "react";
import { Glasses } from "@/components/icons";
import type { Project } from "@/data/projects";

/**
 * Stacked slices give the base and the lid their thickness: [depth, inset]. The laptop is 1000px wide, so
 * these are close to a real MacBook. The lowest slices step inwards for its rounded underside.
 */
const baseSlices = [
  [-18, 9],
  [-16, 5],
  [-14, 2.5],
  [-12, 1],
  [-10, 0],
  [-8, 0],
  [-6, 0],
  [-4, 0],
  [-2, 0],
];
const lidSlices = [-1.5, -3, -4.5, -6];

const slice = ([z, inset]: number[], i: number) =>
  ({ transform: `translateZ(${z}px)`, inset, "--z": i }) as CSSProperties;

export function Laptop({ projects }: { projects: Project[] }) {
  return (
    <div className="lap" aria-hidden="true">
      <div className="floor" />
      <div className="mac" data-el="mac">
        {baseSlices.map((s, i) => (
          <i key={s[0]} className="sl" style={slice(s, i)} />
        ))}
        <div className="deck">
          {/* Loaded early but quietly: a refresh part-way down the page starts with the laptop on screen. */}
          <Image
            src="/images/deck.webp"
            alt=""
            width={2400}
            height={1699}
            sizes="(max-width: 1180px) 100vw, 1000px"
            loading="eager"
            fetchPriority="low"
          />
          <span className="shade" />
          <span className="spill" />
        </div>
        <div className="lid" data-el="lid">
          {lidSlices.map((z) => (
            <i key={z} className="ls" style={{ transform: `translateZ(${z}px)` }} />
          ))}
          <div className="lback">
            <Glasses width={150} height={116} />
          </div>
          <div className="face">
            <div className="scr">
              <div className="view">
                <div className="wall gr">
                  <Glasses width={150} height={116} />
                  <div className="grain" />
                </div>
                {projects.map(({ name, feature }) => (
                  <div key={name} className="shot">
                    {feature ? (
                      <div className="win">
                        <Image {...feature.screen} alt="" sizes="(max-width: 1180px) 100vw, 926px" />
                      </div>
                    ) : null}
                  </div>
                ))}
                <canvas data-el="pixels" />
              </div>
            </div>
            <div className="notch" />
            <div className="sheen" />
          </div>
        </div>
      </div>
    </div>
  );
}
