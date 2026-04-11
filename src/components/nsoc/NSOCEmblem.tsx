const NSOCEmblem = ({ size = 120 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Outer glow ring */}
    <circle cx="60" cy="60" r="55" stroke="hsl(193, 100%, 50%)" strokeWidth="1.5" opacity="0.4">
      <animate attributeName="r" values="55;57;55" dur="3s" repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.4;0.7;0.4" dur="3s" repeatCount="indefinite" />
    </circle>
    <circle cx="60" cy="60" r="50" stroke="hsl(193, 100%, 50%)" strokeWidth="2" opacity="0.7" />
    {/* Shield shape */}
    <path d="M60 15 L95 35 L95 70 Q95 95 60 110 Q25 95 25 70 L25 35 Z"
      fill="none" stroke="hsl(193, 100%, 50%)" strokeWidth="2" />
    <path d="M60 20 L90 37 L90 68 Q90 90 60 105 Q30 90 30 68 L30 37 Z"
      fill="hsl(193, 100%, 50%)" fillOpacity="0.08" />
    {/* Star of David */}
    <polygon points="60,32 67,46 81,46 70,55 74,69 60,60 46,69 50,55 39,46 53,46"
      fill="none" stroke="hsl(193, 100%, 50%)" strokeWidth="1.5" opacity="0.8" />
    {/* Inner circle */}
    <circle cx="60" cy="52" r="8" fill="none" stroke="hsl(193, 100%, 50%)" strokeWidth="1" opacity="0.6">
      <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
    </circle>
    <circle cx="60" cy="52" r="3" fill="hsl(193, 100%, 50%)" opacity="0.8" />
    {/* Text */}
    <text x="60" y="85" textAnchor="middle" fill="hsl(193, 100%, 50%)" fontSize="8" fontWeight="bold" fontFamily="sans-serif">NSOC</text>
    <text x="60" y="96" textAnchor="middle" fill="hsl(193, 100%, 50%)" fontSize="6" opacity="0.7" fontFamily="sans-serif">בקרה לאומית</text>
  </svg>
);

export default NSOCEmblem;
