package mailer

import (
	"fmt"
	"strconv"

	"github.com/GridexX/domaine-sonore-landing-page/internal/configuration"
	"gopkg.in/gomail.v2"
)

type Mailer struct {
	from string
	s    gomail.SendCloser
}

func NewMailer(conf *configuration.Config) (*Mailer, error) {
	port, err := strconv.Atoi(conf.SmtpPort)
	if err != nil {
		fmt.Errorf("Error converting SMTP Port to int: %v", err.Error())
		return nil, err
	}
	d := gomail.NewDialer(conf.SmtpHost, port, conf.SmtpUser, conf.SmtpPassword)
	s, err := d.Dial()
	if err != nil {
		fmt.Errorf("Unable the authenticate the Mailer: %v", err.Error())
		return nil, err
	}
	return &Mailer{
			from: conf.SmtpFrom,
			s:    s,
		},
		nil
}

func (m *Mailer) SendMail(to, template, subject string) error {
	msg := gomail.NewMessage()
	msg.SetHeader("From", m.from)
	msg.SetHeader("To", to)
	msg.SetHeader("Subject", subject)
	msg.SetBody("text/html", template)
	if err := gomail.Send(m.s, msg); err != nil {
		fmt.Errorf("Fail to send message to %v; error: %v", to, err.Error())
		return err
	}
	msg.Reset()
	return nil
}
