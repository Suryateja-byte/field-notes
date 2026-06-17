// Command go-fieldnotes-cli is a small CLI for the Field Notes AI Triage
// Engine. It calls the FastAPI service over HTTP and prints the triage result.
//
// Usage:
//
//	go run ./clients/go-fieldnotes-cli --note "Server timeout errors after deployment"
//	go run ./clients/go-fieldnotes-cli --url http://localhost:8001 --compare --note "..."
//	printf "note one\nnote two\n" | go run ./clients/go-fieldnotes-cli --batch
package main

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
	"time"
)

const defaultBaseURL = "http://localhost:8001"

// Models reports which framework backed each part of a result.
type Models struct {
	PriorityModel string `json:"priority_model"`
	CategoryModel string `json:"category_model"`
}

// AnalyzeResponse is the triage result for a single note.
type AnalyzeResponse struct {
	Category      string  `json:"category"`
	Priority      string  `json:"priority"`
	PriorityScore float64 `json:"priority_score"`
	CategoryScore float64 `json:"category_score"`
	Summary       string  `json:"summary"`
	ActionItem    string  `json:"action_item"`
	Models        Models  `json:"models"`
}

// BatchResponse is the result of a batch request.
type BatchResponse struct {
	Count   int               `json:"count"`
	Results []AnalyzeResponse `json:"results"`
}

// CompareResponse is the result of /compare-models.
type CompareResponse struct {
	Note     string          `json:"note"`
	Neural   AnalyzeResponse `json:"neural"`
	Baseline struct {
		Category      string  `json:"category"`
		Priority      string  `json:"priority"`
		PriorityScore float64 `json:"priority_score"`
		CategoryScore float64 `json:"category_score"`
	} `json:"baseline"`
	Agreement struct {
		CategoryMatch bool `json:"category_match"`
		PriorityMatch bool `json:"priority_match"`
	} `json:"agreement"`
}

// Client talks to the triage service.
type Client struct {
	BaseURL string
	HTTP    *http.Client
}

// NewClient returns a Client for the given base URL.
func NewClient(baseURL string) *Client {
	return &Client{
		BaseURL: strings.TrimRight(baseURL, "/"),
		HTTP:    &http.Client{Timeout: 15 * time.Second},
	}
}

// post sends body as JSON to path and decodes the JSON response into out.
func (c *Client) post(ctx context.Context, path string, body, out any) error {
	payload, err := json.Marshal(body)
	if err != nil {
		return fmt.Errorf("encode request: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.BaseURL+path, bytes.NewReader(payload))
	if err != nil {
		return fmt.Errorf("build request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := c.HTTP.Do(req)
	if err != nil {
		return fmt.Errorf("call %s: %w", path, err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		snippet, _ := io.ReadAll(io.LimitReader(resp.Body, 512))
		return fmt.Errorf("%s returned %d: %s", path, resp.StatusCode, strings.TrimSpace(string(snippet)))
	}

	if err := json.NewDecoder(resp.Body).Decode(out); err != nil {
		return fmt.Errorf("decode response: %w", err)
	}
	return nil
}

// AnalyzeNote triages a single note.
func (c *Client) AnalyzeNote(ctx context.Context, note string) (*AnalyzeResponse, error) {
	var out AnalyzeResponse
	if err := c.post(ctx, "/analyze-note", map[string]string{"note": note}, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// BatchAnalyze triages a batch of notes.
func (c *Client) BatchAnalyze(ctx context.Context, notes []string) (*BatchResponse, error) {
	var out BatchResponse
	if err := c.post(ctx, "/batch-analyze", map[string][]string{"notes": notes}, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// CompareModels runs a note through the neural pipeline and the baseline.
func (c *Client) CompareModels(ctx context.Context, note string) (*CompareResponse, error) {
	var out CompareResponse
	if err := c.post(ctx, "/compare-models", map[string]string{"note": note}, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

func printResult(r *AnalyzeResponse) {
	fmt.Printf("category : %s (%.2f)\n", r.Category, r.CategoryScore)
	fmt.Printf("priority : %s (%.2f)\n", r.Priority, r.PriorityScore)
	fmt.Printf("summary  : %s\n", r.Summary)
	fmt.Printf("action   : %s\n", r.ActionItem)
	fmt.Printf("models   : priority=%s category=%s\n", r.Models.PriorityModel, r.Models.CategoryModel)
}

// readNotesFromStdin reads one note per non-empty line.
func readNotesFromStdin(r io.Reader) []string {
	var notes []string
	scanner := bufio.NewScanner(r)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line != "" {
			notes = append(notes, line)
		}
	}
	return notes
}

func run(args []string, stdin io.Reader, stdout io.Writer) error {
	fs := flag.NewFlagSet("go-fieldnotes-cli", flag.ContinueOnError)
	fs.SetOutput(stdout)
	note := fs.String("note", "", "note text to analyze")
	url := fs.String("url", defaultBaseURL, "base URL of the triage service")
	batch := fs.Bool("batch", false, "read notes from stdin (one per line) and batch-analyze")
	compare := fs.Bool("compare", false, "compare the neural pipeline against the keyword baseline")
	if err := fs.Parse(args); err != nil {
		return err
	}

	client := NewClient(*url)
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()

	switch {
	case *batch:
		notes := readNotesFromStdin(stdin)
		if len(notes) == 0 {
			return fmt.Errorf("--batch given but no notes were read from stdin")
		}
		resp, err := client.BatchAnalyze(ctx, notes)
		if err != nil {
			return err
		}
		fmt.Fprintf(stdout, "analyzed %d notes:\n", resp.Count)
		for i, r := range resp.Results {
			fmt.Fprintf(stdout, "\n[%d] %s\n", i+1, notes[i])
			r := r
			printResult(&r)
		}
		return nil

	case *compare:
		if strings.TrimSpace(*note) == "" {
			return fmt.Errorf("--note is required")
		}
		resp, err := client.CompareModels(ctx, *note)
		if err != nil {
			return err
		}
		fmt.Fprintf(stdout, "neural   -> category=%s priority=%s\n", resp.Neural.Category, resp.Neural.Priority)
		fmt.Fprintf(stdout, "baseline -> category=%s priority=%s\n", resp.Baseline.Category, resp.Baseline.Priority)
		fmt.Fprintf(stdout, "agreement: category=%t priority=%t\n", resp.Agreement.CategoryMatch, resp.Agreement.PriorityMatch)
		return nil

	default:
		if strings.TrimSpace(*note) == "" {
			return fmt.Errorf("--note is required (or pass --batch to read from stdin)")
		}
		resp, err := client.AnalyzeNote(ctx, *note)
		if err != nil {
			return err
		}
		printResult(resp)
		return nil
	}
}

func main() {
	if err := run(os.Args[1:], os.Stdin, os.Stdout); err != nil {
		fmt.Fprintln(os.Stderr, "error:", err)
		os.Exit(1)
	}
}
