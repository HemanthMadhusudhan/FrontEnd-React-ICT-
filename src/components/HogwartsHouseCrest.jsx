/**
 * Crisp custom geometric vector crests for the four Hogwarts Houses.
 * Uses pure inline SVG with no emoji characters.
 */
export default function HogwartsHouseCrest({ houseId, size = 24, className = "" }) {
  const crests = {
    gryffindor: {
      bg: "#740001",
      trim: "#D3A625",
      label: "Gryffindor House crest",
      mark: (
        <>
          <path d="M12 5L16.5 9.5L15 16.5H9L7.5 9.5L12 5Z" fill="#D3A625" />
          <path d="M10 10.5L12 8.5L14 10.5L13 14.5H11L10 10.5Z" fill="#740001" />
        </>
      ),
    },
    slytherin: {
      bg: "#1A472A",
      trim: "#C0C7D0",
      label: "Slytherin House crest",
      mark: (
        <path
          d="M14.5 7.5C11.5 6.8 9.2 8.3 9.5 10.3C9.8 12.2 14.4 11.7 14.7 13.8C15 15.8 12.2 17 9.2 16"
          fill="none"
          stroke="#C0C7D0"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      ),
    },
    ravenclaw: {
      bg: "#0E1A40",
      trim: "#B58547",
      label: "Ravenclaw House crest",
      mark: (
        <path
          d="M12 6.5L17 11.5L14.2 12.2L15.5 16.5L12 14L8.5 16.5L9.8 12.2L7 11.5L12 6.5Z"
          fill="#B58547"
        />
      ),
    },
    hufflepuff: {
      bg: "#372E29",
      trim: "#ECB939",
      label: "Hufflepuff House crest",
      mark: (
        <>
          <circle cx="12" cy="11.5" r="4.3" fill="#ECB939" />
          <path d="M9.5 11.5H14.5M12 9V14" stroke="#372E29" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ),
    },
  };

  const entry = crests[houseId] || crests.gryffindor;

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={entry.label}
    >
      <path
        d="M4 3.5H20V11.8C20 16.4 16.3 19.6 12 21C7.7 19.6 4 16.4 4 11.8V3.5Z"
        fill={entry.bg}
        stroke={entry.trim}
        strokeWidth="1.6"
      />
      {entry.mark}
    </svg>
  );
}
