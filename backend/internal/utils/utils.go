package utils

import (
	"fmt"
	"log"
	"os"
	"time"
)

func GetEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	log.Println("Environment variable", key, "not set, using default:", defaultValue)
	return defaultValue
}

func GenEventId(eventName, location string, startDate time.Time) string {
	eventNameSlashLowerCase := ""
	for _, char := range eventName {
		if char == ' ' || char == '-' {
			eventNameSlashLowerCase += "-"
		} else if (char >= 'a' && char <= 'z') || (char >= '0' && char <= '9') {
			eventNameSlashLowerCase += string(char)
		} else if char >= 'A' && char <= 'Z' {
			eventNameSlashLowerCase += string(char + 32) // Convert to lowercase
		}
	}
	// COnveert the date to YYYYMMDD format
	dateStr := startDate.Format("20060102")

	// Lowercase location and replace spaces with dashes
	locationLower := ""
	for _, char := range location {
		if char == ' ' || char == '-' {
			locationLower += "-"
		} else if (char >= 'a' && char <= 'z') || (char >= '0' && char <= '9') {
			locationLower += string(char)
		} else if char >= 'A' && char <= 'Z' {
			locationLower += string(char + 32) // Convert to lowercase
		}
	}
	id := fmt.Sprintf("%s-%s-%s", eventNameSlashLowerCase, locationLower, dateStr)
	return id
}
