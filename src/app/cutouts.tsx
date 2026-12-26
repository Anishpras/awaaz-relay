import styles from "./paper.module.css";

export function Papa() {
  return (
    <svg viewBox="0 0 600 540" aria-hidden="true">
      <defs>
        <pattern id="press" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.35" fill="#251d24" />
        </pattern>
        <pattern
          id="check"
          width="44"
          height="44"
          patternUnits="userSpaceOnUse"
        >
          <path
            stroke="#fff7d4"
            strokeWidth="2"
            opacity=".45"
            d="M0 4h44M4 0v44M0 11h44M11 0v44"
          />
        </pattern>
      </defs>
      <g className={styles.back}>
        <path
          fill="#ed6137"
          d="M44 133l451-68 7 6 22-5 44 339-34 7-9-3-431 67z"
        />
        <circle cx="334" cy="259" r="219" fill="#ffcd4c" />
        <path
          d="M112 198Q140 48 298 42L155 356Z"
          fill="url(#press)"
          opacity=".4"
        />
        <path
          fill="#fffcf2"
          d="M16 304l32-4 11 5 18-9 162-26 12 1-6 46-199 30z"
        />
      </g>
      <g className={styles.subject}>
        <path
          d="M92 478l32-103 14-23 103-47-17-44-41-106 38-61 67-34 89 4 54 45 6 78 18 36-14 47-45 29 110 49 23 54 19 71-217 16z"
          fill="#fffbe8"
          stroke="#fffbe8"
          strokeWidth="16"
        />
        <path d="M236 212l4 104 69 70 89-78-42-94" fill="#a84a32" />
        <defs>
          <path
            id="shirt"
            d="M85 481l36-104q8-23 47-37l71-39 72 55 69-60 105 47q26 14 31 48l26 87-182 18z"
          />
        </defs>
        <use href="#shirt" fill="#285572" />
        <use href="#shirt" fill="url(#check)" />
        <path
          d="M90 481l36-111 68-31 7 147zM441 485l41-128 48 119"
          fill="url(#press)"
          opacity=".48"
        />
        <path
          d="M221 296l17-13 74 73-55 36-47-82m104 46 77-72 25 32-48 72"
          fill="#91b8be"
          stroke="#273145"
          strokeWidth="4"
        />
        <g transform="rotate(6 322 198)">
          <path
            fill="#362a30"
            d="M210 208Q154 72 279 57l74 1 70 53 3 81-64 45z"
          />
          <path
            fill="#ef9357"
            d="M224 181l15-74 101-20 63 40 9 82 23-31q26 2 1 54l-24 6q-14 70-83 72-60-5-83-73-37 6-38-43z"
          />
          <path
            fill="#ca6037"
            d="M241 129l55 10-16 98 32 68q-52-17-66-69-32-2-32-37l20 16z"
          />
          <path
            fill="#362a30"
            d="M225 196l-20-68 6-45 55-25 79-9 40 17 30 32 1 64-31-50-68 23-62-12-14 68z"
          />
          <path
            fill="#dcd5bf"
            d="M220 174l-22-49 27-34 53-12-48 29 74-14-66 28zM394 103l26 24 1 54z"
          />
          <path
            d="M276 164q13-12 40-5m44 1q19-11 36-1"
            stroke="#342630"
            strokeWidth="8"
            fill="none"
          />
          <g stroke="#272333" fill="none" strokeWidth="6">
            <circle cx="298" cy="195" r="30" />
            <circle cx="382" cy="191" r="29" />
            <path d="M328 192l25-1m-84-1-39-8" />
          </g>
          <g fill="#2b2229">
            <circle cx="304" cy="193" r="6" />
            <circle cx="385" cy="190" r="6" />
          </g>
          <path fill="#b65334" d="M341 182l19 41-26 3z" />
          <path
            fill="#38282b"
            d="M296 253q21-28 48-20 24-10 53 17l-46-3-9-5-7 7z"
          />
          <path
            d="M329 262q16 8 33-1"
            stroke="#6e2c21"
            strokeWidth="4"
            fill="none"
          />
          <path
            fill="url(#press)"
            opacity=".32"
            d="M256 218l32 33 38 53q-47-14-70-86"
          />
        </g>
        <g transform="rotate(-18 207 272)">
          <rect
            x="180"
            y="162"
            width="66"
            height="181"
            rx="12"
            fill="#1d2334"
            stroke="#fffbe8"
            strokeWidth="6"
          />
          <rect x="191" y="174" width="22" height="37" rx="10" fill="#53616d" />
          <circle cx="202" cy="185" r="6" fill="#171c28" />
          <path
            fill="#ee9357"
            stroke="#863822"
            strokeWidth="3"
            d="M153 359l2-119 16-37q8-6 15 5l-2 32 36-22q18-4 14 13l-31 28 32-14q13 2 7 15l-33 23 27-9q16 3 8 15l-40 34 7 47z"
          />
          <path fill="#99babb" d="M137 352l87 17 3 47-102-24z" />
        </g>
      </g>
      <path
        className={styles.tape}
        d="M367 48l141-35 3 8 8 3-2 12 6 13-147 37z"
        fill="#ecd7a9"
        opacity=".89"
      />
      <g className={styles.ring} stroke="#242131" strokeWidth="8" fill="none">
        <path d="M145 141l-51-45m36 76-65-14m48 49-47 12" />
      </g>
    </svg>
  );
}
export function Reply() {
  return (
    <svg viewBox="0 0 600 460" aria-hidden="true">
      <g className={styles.back}>
        <path fill="#e95b37" d="M47 62l479-41 28 341-494 38z" />
        <circle cx="211" cy="194" r="166" fill="#ffcf4e" />
      </g>
      <g className={styles.subject}>
        <path
          fill="#202230"
          stroke="#fff5d8"
          strokeWidth="10"
          d="M111 91h406l-3 245 66 51-14 16H42l-17-17 88-51z"
        />
        <path fill="#faf3dd" d="M134 115h359v207H134z" />
        <path fill="#74798a" d="M119 347h388l42 31H67z" />
        <path
          d="M117 356h399m-419 12h434"
          stroke="#252537"
          strokeWidth="7"
          strokeDasharray="19 5"
        />
        <path d="M168 174h204m-204 26h144" stroke="#d1cbbc" strokeWidth="10" />
        <g className={styles.typing}>
          <rect x="160" y="232" width="306" height="57" fill="#ffd34d" />
          <text
            x="172"
            y="269"
            fontFamily="monospace"
            fontSize="17"
            fill="#201e28"
          >
            Haan, kal subah milte hain.
          </text>
        </g>
      </g>
      <g className={styles.tape}>
        <g transform="rotate(-12 114 285)">
          <rect
            x="45"
            y="169"
            width="114"
            height="224"
            rx="19"
            fill="#282535"
            stroke="#fff8e7"
            strokeWidth="8"
          />
          <text
            x="75"
            y="224"
            fontSize="25"
            fontFamily="Georgia"
            fill="#fff8e7"
          >
            Papa
          </text>
          <path
            d="M69 274v9m13-21v34m13-49v64m13-44v22m13-30v40m13-25v9"
            stroke="#ffd052"
            strokeWidth="6"
          />
          <circle cx="103" cy="352" r="15" fill="#ed603b" />
        </g>
      </g>
    </svg>
  );
}
export function Chai() {
  return (
    <svg viewBox="0 0 600 450" aria-hidden="true">
      <g className={styles.back}>
        <circle cx="298" cy="212" r="191" fill="#ffcc49" />
        <path
          d="M39 258l82 4 25-8 409-13 39 117-67 17-421 29-88-29z"
          fill="#264d65"
        />
      </g>
      {[false, true].map((second) => (
        <g
          key={String(second)}
          className={second ? styles.tape : styles.subject}
        >
          <g
            transform={
              second ? "translate(582 62) scale(-1 1)" : "translate(17 0)"
            }
          >
            <ellipse cx="174" cy="310" rx="138" ry="28" fill="#182837" />
            <ellipse cx="174" cy="302" rx="131" ry="25" fill="#fff9e8" />
            <path
              d="M90 216Q8 174 38 242q7 16 65 23"
              stroke="#fff9e8"
              strokeWidth="22"
              fill="none"
            />
            <path
              d="M78 183h196l-35 107q-63 35-131 0z"
              fill={second ? "#e45a37" : "#fff5de"}
              stroke="#fff9e8"
              strokeWidth="8"
            />
            <path
              d="M92 222q81 31 167 0m-162 14q73 31 158 0"
              stroke={second ? "#fff3cd" : "#e45a37"}
              strokeWidth="7"
              fill="none"
            />
            <ellipse
              cx="176"
              cy="183"
              rx="98"
              ry="23"
              fill="#88412c"
              stroke="#fff9e8"
              strokeWidth="9"
            />
            <path
              className={styles.steam}
              d="M151 142c-44-41 50-52 7-117m45 105c-18-35 35-52 11-75"
              stroke="#a34828"
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </g>
      ))}
    </svg>
  );
}
