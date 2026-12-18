package main

import "testing"

func TestOptionalDeliveryAddress(t *testing.T) {
	input := order{Name: "Тест", Email: "test@example.com", Phone: "+79991234567", ProductID: "question", Agreement: true}
	for _, address := range []string{"", "Учебная улица, дом 10"} {
		input.Address = address
		if fields := validateOrder(input, nil); len(fields) != 0 {
			t.Fatalf("valid address %q: %v", address, fields)
		}
	}
	input.Address = "abc"
	if validateOrder(input, nil)["address"] == "" {
		t.Fatal("short supplied address must be rejected")
	}
}
