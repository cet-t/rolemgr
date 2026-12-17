import "dotenv/config";
import {
  Client,
  Events,
  GatewayIntentBits,
  Partials,
  TextChannel,
} from "discord.js";
import {
  fetchMember,
  getEmojiIds,
  getRoleId,
  isTargetMessage,
} from "./helpers.ts";

const TOKEN = process.env.DISCORD_TOKEN;
const VISITOR_ROLE_ID = process.env.VISITOR_ROLE_ID;
const TARGET_CHANNEL_ID = process.env.TARGET_CHANNEL_ID;
const TARGET_MESSAGE_ID = process.env.TARGET_MESSAGE_ID;

const loaded =
  TOKEN && VISITOR_ROLE_ID && TARGET_CHANNEL_ID && TARGET_MESSAGE_ID;
if (!loaded) {
  process.exit(1);
}

const client = new Client({
  intents:
    GatewayIntentBits.Guilds |
    GatewayIntentBits.GuildMembers |
    GatewayIntentBits.GuildMessageReactions,
  partials: [
    Partials.Message,
    Partials.Channel,
    Partials.Reaction,
    Partials.User,
  ],
});

client.once(Events.ClientReady, async (client) => {
  const channel = await client.channels.fetch(TARGET_CHANNEL_ID);
  if (!channel) {
    return;
  }

  const textChannel = (await channel.fetch()) as TextChannel;
  const message = await textChannel.messages.fetch(TARGET_MESSAGE_ID);

  const emojiIds = getEmojiIds()
    .map((id) => message.guild.emojis.cache.get(id))
    .filter((id) => id !== undefined);

  emojiIds.forEach(async (id) => {
    await message.react(id);
  });
});

client.on(Events.MessageReactionAdd, async (reaction, user) => {
  const isTarget = await isTargetMessage(reaction.message);
  if (!isTarget) {
    return;
  }

  const member = await fetchMember(reaction, user);
  const roleId = getRoleId(reaction);
  if (member && roleId) {
    await member.roles.add(roleId);
  }
});

client.on(Events.MessageReactionRemove, async (reaction, user) => {
  const isTarget = await isTargetMessage(reaction.message);
  if (!isTarget) {
    return;
  }

  const member = await fetchMember(reaction, user);
  const roleId = getRoleId(reaction);
  if (member && roleId) {
    await member.roles.remove(roleId);
  }
});

client.on(Events.GuildMemberAdd, async (member) => {
  await member.roles.add(VISITOR_ROLE_ID);
});

await client.login(TOKEN);
