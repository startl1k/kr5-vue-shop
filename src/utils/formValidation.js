export function validateForm(form) {
  const errors = {};
  if (form.name.trim().length < 2 || form.name.trim().length > 80)
    errors.name = "Введите имя: от 2 до 80 символов.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    errors.email = "Введите корректный e-mail.";
  const digits = form.phone.replace(/\D/g, "");
  if (!/^[+\d\s()\-]+$/.test(form.phone) || !/^(7|8)\d{10}$/.test(digits))
    errors.phone = "Введите российский телефон из 11 цифр, начиная с 7 или 8.";
  if (!form.productId) errors.productId = "Выберите товар или тему заявки.";
  if (
    form.productId === "cart" &&
    (typeof form.address !== "string" ||
      form.address.trim().length < 5 ||
      form.address.trim().length > 300)
  )
    errors.address = "Введите адрес доставки: от 5 до 300 символов.";
  if (form.comment.length > 1000)
    errors.comment = "Комментарий — не более 1000 символов.";
  if (!form.agreement)
    errors.agreement = "Необходимо согласие на обработку данных.";
  return errors;
}
