package handlers

import (
	"errors"
	"time"

	"github.com/GridexX/domaine-sonore-landing-page/internal/configuration"
	db "github.com/GridexX/domaine-sonore-landing-page/internal/database"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type UserHandler struct {
	userstore *db.UserStore
	conf      *configuration.Config
}

func NewUserHandler() (*UserHandler, error) {
	conf := configuration.NewConfig()
	userstore, err := db.NewUserStore(db.NewJsonMapper(conf.DataDirectory))
	if err != nil {
		return nil, err
	}
	return &UserHandler{userstore: userstore, conf: conf}, nil
}

func (h *UserHandler) ListUsers(c *gin.Context) ([]db.User, error) {
	users, err := h.userstore.ListUsers(c.Request.Context())
	if err != nil {
		return nil, err
	}
	return users, nil
}

func (h *UserHandler) CreateUser(c *gin.Context, userDTO *CreateUserInput) (db.User, error) {
	_, err := h.userstore.FindUser(c.Request.Context(), userDTO.Email)
	if err == nil {
		return db.User{}, c.Error(errors.New("user with this email already exists"))
	}
	newUser := db.User{
		ID:        uuid.New().String(),
		Email:     userDTO.Email,
		CreatedAt: time.Now(),
	}
	if err := h.userstore.CreateUser(c.Request.Context(), newUser); err != nil {
		return db.User{}, err
	}
	return newUser, nil
}
