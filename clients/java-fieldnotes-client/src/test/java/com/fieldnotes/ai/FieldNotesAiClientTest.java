package com.fieldnotes.ai;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import okhttp3.mockwebserver.RecordedRequest;
import org.junit.jupiter.api.Test;

class FieldNotesAiClientTest {

    private static final String SAMPLE_RESPONSE =
            "{"
                    + "\"category\":\"infrastructure\","
                    + "\"priority\":\"high\","
                    + "\"priority_score\":0.82,"
                    + "\"category_score\":0.91,"
                    + "\"summary\":\"Deployment issue causing repeated timeout errors.\","
                    + "\"action_item\":\"Review deployment logs and rollback if needed.\","
                    + "\"models\":{\"priority_model\":\"pytorch\",\"category_model\":\"tensorflow\"}"
                    + "}";

    @Test
    void analyzeNoteParsesResponseAndSendsNote() throws Exception {
        try (MockWebServer server = new MockWebServer()) {
            server.enqueue(
                    new MockResponse()
                            .setHeader("Content-Type", "application/json")
                            .setBody(SAMPLE_RESPONSE));
            server.start();

            FieldNotesAiClient client = new FieldNotesAiClient(server.url("/").toString());
            AnalyzeNoteResponse response =
                    client.analyzeNote("Server timeout errors after deployment");

            assertEquals("infrastructure", response.getCategory());
            assertEquals("high", response.getPriority());
            assertEquals(0.82, response.getPriorityScore(), 1e-9);
            assertEquals(0.91, response.getCategoryScore(), 1e-9);
            assertEquals("pytorch", response.getModels().getPriorityModel());
            assertEquals("tensorflow", response.getModels().getCategoryModel());

            RecordedRequest recorded = server.takeRequest();
            assertEquals("POST", recorded.getMethod());
            assertEquals("/analyze-note", recorded.getPath());
            assertTrue(
                    recorded.getBody().readUtf8().contains("Server timeout errors after deployment"));
        }
    }

    @Test
    void analyzeNoteThrowsOnNon2xx() throws Exception {
        try (MockWebServer server = new MockWebServer()) {
            server.enqueue(new MockResponse().setResponseCode(422).setBody("{\"detail\":\"bad\"}"));
            server.start();

            FieldNotesAiClient client = new FieldNotesAiClient(server.url("/").toString());
            IOException error =
                    assertThrows(IOException.class, () -> client.analyzeNote("anything"));
            assertTrue(error.getMessage().contains("422"));
        }
    }

    @Test
    void responseModelRoundTripsSnakeCaseJson() throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        AnalyzeNoteResponse parsed = mapper.readValue(SAMPLE_RESPONSE, AnalyzeNoteResponse.class);
        assertEquals(0.82, parsed.getPriorityScore(), 1e-9);
        assertEquals("Review deployment logs and rollback if needed.", parsed.getActionItem());

        // Serializing the request uses the snake_case "note" field.
        String requestJson = mapper.writeValueAsString(new AnalyzeNoteRequest("hello"));
        assertTrue(requestJson.contains("\"note\":\"hello\""));
        assertFalse(requestJson.contains("priority_score"));
    }
}
