
interface AvatarStackProps {
  colors?: string[];
}

function AvatarStack({
  colors = ["#DCE1C2", "#596A42"],
}: AvatarStackProps) {
  return (
    <div className="avatar-stack">
      {colors.map((color, index) => (
        <div
          key={index}
          className="stacked-avatar"
          style={{
            backgroundColor: color,
            zIndex: colors.length - index,
          }}
        >
          {index + 1}
        </div>
      ))}
    </div>
  );
}

export default AvatarStack;
