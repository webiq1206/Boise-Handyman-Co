import { collection } from "./projectCollection";

const topics = ["drywall|wall-patch|paint", "door|carpentry|trim|casing|hinge|baseboard", "deck|gutter|fence|siding|exterior", "re-?10|inspection|closing|buyer|seller"].map(source => new RegExp(source, "i"));
const planning = collection.handyman;

/** Only add the matching step. Keep unrelated guides and their own calls to action intact. */
export default function ProjectNextStep({topic}: {topic: string}) {
  const index = topics.findIndex(rule => rule.test(topic));
  if (index < 0) return null;
  const choice = planning.ideas[index];
  if (choice.link.split("/").pop() === topic) return null;
  return <aside className="p5-step" aria-label="Project planning">
    <div><h2>{choice.headline}</h2><p>{choice.answer}</p></div>
    <div><a href={choice.link}>{choice.action}</a><a href={choice.estimate}>{choice.cta}</a></div>
  </aside>;
}
