// ============================================================
// NessaStay PMS — Avatar Renderer (react-nice-avatar based)
// ============================================================
import Avatar from "react-nice-avatar";
import { AvatarConfig } from "@/lib/types/workspace";

interface AvatarRendererProps {
  config: AvatarConfig;
  size?: number;
  className?: string;
}

export function AvatarRenderer({ config, size = 120, className = "" }: AvatarRendererProps) {
  return (
    <Avatar
      style={{ width: size, height: size }}
      className={className}
      shape="circle"
      {...config}
    />
  );
}
