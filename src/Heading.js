// Preserve word boundaries when wrapping while exposing one accessible name.
export default function Heading({ as: Tag = "h2", children }) {
  let index = 0;
  const words = children.split(" ");
  return (
    <Tag className="headline" aria-label={children}>
      {words.map((word, i) => (
        <span className="word" aria-hidden="true" key={i}>
          {Array.from(word).map((letter) => (
            <span key={index} style={{ "--delay": index++ * 30 + "ms" }}>
              {letter}
            </span>
          ))}
          {i === words.length - 1 && <span className="period">.</span>}
        </span>
      ))}
    </Tag>
  );
}
