import splashBg from '../splash-bg.png'

export default function Splash({ visible }) {
  return (
    <div
      className={`fixed inset-0 z-[100] transition-opacity duration-700 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <img
        src={splashBg}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        draggable="false"
      />

      {/* "Barkside" — subtle signature near the bottom edge */}
      <div className="absolute inset-x-0 bottom-8 flex justify-center">
        <span
          style={{
            fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif",
            fontSize: '3.2rem',
            fontWeight: 700,
            color: '#F5A623',
            letterSpacing: '0.02em',
            textShadow: '0 2px 16px rgba(0,0,0,0.4)',
          }}
        >
          Barkside
        </span>
      </div>
    </div>
  )
}
