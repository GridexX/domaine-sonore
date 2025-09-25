package database

import (
	"context"
	"fmt"
	"time"
)

// Event is the specific data type for your blog.
type Event struct {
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

// Add Private information like the email to contact for the event, phone number, amount earned, etc.
// EventStore is a higher-level implementation for Events
type EventStore struct {
	store JsonReader[Event]
}

// NewEventStore creates a new EventStore
func NewEventStore(mapper *JsonMapper) (*EventStore, error) {
	store, err := GetStore[Event](mapper, "events")
	if err != nil {
		return nil, err
	}

	return &EventStore{store: store}, nil
}

// CreateEvent creates a new event
func (es *EventStore) CreateEvent(ctx context.Context, event Event) error {
	if event.ID == "" {
		return fmt.Errorf("event ID is required")
	}
	return es.store.Create(ctx, event.ID, event)
}

// GetEvent retrieves an event by ID
func (es *EventStore) GetEvent(ctx context.Context, id string) (Event, error) {
	return es.store.Read(ctx, id)
}

// UpdateEvent updates an existing event
func (es *EventStore) UpdateEvent(ctx context.Context, event Event) error {
	return es.store.Update(ctx, event.ID, event)
}

// DeleteEvent removes an event
func (es *EventStore) DeleteEvent(ctx context.Context, id string) error {
	return es.store.Delete(ctx, id)
}

// ListEvents returns all events
func (es *EventStore) ListEvents(ctx context.Context) ([]Event, error) {
	events, err := es.store.List(ctx)
	if err != nil {
		return nil, err
	}
	return events, nil
}

// QueryEvents uses gojq to query events with a JQ expression
func (es *EventStore) QueryEvents(ctx context.Context) ([]Event, error) {
	events, err := es.ListEvents(ctx)
	if err != nil {
		return nil, err
	}

	return events, nil
}

// 	// Convert events to interface{} for gojq
// 	data := make([]interface{}, len(events))
// 	for i, event := range events {
// 		eventBytes, _ := json.Marshal(event)
// 		var eventInterface interface{}
// 		json.Unmarshal(eventBytes, &eventInterface)
// 		data[i] = eventInterface
// 	}

// 	// Parse and compile the jq expression
// 	query, err := gojq.Parse(jqExpression)
// 	if err != nil {
// 		return nil, fmt.Errorf("failed to parse jq expression: %w", err)
// 	}

// 	code, err := gojq.Compile(query)
// 	if err != nil {
// 		return nil, fmt.Errorf("failed to compile jq expression: %w", err)
// 	}

// 	// Execute the query
// 	iter := code.Run(data)
// 	var results []Event

// 	for {
// 		v, ok := iter.Next()
// 		if !ok {
// 			break
// 		}
// 		if err, ok := v.(error); ok {
// 			return nil, err
// 		}

// 		// Convert result back to Event
// 		resultBytes, err := json.Marshal(v)
// 		if err != nil {
// 			continue
// 		}

// 		var event Event
// 		if err := json.Unmarshal(resultBytes, &event); err != nil {
// 			continue
// 		}

// 		results = append(results, event)
// 	}

// 	return results, nil
// }

// Save saves the underlying store
func (es *EventStore) Save(ctx context.Context) error {
	return es.store.Save(ctx)
}

// Close closes the underlying store
func (es *EventStore) Close() error {
	return es.store.Close()
}
