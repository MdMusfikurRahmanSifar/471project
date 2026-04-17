import Link from "next/link";

const features = [
  {
    title: "Club Events",
    text: "Showcase student initiatives with clearer event pages and stronger funding goals."
  },
  {
    title: "Sponsor Discovery",
    text: "Help companies find promising events quickly and step into relevant partnerships."
  },
  {
    title: "Faster Coordination",
    text: "Bring discovery, sponsorship, and conversation together in one smoother experience."
  }
];

const stats = [
  { value: "24/7", label: "Visible opportunities" },
  { value: "2-way", label: "Club and company communication" },
  { value: "1 hub", label: "Events, sponsors, and chat" }
];

export default function Home() {
  return (
    /* Main landing page wrapper for the public home experience. */
    <div style={pageStyle}>
      {/* Hero section that introduces the platform and highlights key entry points. */}
      <section style={heroSectionStyle}>
        {/* Decorative glow that adds depth behind the hero content. */}
        <div style={heroGlowOneStyle} />
        {/* Secondary decorative glow that balances the hero background. */}
        <div style={heroGlowTwoStyle} />

        {/* Hero content container for messaging, CTA links, and summary stats. */}
        <div style={heroContentStyle}>
          <div style={eyebrowStyle}>NeedSponsor Platform</div>

          <h1 style={heroTitleStyle}>
            Turn student events into opportunities sponsors actually notice.
          </h1>

          <p style={heroTextStyle}>
            NeedSponsor connects clubs and companies through a cleaner, more active platform
            where events feel more credible, sponsorship feels more approachable, and the
            experience starts strong from the home page.
          </p>

          {/* CTA row that helps users explore clubs or move to login. */}
          <div style={ctaRowStyle}>
            {/* Primary navigation link that opens the club discovery page. */}
            <Link href="/clubs" style={primaryLinkStyle}>
              Explore Clubs
            </Link>
            {/* Secondary navigation link that takes returning users to login. */}
            <Link href="/login" style={secondaryLinkStyle}>
              Login
            </Link>
          </div>

          {/* Stats grid that highlights platform value in a quick visual summary. */}
          <div style={statsGridStyle}>
            {stats.map((item) => (
              /* Individual stat card that displays one platform metric. */
              <div key={item.label} style={statCardStyle} className="floating-card">
                <strong style={statValueStyle}>{item.value}</strong>
                <span style={statLabelStyle}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Supporting hero panel that visualizes sponsor momentum and platform flow. */}
        <div style={heroPanelStyle} className="hero-panel">
          {/* Funding pulse card that suggests active sponsor interest. */}
          <div style={signalCardStyle} className="signal-card">
            <span style={signalLabelStyle}>Funding Pulse</span>
            <h3 style={signalTitleStyle}>Sponsor attention feels alive here</h3>
            <div style={signalBarsStyle}>
              <span style={{ ...signalBarStyle, width: "86%" }} />
              <span style={{ ...signalBarStyle, width: "68%" }} />
              <span style={{ ...signalBarStyle, width: "92%" }} />
            </div>
          </div>

          {/* Spotlight card that summarizes how clubs and companies interact. */}
          <div style={spotlightCardStyle} className="spotlight-card">
            <p style={spotlightEyebrowStyle}>Featured Flow</p>
            <h3 style={spotlightTitleStyle}>Clubs pitch. Companies respond. Events move faster.</h3>
            <p style={spotlightTextStyle}>
              A richer home page gives the product more energy before users even sign in.
            </p>
          </div>
        </div>
      </section>

      {/* Feature section that explains the landing page improvements and benefits. */}
      <section style={featuresSectionStyle}>
        {/* Section intro container for the feature area heading and description. */}
        <div style={sectionIntroStyle}>
          <p style={sectionKickerStyle}>Why It Feels Better</p>
          <h2 style={sectionTitleStyle}>More depth, clearer hierarchy, smoother motion</h2>
          <p style={sectionTextStyle}>
            The new landing experience uses layered backgrounds, floating panels, reveal
            animations, and cleaner cards to make the platform feel more polished and more
            trustworthy.
          </p>
        </div>

        {/* Feature grid that breaks product strengths into scannable cards. */}
        <div style={featureGridStyle}>
          {features.map((feature, index) => (
            /* Individual feature card that explains one platform benefit. */
            <article
              key={feature.title}
              style={{
                ...featureCardStyle,
                animationDelay: `${index * 0.14}s`
              }}
              className="feature-card"
            >
              <div style={featureAccentStyle} />
              <h3 style={featureTitleStyle}>{feature.title}</h3>
              <p style={featureTextStyle}>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Footer container that shows the project attribution. */}
      <footer style={footerStyle}>
        <p style={{ margin: 0 }}>Copyright 2026 NeedSponsor | 471 Project</p>
      </footer>

      <style>{`
        .hero-panel {
          animation: panelFloat 7s ease-in-out infinite;
        }

        .signal-card {
          animation: riseIn 0.9s ease-out forwards;
        }

        .spotlight-card {
          animation: riseIn 1.1s ease-out forwards;
        }

        .floating-card {
          animation: riseIn 0.8s ease-out forwards, drift 7s ease-in-out infinite;
        }

        .feature-card {
          opacity: 0;
          transform: translateY(24px);
          animation: riseIn 0.8s ease-out forwards;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .feature-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 24px 48px rgba(15, 23, 42, 0.12);
        }

        @keyframes riseIn {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes drift {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        @keyframes panelFloat {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @media (max-width: 900px) {
          .hero-panel {
            animation: riseIn 0.9s ease-out forwards;
          }
        }
      `}</style>
    </div>
  );
}

const pageStyle = {
  minHeight: "100vh",
  fontFamily: "Arial, sans-serif",
  background:
    "radial-gradient(circle at top left, rgba(79,70,229,0.14), transparent 28%), linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)"
};

const heroSectionStyle = {
  position: "relative",
  overflow: "hidden",
  padding: "88px 24px 68px 24px",
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
  gap: "28px",
  alignItems: "center",
  maxWidth: "1240px",
  margin: "0 auto"
};

const heroGlowOneStyle = {
  position: "absolute",
  top: "24px",
  left: "-60px",
  width: "260px",
  height: "260px",
  borderRadius: "999px",
  background: "rgba(59, 130, 246, 0.18)",
  filter: "blur(20px)"
};

const heroGlowTwoStyle = {
  position: "absolute",
  right: "-30px",
  top: "90px",
  width: "280px",
  height: "280px",
  borderRadius: "999px",
  background: "rgba(16, 185, 129, 0.16)",
  filter: "blur(24px)"
};

const heroContentStyle = {
  position: "relative",
  zIndex: 1
};

const eyebrowStyle = {
  display: "inline-block",
  padding: "8px 14px",
  borderRadius: "999px",
  background: "rgba(79, 70, 229, 0.1)",
  color: "#4338ca",
  fontWeight: "bold",
  marginBottom: "18px"
};

const heroTitleStyle = {
  fontSize: "clamp(42px, 7vw, 68px)",
  lineHeight: 1.02,
  color: "#0f172a",
  margin: "0 0 20px 0",
  maxWidth: "720px"
};

const heroTextStyle = {
  fontSize: "18px",
  lineHeight: 1.7,
  color: "#475569",
  maxWidth: "650px",
  margin: "0 0 28px 0"
};

const ctaRowStyle = {
  display: "flex",
  flexWrap: "wrap",
  gap: "14px",
  marginBottom: "34px"
};

const primaryLinkStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "14px 22px",
  borderRadius: "14px",
  background: "linear-gradient(135deg, #4f46e5, #2563eb)",
  color: "#fff",
  textDecoration: "none",
  fontWeight: "bold",
  boxShadow: "0 16px 30px rgba(79, 70, 229, 0.28)"
};

const secondaryLinkStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "14px 22px",
  borderRadius: "14px",
  border: "1px solid rgba(15, 23, 42, 0.12)",
  background: "rgba(255,255,255,0.72)",
  color: "#0f172a",
  textDecoration: "none",
  fontWeight: "bold",
  boxShadow: "0 14px 24px rgba(15, 23, 42, 0.08)"
};

const statsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
  gap: "14px",
  maxWidth: "760px"
};

const statCardStyle = {
  background: "rgba(255,255,255,0.76)",
  border: "1px solid rgba(255,255,255,0.72)",
  borderRadius: "18px",
  padding: "18px",
  boxShadow: "0 16px 28px rgba(15, 23, 42, 0.08)",
  backdropFilter: "blur(10px)"
};

const statValueStyle = {
  display: "block",
  fontSize: "28px",
  color: "#111827",
  marginBottom: "8px"
};

const statLabelStyle = {
  color: "#64748b",
  fontSize: "14px"
};

const heroPanelStyle = {
  position: "relative",
  zIndex: 1,
  background: "linear-gradient(160deg, #0f172a, #1e1b4b)",
  borderRadius: "28px",
  padding: "24px",
  minHeight: "420px",
  boxShadow: "0 26px 60px rgba(15, 23, 42, 0.24)",
  display: "grid",
  gap: "18px"
};

const signalCardStyle = {
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "22px",
  padding: "22px"
};

const signalLabelStyle = {
  color: "rgba(255,255,255,0.7)",
  fontSize: "13px",
  textTransform: "uppercase",
  letterSpacing: "0.12em"
};

const signalTitleStyle = {
  color: "#fff",
  margin: "12px 0 18px 0",
  fontSize: "28px"
};

const signalBarsStyle = {
  display: "grid",
  gap: "12px"
};

const signalBarStyle = {
  display: "block",
  height: "14px",
  borderRadius: "999px",
  background: "linear-gradient(90deg, #22c55e, #38bdf8)"
};

const spotlightCardStyle = {
  marginTop: "auto",
  background: "linear-gradient(145deg, rgba(59,130,246,0.18), rgba(16,185,129,0.16))",
  borderRadius: "22px",
  padding: "22px",
  border: "1px solid rgba(255,255,255,0.12)"
};

const spotlightEyebrowStyle = {
  margin: "0 0 10px 0",
  color: "#93c5fd",
  fontSize: "13px",
  textTransform: "uppercase",
  letterSpacing: "0.12em"
};

const spotlightTitleStyle = {
  margin: "0 0 12px 0",
  color: "#fff",
  fontSize: "26px",
  lineHeight: 1.15
};

const spotlightTextStyle = {
  margin: 0,
  color: "rgba(255,255,255,0.76)",
  lineHeight: 1.6
};

const featuresSectionStyle = {
  maxWidth: "1180px",
  margin: "0 auto",
  padding: "22px 24px 72px 24px"
};

const sectionIntroStyle = {
  textAlign: "center",
  marginBottom: "28px"
};

const sectionKickerStyle = {
  color: "#0f766e",
  fontWeight: "bold",
  textTransform: "uppercase",
  letterSpacing: "0.12em",
  fontSize: "12px",
  marginBottom: "10px"
};

const sectionTitleStyle = {
  margin: "0 0 12px 0",
  fontSize: "36px",
  color: "#0f172a"
};

const sectionTextStyle = {
  maxWidth: "760px",
  margin: "0 auto",
  color: "#64748b",
  lineHeight: 1.7
};

const featureGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "20px"
};

const featureCardStyle = {
  position: "relative",
  overflow: "hidden",
  background: "#ffffff",
  borderRadius: "22px",
  padding: "26px",
  border: "1px solid rgba(15, 23, 42, 0.06)",
  boxShadow: "0 14px 32px rgba(15, 23, 42, 0.08)"
};

const featureAccentStyle = {
  width: "54px",
  height: "6px",
  borderRadius: "999px",
  background: "linear-gradient(90deg, #4f46e5, #14b8a6)",
  marginBottom: "18px"
};

const featureTitleStyle = {
  margin: "0 0 12px 0",
  fontSize: "24px",
  color: "#111827"
};

const featureTextStyle = {
  margin: 0,
  color: "#64748b",
  lineHeight: 1.7
};

const footerStyle = {
  background: "#0f172a",
  color: "rgba(255,255,255,0.74)",
  padding: "24px",
  textAlign: "center"
};
