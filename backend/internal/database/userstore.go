package database

import (
	"context"
	"fmt"
	"time"
)

// TODO : See the information about the contacts with Brevo
// type EmailStats struct {
// 	ReadAt time.Time `json:"readAt"`
// 	ClickedAt time.Time
// }

type User struct {
	ID        string    `json:"id"`
	Email     string    `json:"email"`
	CreatedAt time.Time `json:"createdAt"`
	DeletedAt time.Time `json:"deletedAt"`
}

type UserStore struct {
	store JsonReader[User]
}

func NewUserStore(mapper *JsonMapper) (*UserStore, error) {
	store, err := GetStore[User](mapper, "users")
	if err != nil {
		return nil, err
	}
	return &UserStore{store: store}, nil
}

// TODO Add the user to Brevo too
func (us *UserStore) CreateUser(ctx context.Context, user User) error {
	if user.ID == "" {
		return fmt.Errorf("User ID is required")
	}
	return us.store.Create(ctx, user.ID, user)
}

func (us *UserStore) GetUser(ctx context.Context, id string) (User, error) {
	return us.store.Read(ctx, id)
}

func (us *UserStore) ListUsers(ctx context.Context) ([]User, error) {
	return us.store.List(ctx)
}

func (us *UserStore) FindUser(ctx context.Context, email string) (User, error) {
	var user User
	users, err := us.ListUsers(ctx)
	if err != nil {
		return user, err
	}
	for i := range users {
		if email == users[i].Email {
			return users[i], nil
		}
	}

	return user, fmt.Errorf("User not found with email: %v", email)

}
