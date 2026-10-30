package database

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"time"

	"github.com/jomei/notionapi"
)

// This is the event record stored in Notion

type NotionProperties struct {
	TotalEarninigs struct {
		Number float64 `json:"number"`
	} `json:"Total Earnings"`
	Name struct {
		Title []struct {
			Text struct {
				Content string `json:"content"`
			} `json:"text"`
		} `json:"title"`
	} `json:"Name"`
	SetDuration struct {
		Number float64 `json:"number"`
	} `json:"Set Duration"`
	EventDate struct {
		Date struct {
			Start string `json:"start"`
			End   string `json:"end"`
		} `json:"date"`
	} `json:"Date"`
	MyEarnings struct {
		Formula struct {
			Number float64 `json:"number"`
		} `json:"formula"`
	} `json:"My Earnings"`
	NetEarnings struct {
		Formula struct {
			Number float64 `json:"number"`
		} `json:"formula"`
	} `json:"Net Earnings"`
	GigType struct {
		Select struct {
			Name string `json:"name"`
		} `json:"select"`
	} `json:"Gig Type"`
	ImageURL struct {
		URL string `json:"url"`
	} `json:"Image URL"`
	Description struct {
		RichText []struct {
			Text struct {
				Content string `json:"content"`
			} `json:"text"`
		} `json:"rich_text"`
	} `json:"Description"`
	Content struct {
		RichText []struct {
			Text struct {
				Content string `json:"content"`
			} `json:"text"`
		} `json:"rich_text"`
	} `json:"Content"`
	// TODO: Find a way to parse location as the relation in the API is not retrieved
	// Location struct {
	// 	RichText []struct {
	// 	} `json:"rich_text"`
	// 	]
}

type EventI interface {
	ToPrivateEvent() PrivateEvent
	ToPublicEvent() PublicEvent
}

type NotionEvent struct {
	ID          string           `json:"id"`
	CreatedTime time.Time        `json:"created_time"`
	Properties  NotionProperties `json:"properties"`
}

type PublicEvent struct {
	ID          string    `json:"id"`
	ImageURL    string    `json:"imageUrl"`
	Title       string    `json:"title"`
	Tags        []string  `json:"tags"`
	Location    string    `json:"location"`
	Description string    `json:"description"`
	Content     string    `json:"content"`
	StartDate   time.Time `json:"startDate"`
	EndDate     time.Time `json:"endDate"`
	CreatedAt   time.Time `json:"createdAt"`
}

type PrivateEvent struct {
	ID            string    `json:"id"`
	Name          string    `json:"title"`
	TotalEarnings float64   `json:"totalEarnings"`
	SetDuration   float64   `json:"setDuration"`
	StartDate     time.Time `json:"startDate"`
	EndDate       time.Time `json:"endDate"`
	MyEarnings    float64   `json:"myEarnings"`
	NetEarnings   float64   `json:"netEarnings"`
	GigType       string    `json:"gigType"`
	Tags          []string  `json:"tags"`
	Location      string    `json:"location"`
	CreatedAt     time.Time `json:"createdAt"`
	ImageURL      string    `json:"imageUrl"`
	Description   string    `json:"description"`
	Content       string    `json:"content"`
}

// Implement EventI for PrivateEvent
func (pe PrivateEvent) ToPrivateEvent() PrivateEvent {
	return pe
}

func (pe PrivateEvent) ToPublicEvent() PublicEvent {
	return PublicEvent{
		ID:          pe.ID,
		ImageURL:    pe.ImageURL,
		Title:       pe.Name,
		Tags:        pe.Tags,
		Location:    pe.Location,
		Description: pe.Description,
		Content:     pe.Content,
		StartDate:   pe.StartDate,
		EndDate:     pe.EndDate,
		CreatedAt:   pe.CreatedAt,
	}
}

func (pe PublicEvent) ToPrivateEvent() PrivateEvent {
	return PrivateEvent{
		ID:          pe.ID,
		Name:        pe.Title,
		Tags:        pe.Tags,
		Location:    pe.Location,
		Description: pe.Description,
		Content:     pe.Content,
		StartDate:   pe.StartDate,
		EndDate:     pe.EndDate,
		CreatedAt:   pe.CreatedAt,
		ImageURL:    pe.ImageURL,
	}
}

func (pe PublicEvent) ToPublicEvent() PublicEvent {
	return pe
}

func parseNotionDate(dateStr string, potentialStartDate *time.Time) (time.Time, error) {
	var startDate time.Time
	var err error = nil

	if dateStr == "" {
		log.Printf("DEBUG: Start date is empty, using current time")
		if potentialStartDate != nil {
			return *potentialStartDate, nil
		}
		startDate = time.Now()
	} else {
		// Try parsing with multiple date formats
		formats := []string{
			time.RFC3339Nano,                // "2006-01-02T15:04:05.999999999Z07:00" - handles milliseconds
			time.RFC3339,                    // "2006-01-02T15:04:05Z07:00" - fallback without milliseconds
			"2006-01-02T15:04:05.000Z07:00", // Notion format with milliseconds
			"2006-01-02T15:04:05Z07:00",     // Without milliseconds
			"2006-01-02",                    // "2006-01-02" - date only format
		}

		parsed := false
		for _, format := range formats {
			startDate, err = time.Parse(format, dateStr)
			if err == nil {
				log.Printf("DEBUG: Successfully parsed start date with format: %s -> %v", format, startDate)
				parsed = true
				break
			}
		}

		if !parsed {
			// If all parsing fails, use current time as fallback
			log.Printf("DEBUG: Failed to parse start date '%s', using current time. Last error: %v", dateStr, err)
			startDate = time.Now()
		}

	}
	return startDate, err
}

func (ne *NotionEvent) ToPrivateEvent() PrivateEvent {
	// Parse the start and end dates
	// Notion returns dates in RFC3339 format with milliseconds: "2025-10-10T21:00:00.000+02:00"
	var startDate, endDate time.Time
	var err error

	// Debug: Log the raw date strings
	log.Printf("DEBUG: NotionEvent ID: %s, Name: %s", ne.ID, ne.Properties.Name.Title[0].Text.Content)
	log.Printf("DEBUG: Parsing dates - Start: '%s', End: '%s', Created: '%s'", ne.Properties.EventDate.Date.Start, ne.Properties.EventDate.Date.End, ne.CreatedTime)
	startDate, err = parseNotionDate(ne.Properties.EventDate.Date.Start, nil)
	if err != nil {
		log.Printf("DEBUG: Error parsing start date: %v", err)
	}
	endDate, err = parseNotionDate(ne.Properties.EventDate.Date.End, &startDate)
	if err != nil {
		log.Printf("DEBUG: Error parsing end date: %v", err)
	}
	// createdAt, err = parseNotionDate(ne.CreatedTime)
	// if err != nil {
	// 	log.Printf("DEBUG: Error parsing created time: %v", err)
	// }

	desc := ""
	if len(ne.Properties.Description.RichText) > 0 {
		desc = ne.Properties.Description.RichText[0].Text.Content
	}

	content := ""
	if len(ne.Properties.Content.RichText) > 0 {
		content = ne.Properties.Content.RichText[0].Text.Content
	}

	return PrivateEvent{
		ID:            ne.ID,
		Name:          ne.Properties.Name.Title[0].Text.Content,
		TotalEarnings: ne.Properties.TotalEarninigs.Number,
		SetDuration:   ne.Properties.SetDuration.Number,
		StartDate:     startDate,
		EndDate:       endDate,
		MyEarnings:    ne.Properties.MyEarnings.Formula.Number,
		NetEarnings:   ne.Properties.NetEarnings.Formula.Number,
		GigType:       ne.Properties.GigType.Select.Name,
		Description:   desc,
		ImageURL:      ne.Properties.ImageURL.URL,
		Content:       content,
		Tags:          []string{ne.Properties.GigType.Select.Name}, // Using GigType as a tag for simplicity
		Location:      "",                                          // Location parsing not implemented
		CreatedAt:     ne.CreatedTime,
	}
}

type NotionEventStore struct {
	client     *notionapi.Client
	databaseID notionapi.DatabaseID
}

func NewNotionEventStore(apiKey, databaseID string) (*NotionEventStore, error) {

	client := notionapi.NewClient(notionapi.Token(apiKey))
	dbId := notionapi.DatabaseID(databaseID)
	_, err := client.Database.Get(context.Background(), dbId)
	if err != nil {
		return nil, err
	}
	return &NotionEventStore{
		client:     client,
		databaseID: dbId,
	}, nil
}

func (nes *NotionEventStore) GetEvent(ctx context.Context, id string) (EventI, error) {
	page, err := nes.client.Page.Get(ctx, notionapi.PageID(id))
	if err != nil {
		return nil, err
	}
	ne := NotionEvent{ID: page.ID.String(), CreatedTime: page.CreatedTime}
	jsonBytes, err := json.Marshal(page.Properties)
	if err != nil {
		return nil, errors.New("Error marshaling the properties of the notion page: " + err.Error())
	}
	// Convert the properties to NotionEvent
	if err := json.Unmarshal(jsonBytes, &ne.Properties); err != nil {
		return nil, errors.New("Error parsing the properties of the notion page: " + err.Error())
	}
	return ne.ToPrivateEvent(), nil
}

func (nes *NotionEventStore) ListEvents(ctx context.Context) ([]EventI, error) {
	events, err := nes.client.Database.Query(ctx, nes.databaseID, &notionapi.DatabaseQueryRequest{})
	if err != nil {
		return nil, err
	}
	log.Println("DEBUG: Retrieved events from Notion:", len(events.Results))
	parsedEvents := make([]PrivateEvent, 0, len(events.Results))
	for _, page := range events.Results {
		ne := NotionEvent{ID: page.ID.String(), CreatedTime: page.CreatedTime}
		jsonBytes, err := json.Marshal(page.Properties)
		if err != nil {
			return nil, errors.New("Error marshaling the properties of the notion page: " + err.Error())
		}
		// Convert the properties to NotionEvent
		if err := json.Unmarshal(jsonBytes, &ne.Properties); err != nil {
			return nil, errors.New("Error parsing the properties of the notion page: " + err.Error())
		}
		parsedEvents = append(parsedEvents, ne.ToPrivateEvent())
	}
	// Convert []PrivateEvent to []EventI
	eventInterfaces := make([]EventI, len(parsedEvents))
	for i, e := range parsedEvents {
		eventInterfaces[i] = e
	}
	return eventInterfaces, nil
}
