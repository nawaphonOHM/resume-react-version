import {
  downloadIcon,
  fileDownloadOffIcon,
  resizeIcon,
} from "../../common/material-icons";

export interface DownloadStatusIconProps {
  available: boolean | null;
  size?: number;
}

export function getDownloadStatusIcon({
  available,
  size = 20,
}: DownloadStatusIconProps): string {
  const icon = available === false ? fileDownloadOffIcon : downloadIcon;
  return resizeIcon(icon, size);
}
