package database

import (
	"container/list"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"sync"
	"time"
)

const (
	// MaxMemoryEntries is the maximum number of entries to hold in memory.
	MaxMemoryEntries = 1000
	// SaveInterval defines how often to save to disk
	SaveInterval = 30 * time.Second
)

// JsonReader defines the CRUD operations for our data store.
type JsonReader[T any] interface {
	Create(ctx context.Context, key string, data T) error
	Read(ctx context.Context, key string) (T, error)
	Update(ctx context.Context, key string, data T) error
	Delete(ctx context.Context, key string) error
	List(ctx context.Context) ([]T, error)
	// Add a method for saving to disk
	Save(ctx context.Context) error
	// Close gracefully shuts down the store
	Close() error
}

// LRUEntry represents an entry in the LRU list
type LRUEntry struct {
	key   string
	value interface{}
}

// JsonStore is a concrete implementation of JsonReader.
type JsonStore[T any] struct {
	mu         sync.RWMutex
	filePath   string
	data       map[string]T
	accessList *list.List               // For LRU Eviction
	accessMap  map[string]*list.Element // Quick access to list elements
	ticker     *time.Ticker
	quit       chan struct{}
	diskData   map[string]T // Data that has been evicted to disk
}

// NewJsonStore creates a new JsonStore instance
func NewJsonStore[T any](filePath string) (*JsonStore[T], error) {
	store := &JsonStore[T]{
		filePath:   filePath,
		data:       make(map[string]T),
		accessList: list.New(),
		accessMap:  make(map[string]*list.Element),
		ticker:     time.NewTicker(SaveInterval),
		quit:       make(chan struct{}),
		diskData:   make(map[string]T),
	}

	// Load existing data from disk
	if err := store.loadFromDisk(); err != nil {
		return nil, fmt.Errorf("failed to load from disk: %w", err)
	}

	// Start periodic save goroutine
	go store.periodicSave()

	return store, nil
}

// loadFromDisk loads data from the JSON file
func (js *JsonStore[T]) loadFromDisk() error {
	file, err := os.Open(js.filePath)
	if err != nil {
		if os.IsNotExist(err) {
			// File doesn't exist, start with empty store
			return nil
		}
		return err
	}
	defer file.Close()

	data, err := io.ReadAll(file)
	if err != nil {
		return err
	}

	if len(data) == 0 {
		return nil
	}

	var diskData map[string]T
	if err := json.Unmarshal(data, &diskData); err != nil {
		return err
	}

	// Load some entries into memory (up to MaxMemoryEntries)
	count := 0
	for key, value := range diskData {
		if count < MaxMemoryEntries {
			js.data[key] = value
			element := js.accessList.PushFront(&LRUEntry{key: key, value: value})
			js.accessMap[key] = element
			count++
		} else {
			js.diskData[key] = value
		}
	}

	return nil
}

// periodicSave runs in a goroutine to periodically save data
func (js *JsonStore[T]) periodicSave() {
	for {
		select {
		case <-js.ticker.C:
			if err := js.Save(context.Background()); err != nil {
				// In a real application, you'd want to log this error
				fmt.Printf("Error saving to disk: %v\n", err)
			}
		case <-js.quit:
			return
		}
	}
}

// moveToFront updates the access time of an entry
func (js *JsonStore[T]) moveToFront(key string) {
	if element, exists := js.accessMap[key]; exists {
		js.accessList.MoveToFront(element)
	}
}

// evictLRU removes the least recently used entry from memory
func (js *JsonStore[T]) evictLRU() {
	if js.accessList.Len() == 0 {
		return
	}

	// Remove from the back (least recently used)
	element := js.accessList.Back()
	if element != nil {
		entry := element.Value.(*LRUEntry)
		key := entry.key

		// Move to disk storage
		if data, exists := js.data[key]; exists {
			js.diskData[key] = data
			delete(js.data, key)
		}

		// Remove from access tracking
		delete(js.accessMap, key)
		js.accessList.Remove(element)
	}
}

// ensureMemoryLimit ensures we don't exceed memory limits
func (js *JsonStore[T]) ensureMemoryLimit() {
	for len(js.data) >= MaxMemoryEntries {
		js.evictLRU()
	}
}

// loadFromDiskIfNeeded loads an entry from disk if it's not in memory
func (js *JsonStore[T]) loadFromDiskIfNeeded(key string) (T, bool) {
	var zero T

	// Check if it's in disk storage
	if value, exists := js.diskData[key]; exists {
		// Move back to memory
		js.ensureMemoryLimit()
		js.data[key] = value
		delete(js.diskData, key)

		// Add to LRU tracking
		element := js.accessList.PushFront(&LRUEntry{key: key, value: value})
		js.accessMap[key] = element

		return value, true
	}

	return zero, false
}

// Create adds a new entry to the store
func (js *JsonStore[T]) Create(ctx context.Context, key string, data T) error {
	js.mu.Lock()
	defer js.mu.Unlock()

	// Check if key already exists
	if _, exists := js.data[key]; exists {
		return fmt.Errorf("key %s already exists", key)
	}
	if _, exists := js.diskData[key]; exists {
		return fmt.Errorf("key %s already exists", key)
	}

	js.ensureMemoryLimit()

	js.data[key] = data
	element := js.accessList.PushFront(&LRUEntry{key: key, value: data})
	js.accessMap[key] = element

	return nil
}

// Read retrieves an entry from the store
func (js *JsonStore[T]) Read(ctx context.Context, key string) (T, error) {
	js.mu.Lock()
	defer js.mu.Unlock()

	var zero T

	// Check memory first
	if data, exists := js.data[key]; exists {
		js.moveToFront(key)
		return data, nil
	}

	// Check disk storage
	if data, exists := js.loadFromDiskIfNeeded(key); exists {
		return data, nil
	}

	return zero, fmt.Errorf("key %s not found", key)
}

// Update modifies an existing entry
func (js *JsonStore[T]) Update(ctx context.Context, key string, data T) error {
	js.mu.Lock()
	defer js.mu.Unlock()

	// Check memory first
	if _, exists := js.data[key]; exists {
		js.data[key] = data
		js.moveToFront(key)
		return nil
	}

	// Check disk storage
	if _, exists := js.diskData[key]; exists {
		// Load back to memory for update
		js.loadFromDiskIfNeeded(key)
		js.data[key] = data
		return nil
	}

	return fmt.Errorf("key %s not found", key)
}

// Delete removes an entry from the store
func (js *JsonStore[T]) Delete(ctx context.Context, key string) error {
	js.mu.Lock()
	defer js.mu.Unlock()

	// Check memory first
	if _, exists := js.data[key]; exists {
		delete(js.data, key)
		if element, exists := js.accessMap[key]; exists {
			js.accessList.Remove(element)
			delete(js.accessMap, key)
		}
		return nil
	}

	// Check disk storage
	if _, exists := js.diskData[key]; exists {
		delete(js.diskData, key)
		return nil
	}

	return fmt.Errorf("key %s not found", key)
}

// List returns all entries in the store
func (js *JsonStore[T]) List(ctx context.Context) ([]T, error) {
	js.mu.RLock()
	defer js.mu.RUnlock()

	result := make([]T, 0, len(js.data)+len(js.diskData))

	// Add memory data
	for _, value := range js.data {
		result = append(result, value)
	}

	// Add disk data
	for _, value := range js.diskData {
		result = append(result, value)
	}

	return result, nil
}

// Save persists all data to disk
func (js *JsonStore[T]) Save(ctx context.Context) error {
	js.mu.RLock()
	defer js.mu.RUnlock()

	// Combine memory and disk data
	allData := make(map[string]T)

	// Add memory data
	for key, value := range js.data {
		allData[key] = value
	}

	// Add disk data
	for key, value := range js.diskData {
		allData[key] = value
	}

	data, err := json.MarshalIndent(allData, "", "  ")
	if err != nil {
		return err
	}

	return os.WriteFile(js.filePath, data, 0644)
}

// Close gracefully shuts down the store
func (js *JsonStore[T]) Close() error {
	close(js.quit)
	js.ticker.Stop()
	return js.Save(context.Background())
}

// JsonMapper provides a way to create typed JsonReader instances
type JsonMapper struct {
	basePath string
}

// NewJsonMapper creates a new JsonMapper
func NewJsonMapper(basePath string) *JsonMapper {
	return &JsonMapper{basePath: basePath}
}

// GetStore returns a typed JsonReader for the specified type
func GetStore[T any](jm *JsonMapper, storeName string) (JsonReader[T], error) {
	filePath := fmt.Sprintf("%s/%s.json", jm.basePath, storeName)
	return NewJsonStore[T](filePath)
}
