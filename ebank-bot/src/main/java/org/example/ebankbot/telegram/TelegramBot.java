package org.example.ebankbot.telegram;

import org.example.ebankbot.agents.EbankAIAgent;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.content.Media;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.stereotype.Component;
import org.telegram.telegrambots.client.okhttp.OkHttpTelegramClient;
import org.telegram.telegrambots.longpolling.interfaces.LongPollingUpdateConsumer;
import org.telegram.telegrambots.longpolling.starter.SpringLongPollingBot;
import org.telegram.telegrambots.longpolling.util.DefaultLongPollingUpdateConsumer;
import org.telegram.telegrambots.meta.api.methods.GetFile;
import org.telegram.telegrambots.meta.api.methods.send.SendChatAction;
import org.telegram.telegrambots.meta.api.methods.send.SendMessage;
import org.telegram.telegrambots.meta.api.objects.File;
import org.telegram.telegrambots.meta.api.objects.Update;
import org.telegram.telegrambots.meta.api.objects.photo.PhotoSize;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;
import org.telegram.telegrambots.meta.generics.TelegramClient;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

@Component
public class TelegramBot extends DefaultLongPollingUpdateConsumer implements SpringLongPollingBot {

    private final String telegramBotToken;
    private final EbankAIAgent aiAgent;
    private final TelegramClient telegramClient;

    public TelegramBot(@Value("${telegram.token}") String telegramBotToken, EbankAIAgent aiAgent) {
        this.telegramBotToken = telegramBotToken;
        this.aiAgent = aiAgent;
        this.telegramClient = new OkHttpTelegramClient(telegramBotToken);
    }

    // Équivalent de onUpdateReceived chez le prof
    @Override
    public void consume(Update telegramRequest) {
        try {
            if (!telegramRequest.hasMessage()) return;
            String messageText = telegramRequest.getMessage().getText();
            String chatId = String.valueOf(telegramRequest.getMessage().getChatId());
            List<PhotoSize> photos = telegramRequest.getMessage().getPhoto();
            List<Media> mediaList = new ArrayList<>();
            String caption = null;

            if (photos != null && !photos.isEmpty()) {
                caption = telegramRequest.getMessage().getCaption();
                if (caption == null) caption = "Que vois-tu dans cette image ?";

                // La dernière photo est la plus grande
                PhotoSize photo = photos.get(photos.size() - 1);
                File file = telegramClient.execute(new GetFile(photo.getFileId()));
                try (InputStream is = telegramClient.downloadFileAsStream(file)) {
                    mediaList.add(new Media(Media.Format.IMAGE_JPEG,
                            new ByteArrayResource(is.readAllBytes())));
                }
            }

            String query = messageText != null ? messageText : caption;
            if (query == null) return;

            UserMessage userMessage = UserMessage.builder()
                    .text(query)
                    .media(mediaList)
                    .build();
            sendTypingQuestion(chatId);
            String answer = aiAgent.chat(new Prompt(userMessage), chatId);
            sendTextMessage(chatId, answer);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void sendTypingQuestion(String chatId) throws TelegramApiException {
        telegramClient.execute(SendChatAction.builder()
                .chatId(chatId)
                .action("typing")
                .build());
    }

    private void sendTextMessage(String chatId, String text) throws TelegramApiException {
        telegramClient.execute(SendMessage.builder()
                .chatId(chatId)
                .text(text)
                .build());
    }

    @Override
    public String getBotToken() {
        return telegramBotToken;
    }

    @Override
    public LongPollingUpdateConsumer getUpdatesConsumer() {
        return this;
    }
}