import type { ConfigCommands } from "../../types/structure/commands";
import { StickerType } from "../../utils/converter/sticker";
import fs from "fs";

export default {
    name: "sticker",
    alias: ["stk", "stc", "stiker", "s"],
    usage: "[option]",
    category: "converter",
    description: "Convert images or videos to stickers, with sound from videos",
    cooldown: 2,
    async run({ Chisato, args, from, message, prefix }) {
        await Chisato.sendReaction(from, "⏳", message.key);
        try {
            const { quoted } = message;
            const media = [message, quoted].find(
                (item) => item?.type === "imageMessage" || item?.type === "videoMessage"
            );
            const type = (args[0] || "default") as StickerType;
            const { stickers }: Config = JSON.parse(fs.readFileSync("./config.json", "utf-8"));
            if (media) {
                const isVideo = media.type === "videoMessage";
                if (isVideo && media.message.videoMessage?.seconds > 10) {
                    await Chisato.sendReaction(from, "❌", message.key);
                    return Chisato.sendText(from, "Video can be up to 10 seconds long.", message);
                }
                await Chisato.sendMediaAsSticker(
                    from,
                    { pack: stickers.packname, author: stickers.author, withAudio: true },
                    await media.download(),
                    type,
                    isVideo,
                    message
                );
            } else {
                await Chisato.sendReaction(from, "❌", message.key);
                let text = `*「 STICKER CONVERTER 」*\n\n`;
                text += `🎨 Convert image or video to sticker!\n\n`;
                text += `📝 *How to use:*\n`;
                text += `1️⃣ Reply to an image/video with ${prefix}sticker\n`;
                text += `2️⃣ Send image/video with caption ${prefix}sticker\n`;
                text += `3️⃣ Add option: ${prefix}sticker [default|full|circle]\n\n`;
                text += `💡 *Example:*\n`;
                text += `• ${prefix}sticker (reply to image/video)\n`;
                text += `• ${prefix}sticker full (full size sticker)\n`;
                text += `• ${prefix}sticker circle (circle shaped sticker)\n\n`;
                text += `⚠️ *Note:* Video maximum 10 seconds. Video stickers use the first 5 seconds of the original audio.\n`;
                text += `✨ Powered by ChisatoBOT`;
                await Chisato.sendText(from, text, message);
                return;
            }
            await Chisato.sendReaction(from, "✅", message.key);
        } catch (error: any) {
            await Chisato.sendReaction(from, "❌", message.key);
            const errorMessage = error instanceof Error ? error.message : String(error);
            await Chisato.sendText(
                from,
                `❌ Failed to convert to sticker. Please try again.\n\nError: ${errorMessage}`,
                message
            );
            Chisato.logger.error("Error converting to sticker:", error);
        }
    },
} satisfies ConfigCommands;
