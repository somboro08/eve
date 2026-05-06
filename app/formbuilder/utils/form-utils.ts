export const generateFormId = () => {
  return Math.random().toString(36).substring(2, 11);
};

export const validateField = (field: any, value: any) => {
  if (field.required && !value) return false;
  return true;
};
