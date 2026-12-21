import Button from "@jetbrains/ring-ui-built/components/button/button";
import DropdownMenu from "@jetbrains/ring-ui-built/components/dropdown-menu/dropdown-menu";
import {
  Type as ListItemType,
  type ListDataItem,
} from "@jetbrains/ring-ui-built/components/list/consts";
import { Directions } from "@jetbrains/ring-ui-built/components/popup/popup.consts";
import { resumeSections, type ResumeSectionId } from "../../../resume-data";
import {
  chevronRightIcon,
  menuIcon,
  resizeIcon,
} from "../../common/material-icons";
import { getDownloadStatusIcon } from "./DownloadStatusIcon";

export interface MobileNavigationMenuProps {
  activeSection: ResumeSectionId;
  downloadAvailable: boolean | null;
  downloadPending: boolean;
  downloadControlText: string;
  onDownloadRequest: () => void;
}

const MENU_ICON_SIZE = 20;
const MENU_DIRECTIONS = [
  Directions.BOTTOM_LEFT,
  Directions.BOTTOM_RIGHT,
  Directions.TOP_LEFT,
  Directions.TOP_RIGHT,
];
const menuSectionIcon = resizeIcon(chevronRightIcon, MENU_ICON_SIZE);

function ariaCurrent(isActive: boolean): "location" | undefined {
  return isActive ? "location" : undefined;
}

function buildMenuItems({
  activeSection,
  downloadAvailable,
  downloadPending,
  downloadControlText,
  onDownloadRequest,
}: MobileNavigationMenuProps): ListDataItem[] {
  return [
    ...resumeSections.map((section) => ({
      key: section.id,
      rgItemType: ListItemType.LINK,
      label: section.label,
      href: `#${section.id}`,
      glyph: menuSectionIcon,
      "aria-current": ariaCurrent(activeSection === section.id),
    })),
    { key: "separator", rgItemType: ListItemType.SEPARATOR },
    {
      key: "download",
      rgItemType: ListItemType.ITEM,
      label: downloadControlText,
      glyph: getDownloadStatusIcon({
        available: downloadAvailable,
        size: MENU_ICON_SIZE,
      }),
      disabled: downloadPending,
      onClick: onDownloadRequest,
    },
  ];
}

export function MobileNavigationMenu(props: MobileNavigationMenuProps) {
  return (
    <div className="mobile-navigation-menu">
      <DropdownMenu
        ariaLabel="Section menu"
        data={buildMenuItems(props)}
        menuProps={{
          className: "navigation-menu",
          directions: MENU_DIRECTIONS,
        }}
        anchor={({ active }) => (
          <Button
            ghost
            inline={false}
            icon={menuIcon}
            active={active}
            aria-label="Open section menu"
            aria-haspopup="menu"
            aria-expanded={active}
          />
        )}
      />
    </div>
  );
}
