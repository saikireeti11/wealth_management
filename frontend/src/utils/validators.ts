export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password && password.length >= 6;
};

export const validateMobile = (mobile) => {
  const re = /^[0-9]{10}$/;
  return re.test(mobile);
};

export const validatePAN = (pan) => {
  const re = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return re.test(pan);
};

export const validateName = (name) => {
  return name && name.length >= 2 && name.length <= 20;
};

export const validateStockSymbol = (symbol) => {
  return symbol && symbol.length >= 1 && symbol.length <= 10;
};

export const validateQuantity = (quantity) => {
  return quantity && Number.isInteger(Number(quantity)) && Number(quantity) > 0;
};

export const validatePrice = (price) => {
  return price && Number(price) > 0;
};

export const getLoginErrors = (form: any) => {
  const errors: Record<string, string> = {};
  if (!form.email) errors.email = 'Email is required';
  else if (!validateEmail(form.email)) errors.email = 'Invalid email format';
  if (!form.password) errors.password = 'Password is required';
  else if (!validatePassword(form.password)) errors.password = 'Password must be at least 6 characters';
  return errors;
};

export const getRegisterErrors = (form: any) => {
  const errors: Record<string, string> = {};
  if (!form.first_name) errors.first_name = 'First name is required';
  else if (!validateName(form.first_name)) errors.first_name = 'Name must be 2-20 characters';
  if (!form.last_name) errors.last_name = 'Last name is required';
  else if (!validateName(form.last_name)) errors.last_name = 'Name must be 2-20 characters';
  if (!form.email) errors.email = 'Email is required';
  else if (!validateEmail(form.email)) errors.email = 'Invalid email format';
  if (!form.mbl) errors.mbl = 'Mobile number is required';
  else if (!validateMobile(form.mbl)) errors.mbl = 'Mobile must be 10 digits';
  if (!form.pan) errors.pan = 'PAN is required';
  else if (!validatePAN(form.pan)) errors.pan = 'Invalid PAN format (e.g., ABCDE1234F)';
  if (!form.password) errors.password = 'Password is required';
  else if (!validatePassword(form.password)) errors.password = 'Password must be at least 6 characters';
  return errors;
};

export const getStockErrors = (form: any) => {
  const errors: Record<string, string> = {};
  if (!form.stock_symbol) errors.stock_symbol = 'Stock symbol is required';
  else if (!validateStockSymbol(form.stock_symbol)) errors.stock_symbol = 'Symbol must be 1-10 characters';
  if (!form.stock_name) errors.stock_name = 'Stock name is required';
  if (!form.sector) errors.sector = 'Sector is required';
  if (!form.current_price) errors.current_price = 'Price is required';
  else if (!validatePrice(form.current_price)) errors.current_price = 'Price must be greater than 0';
  return errors;
};
