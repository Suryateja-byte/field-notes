package main

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestAnalyzeNote(t *testing.T) {
	var gotNote string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/analyze-note" {
			t.Errorf("unexpected path %q", r.URL.Path)
		}
		if ct := r.Header.Get("Content-Type"); ct != "application/json" {
			t.Errorf("unexpected content-type %q", ct)
		}
		var body struct {
			Note string `json:"note"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			t.Fatalf("decode request: %v", err)
		}
		gotNote = body.Note
		w.Header().Set("Content-Type", "application/json")
		io.WriteString(w, `{
			"category": "infrastructure",
			"priority": "high",
			"priority_score": 0.82,
			"category_score": 0.91,
			"summary": "Deployment issue causing repeated timeout errors.",
			"action_item": "Review deployment logs and rollback if needed.",
			"models": {"priority_model": "pytorch", "category_model": "tensorflow"}
		}`)
	}))
	defer srv.Close()

	client := NewClient(srv.URL)
	resp, err := client.AnalyzeNote(context.Background(), "Server timeout errors after deployment")
	if err != nil {
		t.Fatalf("AnalyzeNote: %v", err)
	}

	if gotNote != "Server timeout errors after deployment" {
		t.Errorf("server received note %q", gotNote)
	}
	if resp.Category != "infrastructure" {
		t.Errorf("category = %q, want infrastructure", resp.Category)
	}
	if resp.Priority != "high" {
		t.Errorf("priority = %q, want high", resp.Priority)
	}
	if resp.PriorityScore != 0.82 {
		t.Errorf("priority_score = %v, want 0.82", resp.PriorityScore)
	}
	if resp.Models.PriorityModel != "pytorch" || resp.Models.CategoryModel != "tensorflow" {
		t.Errorf("unexpected models: %+v", resp.Models)
	}
}

func TestBatchAnalyze(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/batch-analyze" {
			t.Errorf("unexpected path %q", r.URL.Path)
		}
		var body struct {
			Notes []string `json:"notes"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			t.Fatalf("decode request: %v", err)
		}
		if len(body.Notes) != 2 {
			t.Errorf("got %d notes, want 2", len(body.Notes))
		}
		w.Header().Set("Content-Type", "application/json")
		io.WriteString(w, `{
			"count": 2,
			"results": [
				{"category":"infrastructure","priority":"high","priority_score":0.8,"category_score":0.9,"summary":"a","action_item":"b","models":{"priority_model":"pytorch","category_model":"tensorflow"}},
				{"category":"documentation","priority":"low","priority_score":0.1,"category_score":0.7,"summary":"c","action_item":"d","models":{"priority_model":"pytorch","category_model":"tensorflow"}}
			]
		}`)
	}))
	defer srv.Close()

	client := NewClient(srv.URL)
	resp, err := client.BatchAnalyze(context.Background(), []string{"one", "two"})
	if err != nil {
		t.Fatalf("BatchAnalyze: %v", err)
	}
	if resp.Count != 2 || len(resp.Results) != 2 {
		t.Fatalf("count=%d results=%d, want 2/2", resp.Count, len(resp.Results))
	}
	if resp.Results[1].Category != "documentation" {
		t.Errorf("results[1].category = %q, want documentation", resp.Results[1].Category)
	}
}

func TestAnalyzeNoteServerError(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusUnprocessableEntity)
		io.WriteString(w, `{"detail":"bad note"}`)
	}))
	defer srv.Close()

	client := NewClient(srv.URL)
	_, err := client.AnalyzeNote(context.Background(), "")
	if err == nil {
		t.Fatal("expected an error for non-200 response, got nil")
	}
	if !strings.Contains(err.Error(), "422") {
		t.Errorf("error %q should mention the 422 status", err.Error())
	}
}

func TestReadNotesFromStdin(t *testing.T) {
	notes := readNotesFromStdin(strings.NewReader("first note\n\n  second note  \n"))
	if len(notes) != 2 {
		t.Fatalf("got %d notes, want 2", len(notes))
	}
	if notes[1] != "second note" {
		t.Errorf("notes[1] = %q, want trimmed 'second note'", notes[1])
	}
}
