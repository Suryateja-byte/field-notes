package com.fieldnotes.ai;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.util.concurrent.TimeUnit;
import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;
import okhttp3.ResponseBody;

/**
 * Typed Java client for the Field Notes AI Triage Engine.
 *
 * <p>Uses OkHttp for transport and Jackson for JSON (de)serialization.
 *
 * <pre>{@code
 * FieldNotesAiClient client = new FieldNotesAiClient("http://localhost:8001");
 * AnalyzeNoteResponse result = client.analyzeNote("Server timeout errors after deployment");
 * System.out.println(result.getCategory() + " / " + result.getPriority());
 * }</pre>
 */
public class FieldNotesAiClient {

    private static final MediaType JSON = MediaType.get("application/json");

    private final String baseUrl;
    private final OkHttpClient httpClient;
    private final ObjectMapper objectMapper;

    public FieldNotesAiClient(String baseUrl) {
        this(baseUrl, defaultHttpClient());
    }

    public FieldNotesAiClient(String baseUrl, OkHttpClient httpClient) {
        this.baseUrl = stripTrailingSlash(baseUrl);
        this.httpClient = httpClient;
        this.objectMapper =
                new ObjectMapper().configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }

    private static OkHttpClient defaultHttpClient() {
        return new OkHttpClient.Builder()
                .connectTimeout(10, TimeUnit.SECONDS)
                .readTimeout(15, TimeUnit.SECONDS)
                .build();
    }

    private static String stripTrailingSlash(String url) {
        if (url == null || url.isEmpty()) {
            throw new IllegalArgumentException("baseUrl must not be empty");
        }
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }

    /** Convenience overload that wraps the note text in a request. */
    public AnalyzeNoteResponse analyzeNote(String note) throws IOException {
        return analyzeNote(new AnalyzeNoteRequest(note));
    }

    /**
     * Triage a single note via {@code POST /analyze-note}.
     *
     * @throws IOException if the request fails or the service returns a non-2xx status
     */
    public AnalyzeNoteResponse analyzeNote(AnalyzeNoteRequest request) throws IOException {
        byte[] payload = objectMapper.writeValueAsBytes(request);
        Request httpRequest =
                new Request.Builder()
                        .url(baseUrl + "/analyze-note")
                        .post(RequestBody.create(payload, JSON))
                        .build();

        try (Response response = httpClient.newCall(httpRequest).execute()) {
            ResponseBody body = response.body();
            String text = body != null ? body.string() : "";
            if (!response.isSuccessful()) {
                throw new IOException(
                        "analyze-note failed: HTTP " + response.code() + " " + text);
            }
            return objectMapper.readValue(text, AnalyzeNoteResponse.class);
        }
    }
}
