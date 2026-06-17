package com.fieldnotes.ai;

/**
 * Request body for {@code POST /analyze-note}: a single field note to triage.
 */
public class AnalyzeNoteRequest {

    private String note;

    public AnalyzeNoteRequest() {
        // Default constructor for Jackson.
    }

    public AnalyzeNoteRequest(String note) {
        this.note = note;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }
}
