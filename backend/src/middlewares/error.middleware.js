const { PrismaClientKnownRequestError } = require("@prisma/client");

const errorMiddleware = (err, req, res, next) => {
  // error conocido
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      message: err.message,
    });
  }

  if (err instanceof PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return res.status(409).json({
        code: err.code,
        model: err.meta.modelName,
        message: err.meta.driverAdapterError.cause.originalMessage,
      });
    }
    if (err.code === "P2025") {
      return res.status(404).json({
        code: err.code,
        model: err.meta.modelName,
        message: `No se encontró registro en ${err.meta.modelName}`,
        operation: err.meta.operation,
      });
    }
    if (err.code === "P2003") {
      return res.status(400).json({ message: "ID de referencia inválido" });
    }
  }
  // error inesperado
  console.error(err);

  return res.status(500).json({
    message: "Error interno del servidor",
  });
};

module.exports = {
  errorMiddleware,
};
