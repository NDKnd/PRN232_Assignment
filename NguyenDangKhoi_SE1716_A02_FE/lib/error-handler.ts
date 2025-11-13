// Error handler for API responses
export interface ApiErrorResponse {
  message: string;
  statusCode: string;
  data?: any;
}

export class ApiError extends Error {
  statusCode: string;
  data?: any;

  constructor(message: string, statusCode: string, data?: any) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.data = data;
  }
}

/**
 * Handle API errors and extract error message
 */
export function handleApiError(error: any): string {
  // If it's already an ApiError, return the message
  if (error instanceof ApiError) {
    return error.message;
  }

  // If it's a standard Error
  if (error instanceof Error) {
    return error.message;
  }

  // If it's an object with message property
  if (error && typeof error === "object" && "message" in error) {
    return error.message;
  }

  // Default error message
  return "An unexpected error occurred";
}

/**
 * Parse API error response and throw ApiError
 */
export async function parseApiError(response: Response): Promise<never> {
  let errorData: any = null;
  let rawText = "";

  try {
    // Try to parse JSON response
    rawText = await response.text();
    console.log("📥 Error response body:", rawText);

    if (rawText) {
      try {
        errorData = JSON.parse(rawText);
        console.log("✅ Parsed error data:", errorData);
      } catch (jsonError) {
        console.warn("⚠️ Response is not valid JSON");
      }
    }
  } catch (parseError) {
    console.error("❌ Failed to read response:", parseError);
  }

  // Handle standard ApiResponse format: { message, statusCode, data }
  if (errorData && typeof errorData === "object") {
    // #region Standard format from ResponseHelper
    if (errorData.message && errorData.statusCode) {
      throw new ApiError(
        errorData.message,
        errorData.statusCode,
        errorData.data
      );
    }
    // #endregion

    // #region ASP.NET Core Problem Details format (validation errors)
    if (errorData.title && errorData.errors) {
      const message = errorData.title || "Validation failed";
      throw new ApiError(
        message,
        errorData.status?.toString() || "400",
        errorData.errors
      );
    }
    // #endregion

    // #region Generic object with message
    if (errorData.message) {
      throw new ApiError(
        errorData.message,
        errorData.status?.toString() || response.status.toString()
      );
    }
    // #endregion
  }

  // Fallback: throw generic error with HTTP status
  let fallbackMessage = `Request failed with status ${response.status}`;

  if (rawText && rawText.length < 200) {
    fallbackMessage += `: ${rawText}`;
  }

  throw new ApiError(fallbackMessage, response.status.toString());
}

/**
 * Extract validation errors from API response data
 */
export function getValidationErrors(
  error: ApiError
): Record<string, string[]> | null {
  if (error.data && typeof error.data === "object") {
    return error.data as Record<string, string[]>;
  }
  return null;
}

/**
 * Format validation errors for display
 */
export function formatValidationErrors(
  errors: Record<string, string[]>
): string {
  return Object.entries(errors)
    .map(([field, messages]) => `${field}: ${messages.join(", ")}`)
    .join("\n");
}

/**
 * Get comprehensive error message including all validation errors
 * @param error - The ApiError object
 * @returns Formatted error message with all details
 */
export function getDetailedErrorMessage(error: any): string {
  if (!(error instanceof ApiError)) {
    return handleApiError(error);
  }

  let message = error.message;

  // If there are validation errors, append them
  const validationErrors = getValidationErrors(error);
  if (validationErrors && Object.keys(validationErrors).length > 0) {
    const details = formatValidationErrors(validationErrors);
    message += "\n\n" + details;
  }

  return message;
}
