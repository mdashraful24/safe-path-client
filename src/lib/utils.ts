export { cn } from "cn";

interface ApiError extends Error {
  status?: number;
  statusCode?: number;
  data?: {
    message?: string;
    errorMessage?: string;
  };
}

function isSafeMessage(message: string) {
  if (!message || message.length > 180) return false;
  if (message.includes("\n") || message.includes(" at ")) return false;
  if (/^\[.+\]/.test(message)) return false;
  return !/(TypeError|ReferenceError|SyntaxError|Prisma|ECONN|EADDR|ENOTFOUND|stack|internal server error|Failed to fetch|NetworkError|Load failed)/i.test(
    message,
  );
}

function getNetworkMessage(error: unknown) {
  if (error && typeof error === "object") {
    const apiError = error as ApiError;
    const message = `${apiError.data?.message ?? ""} ${apiError.message ?? ""}`;
    if (
      /Failed to fetch|NetworkError|Load failed|fetch failed/i.test(message)
    ) {
      return "Unable to connect to the server. Please check your connection and try again.";
    }
  }
  return null;
}

export function getErrorMessage(error: unknown) {
  const fallback = "Something went wrong. Please try again.";
  const networkMessage = getNetworkMessage(error);
  if (networkMessage) return networkMessage;

  if (typeof error === "string") {
    const message = error.trim();
    return isSafeMessage(message) ? message : fallback;
  }

  if (error && typeof error === "object") {
    const apiError = error as ApiError;
    const candidates = [apiError.data?.message, apiError.data?.errorMessage];

    for (const candidate of candidates) {
      if (typeof candidate === "string") {
        const message = candidate.trim();
        if (isSafeMessage(message)) return message;
      }
    }

    const message = apiError.message?.trim();
    if (message && isSafeMessage(message)) {
      return message;
    }
  }

  return fallback;
}

export function getErrorStatus(error: unknown) {
  if (error && typeof error === "object") {
    const apiError = error as ApiError;
    return apiError.status ?? apiError.statusCode;
  }
}
