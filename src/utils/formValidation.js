const namePattern = /^[\p{L}\p{M}][\p{L}\p{M}\s'’ʼ.-]*$/u;

function contactErrors(form) {
  const errors = {};
  const name = form.name.trim();
  if (name.length < 2 || name.length > 80)
    errors.name = "Введите имя: от 2 до 80 символов.";
  else if (!namePattern.test(name) || (name.match(/\p{L}/gu) || []).length < 2)
    errors.name =
      "Имя должно содержать буквы, без цифр и специальных символов.";
  const email = form.email.trim();
  if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Введите корректный e-mail (не более 150 символов).";
  return errors;
}

export function validateProfile(form) {
  const errors = contactErrors(form);
  const city = form.city.trim();
  if (
    city &&
    (city.length < 2 ||
      city.length > 100 ||
      !/\p{L}/u.test(city) ||
      !/^[\p{L}\p{M}\d\s'’ʼ.,()-]+$/u.test(city))
  )
    errors.city =
      "Введите город: от 2 до 100 символов, без специальных знаков.";
  if (!form.consent)
    errors.consent = "Разрешите сохранение данных на этом устройстве.";
  return errors;
}

export function validateForm(form) {
  const errors = contactErrors(form);
  const digits = form.phone.replace(/\D/g, "");
  if (
    !/^[+\d\s()\-]+$/.test(form.phone) ||
    !/^(7|8)\d{10}$/.test(digits) ||
    !/^\+?[\d\s()\-]+$/.test(form.phone)
  )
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
