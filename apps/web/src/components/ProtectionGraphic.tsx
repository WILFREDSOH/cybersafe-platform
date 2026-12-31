export default function ProtectionGraphic() {
  return (
    <svg
      className="protection"
      viewBox="0 0 540 460"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="glass" x2="0.9" y2="1">
          <stop stopColor="#73edff" />
          <stop offset=".48" stopColor="#1674ef" />
          <stop offset="1" stopColor="#162b88" />
        </linearGradient>
        <linearGradient id="rim" x2="0.35" y2="1">
          <stop stopColor="#ebffff" />
          <stop offset="1" stopColor="#44baff" />
        </linearGradient>
        <path
          id="shield"
          d="M270 75 391 123V211Q391 298 270 358Q149 298 149 211V123Z"
        />
        <path
          id="trace"
          d="M10 222H78L120 180H180M44 312H105L154 263H200M89 80H135L193 138M130 377L197 310"
        />
      </defs>
      <g stroke="currentColor">
        <circle
          className="halo"
          cx="270"
          cy="219"
          r="160"
          fill="currentColor"
          opacity=".08"
        />
        <circle cx="270" cy="219" r="205" opacity=".25" />
        <circle
          className="ring outer"
          cx="270"
          cy="219"
          r="205"
          strokeDasharray="86 236"
          strokeWidth="2"
        />
        <circle
          cx="270"
          cy="219"
          r="184"
          className="ring"
          strokeDasharray="2 10"
          opacity=".66"
        />
        {[false, true].map((flip) => (
          <g
            key={String(flip)}
            transform={flip ? 'translate(540 0) scale(-1 1)' : undefined}
          >
            <use href="#trace" opacity=".48" />
            <use
              className="pulse"
              href="#trace"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="18 206"
            />
            <circle cx="44" cy="312" r="5" />
            <circle cx="89" cy="80" r="4" fill="currentColor" />
            <circle cx="130" cy="377" r="4" fill="currentColor" />
            <circle cx="10" cy="222" r="5" />
          </g>
        ))}
      </g>
      <g className="glass">
        <use
          href="#shield"
          transform="translate(0 21)"
          stroke="currentColor"
          fill="#1256c9"
          fillOpacity=".26"
        />
        <use
          href="#shield"
          transform="translate(0 11)"
          stroke="#61ddff"
          fill="#1256c9"
          fillOpacity=".45"
        />
        <use
          href="#shield"
          fill="url(#glass)"
          stroke="url(#rim)"
          strokeWidth="3"
        />
        <path
          d="M270 76V356Q150 295 150 211V124Z"
          fill="#071f72"
          opacity=".28"
        />
        <use
          href="#shield"
          transform="translate(32.4 26) scale(.88)"
          stroke="#cff9ff"
          opacity=".67"
        />
        <path
          d="M221 210 256 245 323 170"
          stroke="white"
          strokeWidth="17"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}
