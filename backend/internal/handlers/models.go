package handlers

import (
	"time"

	db "github.com/GridexX/domaine-sonore-landing-page/internal/database"
)

type CreateEventInput struct {
	ID          string   `json:"id" validate:"alphanum"`
	ImageURL    string   `json:"imageUrl" validate:"required,url"`
	Title       string   `json:"title" validate:"required"`
	StartDate   string   `json:"startDate" validate:"required,datetime=2006-01-02T15:04:05Z07:00"`
	EndDate     string   `json:"endDate" validate:"omitempty"`
	Tags        []string `json:"tags" validate:"dive,required"`
	Location    string   `json:"location" validate:"required"`
	Content     string   `json:"content" validate:"required"`
	Description string   `json:"description" validate:"required"`
}

func (c *CreateEventInput) ToEvent() db.Event {
	startDate, _ := time.Parse(time.RFC3339, c.StartDate)
	endDate, _ := time.Parse(time.RFC3339, c.EndDate)

	return db.Event{
		ID:          c.ID,
		ImageURL:    c.ImageURL,
		Title:       c.Title,
		StartDate:   startDate,
		EndDate:     endDate,
		Tags:        c.Tags,
		Location:    c.Location,
		Content:     c.Content,
		Description: c.Description,
		CreatedAt:   time.Now().UTC(),
	}
}

type DeleteEventInput struct {
	ID string `path:"id" validate:"alphanum"`
}

type CreateUserInput struct {
	Email string `json:"email" validate:"email"`
}
