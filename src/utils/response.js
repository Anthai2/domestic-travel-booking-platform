export const sendSuccess = (
  res,
  { status = 200, message = "Success", data = {}, meta } = {},
) => {
  const response = {
    success: true,
    status,
    message,
    data,
  };
  if (meta) {
    response.meta = meta;
  }
  return res.status(status).json(response);
};

export const sendError = (
  res,
  { status = 500, message = "Internal Server Error", errors } = {},
) => {
  const response = {
    success: false,
    status,
    message,
  };
  if (errors) {
    response.errors = errors;
  }
  return res.status(status).json(response);
};
