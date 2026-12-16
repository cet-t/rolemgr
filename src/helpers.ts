import type {
  GuildMember,
  Message,
  MessageReaction,
  PartialMessageReaction,
  PartialUser,
  User,
} from "discord.js";

const pinned_msg_id = process.env.PINNED_MESSAGE_ID;
const target_guild_id = process.env.TARGET_GUILD_ID;

// {
//   <EMOJI0_ID>: <ROLE0_ID>,
//   <EMOJI1_ID>: <ROLE1_ID>,
//   <EMOJI2_ID>: <ROLE2_ID>,
// }
const roles_raw = process.env.ROLES_MAP || "{}";
const roles: Map<string, string> = new Map(
  Object.entries(JSON.parse(roles_raw)),
);

const loaded = Boolean(pinned_msg_id) && target_guild_id && roles.size > 0;
if (!loaded) {
  process.exit(1);
}

export function get_emoji_ids(): MapIterator<string> {
  return roles.keys();
}

export function is_target_message(msg: Message): boolean {
  return pinned_msg_id === msg.id;
}

export async function fetch_member(
  reaction: MessageReaction | PartialMessageReaction,
  user: User | PartialUser,
): Promise<GuildMember | null> {
  if (user.bot) {
    return null;
  }

  if (reaction.partial) {
    await reaction.fetch();
  }

  const guild = reaction.message.guild;
  if (guild) {
    const member = await guild.members.fetch(user.id);
    if (!member.user.bot) {
      return member;
    }
  }

  return null;
}

export function reaction_to_role(
  reaction: MessageReaction | PartialMessageReaction,
): string | null {
  const emoji_id = reaction.emoji.id;
  if (!emoji_id) {
    return null;
  }

  return roles.get(emoji_id) || null;
}
