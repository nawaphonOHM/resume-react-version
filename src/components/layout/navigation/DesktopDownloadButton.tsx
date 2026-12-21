import Button from "@jetbrains/ring-ui-built/components/button/button";
import Tooltip from "@jetbrains/ring-ui-built/components/tooltip/tooltip";
import type { HeaderProps } from "../Header";
import { getDownloadStatusIcon } from "./DownloadStatusIcon";

export type DesktopDownloadButtonProps = Pick<
  HeaderProps,
  | "downloadAvailable"
  | "downloadPending"
  | "downloadControlLabel"
  | "onDownloadRequest"
>;

export function DesktopDownloadButton({
  downloadAvailable,
  downloadPending,
  downloadControlLabel,
  onDownloadRequest,
}: DesktopDownloadButtonProps) {
  return (
    <Tooltip title={downloadControlLabel}>
      <Button
        ghost
        inline={false}
        icon={getDownloadStatusIcon({ available: downloadAvailable })}
        loader={downloadPending}
        aria-busy={downloadPending}
        aria-label={downloadControlLabel}
        onClick={onDownloadRequest}
      />
    </Tooltip>
  );
}
