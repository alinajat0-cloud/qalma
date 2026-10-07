export function TopicArt({ slug }: { slug: string }) {
  const manuscript = [
    "hadith-preservation",
    "women-in-islam",
    "prophethood",
  ].includes(slug);
  const arches = slug === "al-andalus" || slug === "islamic-golden-age";
  return (
    <div className={`topic-art topic-art-${slug}`} aria-hidden="true">
      <svg viewBox="0 0 320 130" fill="none">
        <rect width="320" height="130" fill="currentColor" opacity=".08" />
        {arches ? (
          <g stroke="currentColor" strokeWidth="2">
            {[15, 95, 175, 255].map((x) => (
              <path
                key={x}
                d={`M${x} 130V60Q${x} 10 ${x + 30} 10Q${x + 60} 10 ${x + 60} 60V130`}
              />
            ))}
            <path d="M0 115H320M0 121H320" />
          </g>
        ) : manuscript ? (
          <g stroke="currentColor" opacity=".8">
            <path d="M85 14H230V145H85Z" strokeWidth="2" />
            <path d="M97 25H218V145H97Z" />
            {[40, 52, 64, 76, 88, 100].map((y, i) => (
              <path
                key={y}
                d={`M110 ${y}H${i % 2 ? 200 : 210}`}
                strokeWidth="2"
              />
            ))}
            <circle cx="157" cy="117" r="5" />
          </g>
        ) : slug === "islamic-finance" ? (
          <g stroke="currentColor" strokeWidth="1.5">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <path
                key={i}
                d={`M${i * 50 - 50} 130L${i * 50 + 50} 0M${i * 50} 0L${i * 50 + 100} 130`}
              />
            ))}
          </g>
        ) : (
          <g stroke="currentColor">
            <circle cx="160" cy="65" r="48" />
            <circle cx="125" cy="65" r="48" />
            <circle cx="195" cy="65" r="48" />
            <path d="M45 65H275M160 3V127" strokeDasharray="3 5" />
            <circle cx="160" cy="65" r="5" fill="currentColor" />
          </g>
        )}
      </svg>
    </div>
  );
}
