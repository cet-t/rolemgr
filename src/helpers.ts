import type {
  GuildMember,
  Message,
  MessageReaction,
  PartialMessage,
  PartialMessageReaction,
  PartialUser,
  User,
} from "discord.js";

const TARGET_MESSAGE_ID = process.env.TARGET_MESSAGE_ID;

// {
//   "<EMOJI0_ID>": "<ROLE0_ID>",
//   "<EMOJI1_ID>": "<ROLE1_ID>",
//   "<EMOJI2_ID>": "<ROLE2_ID>",
// }
const ROLES: Map<string, string> = new Map(
  Object.entries(JSON.parse(process.env.ROLES_MAP || "{}")),
);

const loaded = Boolean(TARGET_MESSAGE_ID) && ROLES.size > 0;
if (!loaded) {
  process.exit(1);
}

export function getEmojiIds(): MapIterator<string> {
  return ROLES.keys();
}

export async function isTargetMessage(
  msg: Message | PartialMessage,
): Promise<boolean> {
  if (msg.partial) {
    await msg.fetch();
  }

  return TARGET_MESSAGE_ID === msg.id;
}

export async function fetchMember(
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

export function getRoleId(
  reaction: MessageReaction | PartialMessageReaction,
): string | null {
  const emojiId = reaction.emoji.id;
  if (!emojiId) {
    return null;
  }

  return ROLES.get(emojiId) || null;
}
