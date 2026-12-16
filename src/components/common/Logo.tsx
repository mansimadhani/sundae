
interface LogoProps {
  size?: "small" | "large";
}

function Logo({ size = "small" }: LogoProps) {
  return (
    <div className={`logo logo-${size}`}>
      <img
        src="/images/cherry-logo.png"
        alt="Sundae cherry logo"
        className="logo-image"
      />
    </div>
  );
}

export default Logo;
