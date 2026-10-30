package handlers

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/GridexX/domaine-sonore-landing-page/internal/configuration"
	db "github.com/GridexX/domaine-sonore-landing-page/internal/database"
	"github.com/GridexX/domaine-sonore-landing-page/internal/utils"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type Handler struct {
	eventstore  *db.EventStore
	eventstore2 *db.NotionEventStore
	conf        *configuration.Config
	userhandler *UserHandler
}

func NewHandler() (*Handler, error) {
	conf := configuration.NewConfig()
	eventstore, err := db.NewEventStore(db.NewJsonMapper(conf.DataDirectory))
	if err != nil {
		return nil, err
	}

	eventstore2, err := db.NewNotionEventStore(conf.NotionApiKey, conf.DatabaseID)
	if err != nil {
		return nil, err
	}

	// Create uploads directory if it doesn't exist
	if err := os.MkdirAll(conf.ImagesDirectory, 0755); err != nil {
		return nil, err
	}
	userhandler, err := NewUserHandler()
	if err != nil {
		return nil, err
	}

	return &Handler{eventstore: eventstore, eventstore2: eventstore2, conf: conf, userhandler: userhandler}, nil
}

func (h *Handler) CreateUser(c *gin.Context, userDTO *CreateUserInput) (db.User, error) {
	return h.userhandler.CreateUser(c, userDTO)
}

func (h *Handler) ListUsers(c *gin.Context) ([]db.User, error) {
	return h.userhandler.ListUsers(c)
}

type LoginInput struct {
	Token string `json:"token" validate:"required,min=8"`
}

func (h *Handler) Login(c *gin.Context, input *LoginInput) error {
	log.Printf("Login attempt with token: %s", input.Token)
	if input.Token != os.Getenv("ADMIN_TOKEN") {
		c.JSON(http.StatusForbidden, gin.H{"error": "Invalid token"})
		return nil
	}
	c.JSON(http.StatusOK, gin.H{"message": "Login successful"})
	return nil
}

func (h *Handler) GetEvents(c *gin.Context) ([]db.EventI, error) {
	isAdmin, ok := c.Get("isAdmin")
	e, err := h.eventstore2.ListEvents(c.Request.Context())
	if err != nil {
		return nil, err
	}

	events := make([]db.EventI, len(e))
	for i, ev := range e {
		var event db.EventI
		if ok && isAdmin.(bool) {
			event = ev.ToPrivateEvent()
		} else {
			event = ev.ToPublicEvent()
		}
		// Add the backend URL to the image path if the URL is relative
		switch evt := event.(type) {
		case db.PrivateEvent:
			if len(evt.ImageURL) > 0 && evt.ImageURL[0] == '/' {
				evt.ImageURL = fmt.Sprintf("%s%s", h.conf.BackendURL, evt.ImageURL)
				event = evt
			}
		case db.PublicEvent:
			if len(evt.ImageURL) > 0 && evt.ImageURL[0] == '/' {
				evt.ImageURL = fmt.Sprintf("%s%s", h.conf.BackendURL, evt.ImageURL)
				event = evt
			}
		}
		events[i] = event
	}
	return events, nil
}

func (h *Handler) GetEvent(c *gin.Context) (db.EventI, error) {
	var resp db.EventI
	id := c.Param("id")
	if id == "" {
		return resp, errors.New("event ID is required")
	}

	e, err := h.eventstore2.GetEvent(c.Request.Context(), id)
	if err != nil {
		return resp, err
	}
	event := e.ToPrivateEvent()
	// Add the backend URL to the image path if the URL is relative
	if len(event.ImageURL) > 0 && event.ImageURL[0] == '/' {
		event.ImageURL = fmt.Sprintf("%s%s", h.conf.BackendURL, event.ImageURL)
	}

	return event, nil
}

// TODO
func (h *Handler) CreateEvent(c *gin.Context, eventDTO *CreateEventInput) (db.Event, error) {
	eventDB, _ := h.eventstore.GetEvent(c.Request.Context(), eventDTO.ID)
	if eventDB.ID != "" {
		return db.Event{}, c.Error(errors.New("event with this ID already exists")).SetMeta("Event with this ID already exists")
	}
	if err := h.eventstore.CreateEvent(c.Request.Context(), eventDTO.ToEvent()); err != nil {
		return db.Event{}, err
	}
	return eventDTO.ToEvent(), nil
}

func (h *Handler) CreateEventWithUpload(c *gin.Context) {
	// Parse multipart form
	err := c.Request.ParseMultipartForm(10 << 20) // 10 MB limit
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to parse form"})
		return
	}

	// Validate admin token
	token := c.Request.FormValue("token")
	if token == "" || len(token) < 8 {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid admin token"})
		return
	}

	// Extract form values
	title := c.Request.FormValue("title")
	description := c.Request.FormValue("description")
	content := c.Request.FormValue("content")
	location := c.Request.FormValue("location")
	startDate := c.Request.FormValue("startDate")
	endDate := c.Request.FormValue("endDate")
	tagsJSON := c.Request.FormValue("tags")

	// Debug logging
	log.Printf("Received form data - Title: %s, StartDate: %s, EndDate: %s", title, startDate, endDate)

	// Basic validation
	if title == "" || description == "" || content == "" || location == "" || startDate == "" || endDate == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Missing required fields"})
		return
	}

	// Parse tags (using proper JSON unmarshaling)
	var tags []string
	if tagsJSON != "" {
		if err := json.Unmarshal([]byte(tagsJSON), &tags); err != nil {
			// Fallback to simple parsing if JSON fails
			tagsJSON = strings.Trim(tagsJSON, "[]\"")
			if tagsJSON != "" {
				tags = strings.Split(tagsJSON, "\",\"")
				for i := range tags {
					tags[i] = strings.Trim(tags[i], "\"")
				}
			}
		}
	}

	// Handle image upload
	var imageURL string
	file, header, err := c.Request.FormFile("image")
	if err == nil {
		defer file.Close()

		// Validate file type
		if !isValidImageType(header) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid image type"})
			return
		}

		// Generate unique filename
		ext := filepath.Ext(header.Filename)
		filename := uuid.New().String() + ext
		imagePath := filepath.Join(h.conf.ImagesDirectory, filename)

		// Save file
		if err := saveUploadedFile(file, imagePath); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save image"})
			return
		}

		// Set image URL (adjust based on your server setup)
		imageURL = fmt.Sprintf("/uploads/images/%s", filename)
	} else {
		// Default image or handle missing image
		imageURL = "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80"
	}

	// Parse dates
	// datetime-local format: "2025-09-18T11:00"
	// We need to add timezone info for proper parsing
	log.Printf("Parsing start date: %s", startDate)
	startDateTime, err := time.Parse("2006-01-02T15:04", startDate)
	if err != nil {
		log.Printf("Failed to parse start date '%s': %v", startDate, err)
		c.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Invalid start date format: %s", err.Error())})
		return
	}

	log.Printf("Parsing end date: %s", endDate)
	endDateTime, err := time.Parse("2006-01-02T15:04", endDate)
	if err != nil {
		log.Printf("Failed to parse end date '%s': %v", endDate, err)
		c.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Invalid end date format: %s", err.Error())})
		return
	}

	// Validate date logic
	if endDateTime.Before(startDateTime) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "End date must be after start date"})
		return
	}

	// Create event
	event := db.Event{
		ID:          utils.GenEventId(title, location, startDateTime),
		ImageURL:    imageURL,
		Title:       title,
		Description: description,
		Content:     content,
		Location:    location,
		StartDate:   startDateTime,
		EndDate:     endDateTime,
		Tags:        tags,
		CreatedAt:   time.Now().UTC(),
	}

	if err := h.eventstore.CreateEvent(c.Request.Context(), event); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create event"})
		return
	}

	c.JSON(http.StatusCreated, event)
}

func (h *Handler) UpdateEvent(c *gin.Context, eventDTO *CreateEventInput) (db.Event, error) {
	if err := h.eventstore.UpdateEvent(c.Request.Context(), eventDTO.ToEvent()); err != nil {
		return db.Event{}, err
	}
	return eventDTO.ToEvent(), nil
}

func (h *Handler) UpdateEventWithUpload(c *gin.Context) {
	// Token validation
	token := c.PostForm("token")
	if token != h.conf.AdminToken {
		c.JSON(http.StatusForbidden, gin.H{"error": "Invalid token"})
		return
	}

	// Get event ID from URL
	eventID := c.Param("id")
	if eventID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Event ID is required"})
		return
	}

	// Check if event exists
	existingEvent, err := h.eventstore.GetEvent(c.Request.Context(), eventID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
		return
	}

	// Get form data
	title := c.PostForm("title")
	description := c.PostForm("description")
	content := c.PostForm("content")
	location := c.PostForm("location")
	startDate := c.PostForm("startDate")
	endDate := c.PostForm("endDate")
	tagsJSON := c.PostForm("tags")

	log.Printf("Received update data: title=%s, description=%s, location=%s", title, description, location)
	log.Printf("Received dates: start=%s, end=%s", startDate, endDate)
	log.Printf("Received tags: %s", tagsJSON)

	// Validate required fields
	if title == "" || description == "" || content == "" || location == "" || startDate == "" || endDate == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Missing required fields"})
		return
	}

	// Parse tags
	var tags []string
	if tagsJSON != "" {
		if err := json.Unmarshal([]byte(tagsJSON), &tags); err != nil {
			// Fallback to simple parsing if JSON fails
			tagsJSON = strings.Trim(tagsJSON, "[]\"")
			if tagsJSON != "" {
				tags = strings.Split(tagsJSON, "\",\"")
				for i := range tags {
					tags[i] = strings.Trim(tags[i], "\"")
				}
			}
		}
	}

	// Handle image upload (optional for updates)
	var imageURL string = existingEvent.ImageURL // Keep existing image by default
	file, header, err := c.Request.FormFile("image")
	if err == nil {
		defer file.Close()

		// Validate file type
		if !isValidImageType(header) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid image type"})
			return
		}

		// Generate unique filename
		ext := filepath.Ext(header.Filename)
		filename := uuid.New().String() + ext
		imagePath := filepath.Join(h.conf.ImagesDirectory, filename)

		// Save file
		if err := saveUploadedFile(file, imagePath); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save image"})
			return
		}

		// Update image URL
		imageURL = fmt.Sprintf("/uploads/images/%s", filename)

		// Clean up old image file if it was uploaded (not a default URL)
		if strings.HasPrefix(existingEvent.ImageURL, "/uploads/images/") {
			oldImagePath := filepath.Join(".", existingEvent.ImageURL)
			if err := os.Remove(oldImagePath); err != nil {
				log.Printf("Warning: Failed to remove old image file: %v", err)
			}
		}
	}

	// Parse dates
	log.Printf("Parsing start date: %s", startDate)
	startDateTime, err := time.Parse("2006-01-02T15:04", startDate)
	if err != nil {
		log.Printf("Failed to parse start date '%s': %v", startDate, err)
		c.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Invalid start date format: %s", err.Error())})
		return
	}

	log.Printf("Parsing end date: %s", endDate)
	endDateTime, err := time.Parse("2006-01-02T15:04", endDate)
	if err != nil {
		log.Printf("Failed to parse end date '%s': %v", endDate, err)
		c.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Invalid end date format: %s", err.Error())})
		return
	}

	// Validate date logic
	if endDateTime.Before(startDateTime) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "End date must be after start date"})
		return
	}

	// Create updated event
	updatedEvent := db.Event{
		ID:          eventID,
		ImageURL:    imageURL,
		Title:       title,
		Description: description,
		Content:     content,
		Location:    location,
		StartDate:   startDateTime,
		EndDate:     endDateTime,
		Tags:        tags,
		CreatedAt:   existingEvent.CreatedAt, // Keep original creation time
	}

	if err := h.eventstore.UpdateEvent(c.Request.Context(), updatedEvent); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update event"})
		return
	}

	c.JSON(http.StatusOK, updatedEvent)
}

func (h *Handler) DeleteEvent(c *gin.Context) {
	// Find the associated image and delete it
	id := c.Param("id")
	if id == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Event ID is required"})
	}
	event, err := h.eventstore.GetEvent(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
	}
	if strings.HasPrefix(event.ImageURL, "/uploads/images/") {
		imagePath := filepath.Join(".", event.ImageURL)
		if err := os.Remove(imagePath); err != nil {
			log.Printf("Warning: Failed to remove image file: %v", err)
		}
	}
	// Delete the event
	if err := h.eventstore.DeleteEvent(c.Request.Context(), event.ID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete event"})
		return
	}
	c.JSON(http.StatusNoContent, nil)
}

// Helper functions
func isValidImageType(header *multipart.FileHeader) bool {
	contentType := header.Header.Get("Content-Type")
	return strings.HasPrefix(contentType, "image/")
}

func saveUploadedFile(file multipart.File, dst string) error {
	out, err := os.Create(dst)
	if err != nil {
		return err
	}
	defer out.Close()

	_, err = io.Copy(out, file)
	return err
}
