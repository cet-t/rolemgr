import "dotenv/config";
import {
  Client,
  Events,
  GatewayIntentBits,
  Partials,
  TextChannel,
} from "discord.js";
import { fetch_member, get_emoji_ids, reaction_to_role } from "./helpers.ts";

const token = process.env.DISCORD_TOKEN;
const visitor_role_id = process.env.VISITOR_ROLE_ID;
const target_guild_id = process.env.TARGET_GUILD_ID;
const target_channel_id = process.env.TARGET_CHANNEL_ID;
const target_message_id = process.env.PINNED_MESSAGE_ID;

const loaded =
  token &&
  visitor_role_id &&
  target_guild_id &&
  target_channel_id &&
  target_message_id;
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
  const channel = await client.channels.fetch(target_channel_id);
  if (!channel) {
    return;
  }

  const t_ch = (await channel.fetch()) as TextChannel;
  const msg = await t_ch.messages.fetch(target_message_id);
  console.log(`message: ${msg.content}`);

  get_emoji_ids()
    .map((id) => msg.guild.emojis.cache.get(id))
    .forEach(async (id) => {
      if (!id) {
        console.log("failed to fetch emoji");
        return;
      }
      await msg.react(id);
    });
});

client.on(Events.MessageReactionAdd, async (reaction, user) => {
  const member = await fetch_member(reaction, user);
  if (member) {
    const role_id = reaction_to_role(reaction);
    if (role_id) {
      await member.roles.add(role_id);
    }
  }
});

client.on(Events.MessageReactionRemove, async (reaction, user) => {
  const member = await fetch_member(reaction, user);
  if (member) {
    const role_id = reaction_to_role(reaction);
    if (role_id) {
      await member.roles.remove(role_id);
    }
  }
});

client.on(Events.GuildMemberAdd, async (member) => {
  await member.roles.add(visitor_role_id);
});

await client.login(token);
