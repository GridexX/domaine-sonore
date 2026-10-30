package main

import (
	"log"

	"github.com/GridexX/domaine-sonore-landing-page/internal/configuration"
	h "github.com/GridexX/domaine-sonore-landing-page/internal/handlers"
	"github.com/GridexX/domaine-sonore-landing-page/internal/middleware"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/loopfz/gadgeto/tonic"
)

func main() {

	// Setup Gin router
	r := gin.Default()

	// Only used for debug, print out all env variables
	r.Use(gin.Logger())
	r.Use(gin.Recovery())
	// CORS middleware
	conf := configuration.NewConfig()
	frontendURL := conf.FrontendURL
	allowedOrigins := []string{frontendURL}

	// Add localhost for development if we're not already using it
	if frontendURL != "http://localhost:3000" {
		allowedOrigins = append(allowedOrigins, "http://localhost:3000")
	}

	r.Use(cors.New(cors.Config{
		AllowOrigins:     allowedOrigins,
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))
	handler, err := h.NewHandler()
	if err != nil {
		panic(err)
	}

	// Regiter routes
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status": "OK",
		})
	})

	// Serve static files (uploaded images)
	r.Static("/uploads", "./data/uploads")

	r.GET("/events", middleware.PassVariableIfAdminToken(), tonic.Handler(handler.GetEvents, 200))
	r.GET("/events/:id", tonic.Handler(handler.GetEvent, 200))
	r.POST("/events", middleware.AuthMiddleware(), tonic.Handler(handler.CreateEvent, 201))
	r.POST("/api/events", handler.CreateEventWithUpload)    // New multipart form endpoint (auth handled internally)
	r.PUT("/api/events/:id", handler.UpdateEventWithUpload) // Update event with upload (auth handled internally)
	r.POST("/api/login", tonic.Handler(handler.Login, 200))
	r.PUT("/events/:id", middleware.AuthMiddleware(), tonic.Handler(handler.UpdateEvent, 200))
	r.DELETE("/events/:id", middleware.AuthMiddleware(), handler.DeleteEvent)

	// Routes for the users
	r.POST("/users", tonic.Handler(handler.CreateUser, 201))
	r.GET("/api/users", middleware.AuthMiddleware(), tonic.Handler(handler.ListUsers, 200))
	port := conf.Port
	log.Printf("Server starting on port %s", port)
	r.Run(":" + port)
}
