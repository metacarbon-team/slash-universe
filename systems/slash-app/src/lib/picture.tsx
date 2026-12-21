// The picture before a row's or a card's text, as props: a plain icon, an Avatar or an Entity icon.
// One at a time; the slot sizes it, so the picture always fits. List item's Leading and Choicebox's
// Item take these.
//
//   <ListItem.Leading avatar={{ name: "Figma", src: figmaLogo }} />
//   <Choicebox.Item value="operating" entityIcon={{ type: "account", color: "info" }} title="Operating" />

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { Avatar, type AvatarProps } from "../components/avatar";
import { EntityIcon, type EntityIconProps } from "../components/entity-icon";

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type PictureAvatar = Omit<AvatarProps, "size">;
export type PictureEntityIcon = DistributiveOmit<EntityIconProps, "size">;

/** Only one of them: TypeScript flags two at once. */
export type PictureProps =
  | {
      /** A Phosphor icon by its component, drawn without a tile: `icon={Bank}`. */
      icon?: PhosphorIcon;
      avatar?: never;
      entityIcon?: never;
    }
  | {
      icon?: never;
      /** An Avatar's props, without size: `avatar={{ name: "Maya Chen", src }}`. For a person or a company. */
      avatar?: PictureAvatar;
      entityIcon?: never;
    }
  | {
      icon?: never;
      avatar?: never;
      /** An Entity icon's props, without size: `entityIcon={{ type: "account", color: "info" }}`. For a card or an account. */
      entityIcon?: PictureEntityIcon;
    };

type Sizes = { avatar: NonNullable<AvatarProps["size"]>; entityIcon: NonNullable<EntityIconProps["size"]>; iconClassName: string };

/** The picture the props name, at the slot's sizes, or null for none. */
export function renderPicture({ icon: Icon, avatar, entityIcon }: PictureProps, sizes: Sizes) {
  if (Icon) return <Icon aria-hidden className={sizes.iconClassName} />;
  if (avatar) return <Avatar {...avatar} size={sizes.avatar} />;
  if (entityIcon) return <EntityIcon {...(entityIcon as EntityIconProps)} size={sizes.entityIcon} />;
  return null;
}
