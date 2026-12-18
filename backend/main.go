package main

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"regexp"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"
)

type product struct {
	ID        int  `json:"id"`
	Available bool `json:"isAvailable"`
}

type order struct {
	Address   string     `json:"address"`
	Name      string     `json:"name"`
	Email     string     `json:"email"`
	Phone     string     `json:"phone"`
	ProductID string     `json:"productId"`
	Comment   string     `json:"comment"`
	Agreement bool       `json:"agreement"`
	Cart      []cartItem `json:"cart"`
}

type cartItem struct {
	ID       int `json:"id"`
	Quantity int `json:"quantity"`
}

var (
	emailFormat = regexp.MustCompile(`^[^\s@]+@[^\s@]+\.[^\s@]+$`)
	phoneFormat = regexp.MustCompile(`^[+0-9\s()\-]+$`)
	notDigit    = regexp.MustCompile(`[^0-9]`)
	phoneNumber = regexp.MustCompile(`^[78][0-9]{10}$`)
)

func respond(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

func validateOrder(input order, products map[int]product) map[string]string {
	fields := make(map[string]string)
	if n := utf8.RuneCountInString(strings.TrimSpace(input.Name)); n < 2 || n > 80 {
		fields["name"] = "Введите имя: от 2 до 80 символов."
	}
	if !emailFormat.MatchString(strings.TrimSpace(input.Email)) {
		fields["email"] = "Введите корректный e-mail."
	}
	if !phoneFormat.MatchString(input.Phone) || !phoneNumber.MatchString(notDigit.ReplaceAllString(input.Phone, "")) {
		fields["phone"] = "Введите российский телефон из 11 цифр."
	}
	if utf8.RuneCountInString(input.Comment) > 1000 {
		fields["comment"] = "Комментарий — не более 1000 символов."
	}
	if input.Address != "" && (utf8.RuneCountInString(strings.TrimSpace(input.Address)) < 5 || utf8.RuneCountInString(input.Address) > 300) {
		fields["address"] = "Введите адрес доставки: от 5 до 300 символов."
	}
	if !input.Agreement {
		fields["agreement"] = "Необходимо согласие на обработку данных."
	}
	switch input.ProductID {
	case "question":
	case "cart":
		if len(input.Cart) == 0 {
			fields["productId"] = "Корзина пуста."
		}
		seen := make(map[int]bool)
		for _, item := range input.Cart {
			p, exists := products[item.ID]
			if !exists || !p.Available || item.Quantity < 1 || item.Quantity > 99 || seen[item.ID] {
				fields["productId"] = "Проверьте наличие и количество товаров в корзине."
			}
			seen[item.ID] = true
		}
	default:
		id, err := strconv.Atoi(input.ProductID)
		if _, exists := products[id]; err != nil || !exists || strconv.Itoa(id) != input.ProductID {
			fields["productId"] = "Выберите существующий товар или тему."
		}
	}
	return fields
}

func newHandler(catalog []byte, staticDir string) (http.Handler, error) {
	var entries []json.RawMessage
	if err := json.Unmarshal(catalog, &entries); err != nil {
		return nil, fmt.Errorf("каталог: %w", err)
	}
	products := make(map[int]product)
	details := make(map[string]json.RawMessage)
	for _, raw := range entries {
		var p product
		if err := json.Unmarshal(raw, &p); err != nil || p.ID < 1 {
			return nil, fmt.Errorf("некорректная запись каталога")
		}
		if _, exists := products[p.ID]; exists {
			return nil, fmt.Errorf("повтор ID товара: %d", p.ID)
		}
		products[p.ID] = p
		details[strconv.Itoa(p.ID)] = raw
	}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/products", func(w http.ResponseWriter, r *http.Request) {
		respond(w, http.StatusOK, json.RawMessage(catalog))
	})
	mux.HandleFunc("GET /api/products/{id}", func(w http.ResponseWriter, r *http.Request) {
		if raw, exists := details[r.PathValue("id")]; exists {
			respond(w, http.StatusOK, raw)
		} else {
			respond(w, http.StatusNotFound, map[string]string{"error": "Товар не найден."})
		}
	})
	mux.HandleFunc("POST /api/orders", func(w http.ResponseWriter, r *http.Request) {
		defer r.Body.Close()
		decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 16*1024))
		decoder.DisallowUnknownFields()
		var input order
		if err := decoder.Decode(&input); err != nil {
			respond(w, http.StatusBadRequest, map[string]string{"error": "Некорректный JSON заявки."})
			return
		}
		if err := decoder.Decode(new(any)); err != io.EOF {
			respond(w, http.StatusBadRequest, map[string]string{"error": "Ожидается один объект заявки."})
			return
		}
		if fields := validateOrder(input, products); len(fields) > 0 {
			respond(w, http.StatusUnprocessableEntity, map[string]any{"error": "Исправьте отмеченные поля.", "fields": fields})
			return
		}
		var token [12]byte
		if _, err := rand.Read(token[:]); err != nil {
			respond(w, http.StatusInternalServerError, map[string]string{"error": "Не удалось подготовить номер заявки."})
			return
		}
		// Учебный ответ: контакты не сохраняются и не записываются в журнал.
		respond(w, http.StatusCreated, map[string]string{"id": "SHOP-" + hex.EncodeToString(token[:])})
	})
	files := http.FileServer(http.Dir(staticDir))
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/api" || strings.HasPrefix(r.URL.Path, "/api/") {
			respond(w, http.StatusNotFound, map[string]string{"error": "API-маршрут не найден."})
			return
		}
		files.ServeHTTP(w, r)
	})
	return mux, nil
}

func main() {
	port := flag.Int("port", 8080, "порт локального HTTP-сервера")
	flag.Parse()
	if *port < 1 || *port > 65535 {
		log.Fatal("Порт должен быть от 1 до 65535")
	}
	catalog, err := os.ReadFile("public/products.json")
	if err != nil {
		log.Fatal(err)
	}
	if _, err := os.Stat("dist/index.html"); err != nil {
		log.Fatal("Сначала выполните npm run build:go")
	}
	handler, err := newHandler(catalog, "dist")
	if err != nil {
		log.Fatal(err)
	}
	server := &http.Server{
		Addr: fmt.Sprintf("127.0.0.1:%d", *port), Handler: handler,
		ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 15 * time.Second,
		WriteTimeout: 15 * time.Second, IdleTimeout: 60 * time.Second,
	}
	log.Printf("ТИХО: http://%s (учебный сервер без сохранения заявок)", server.Addr)
	log.Fatal(server.ListenAndServe())
}
