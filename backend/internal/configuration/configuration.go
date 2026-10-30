package configuration

import "github.com/GridexX/domaine-sonore-landing-page/internal/utils"

type Config struct {
	AdminToken      string
	Port            string
	BackendURL      string
	FrontendURL     string
	DataDirectory   string
	ImagesDirectory string
	SmtpUser        string
	SmtpFrom        string
	SmtpPassword    string
	SmtpHost        string
	SmtpPort        string
	NotionApiKey    string
	DatabaseID      string
}

// Create a static function to return a Config struct
func NewConfig() *Config {
	return &Config{
		AdminToken:      utils.GetEnv("ADMIN_TOKEN", "admin123"),
		Port:            utils.GetEnv("PORT", "8080"),
		BackendURL:      utils.GetEnv("BACKEND_URL", "http://localhost:8080"),
		FrontendURL:     utils.GetEnv("FRONTEND_URL", "http://localhost:3000"),
		DataDirectory:   utils.GetEnv("DATA_DIRECTORY", "./data"),
		ImagesDirectory: utils.GetEnv("IMAGES_DIRECTORY", "./data/uploads/images"),
		SmtpUser:        utils.GetEnv("SMTP_USER", ""),
		SmtpFrom:        utils.GetEnv("SMTP_FROM", ""),
		SmtpPassword:    utils.GetEnv("SMTP_PASSWORD", ""),
		SmtpHost:        utils.GetEnv("SMTP_HOST", ""),
		SmtpPort:        utils.GetEnv("SMTP_PORT", "587"),
		NotionApiKey:    utils.GetEnv("NOTION_API_KEY", ""),
		DatabaseID:      utils.GetEnv("DATABASE_ID", ""),
	}
}
