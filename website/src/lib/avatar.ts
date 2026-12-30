import { Avatar, Style } from "@dicebear/core/lite";
import botttsNeutralDefinition from "@dicebear/styles/bottts-neutral.json" with { type: "json" };

const botttsNeutralStyle = new Style(botttsNeutralDefinition);

export const createBotttsNeutralAvatar = (seed: string) => new Avatar(botttsNeutralStyle, { seed, size: 128 });
