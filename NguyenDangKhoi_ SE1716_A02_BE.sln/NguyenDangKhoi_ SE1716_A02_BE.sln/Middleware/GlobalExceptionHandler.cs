using BOs.DTOs;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace NguyenDangKhoi_SE1716_A02_BE.sln.Middleware
{
    public class GlobalExceptionHandler : IExceptionHandler
    {
        private readonly ILogger<GlobalExceptionHandler> _logger;

        public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
        {
            _logger = logger;
        }

        public async ValueTask<bool> TryHandleAsync(
            HttpContext httpContext,
            Exception exception,
            CancellationToken cancellationToken)
        {
            _logger.LogError(exception, "An error occurred: {Message}", exception.Message);

            var response = exception switch
            {
                ArgumentException => CreateResponse(
                    exception.Message,
                    HttpStatusCode.BadRequest),

                InvalidOperationException => CreateResponse(
                    exception.Message,
                    HttpStatusCode.BadRequest),

                UnauthorizedAccessException => CreateResponse(
                    "Unauthorized access",
                    HttpStatusCode.Unauthorized),

                KeyNotFoundException => CreateResponse(
                    exception.Message,
                    HttpStatusCode.NotFound),

                _ => CreateResponse(
                    "An unexpected error occurred. Please try again later.",
                    HttpStatusCode.InternalServerError)
            };

            httpContext.Response.ContentType = "application/json";
            httpContext.Response.StatusCode = (int)response.StatusCode;

            await httpContext.Response.WriteAsJsonAsync(new ApiResponse(
                response.Message,
                ((int)response.StatusCode).ToString(),
                null
            ), cancellationToken);

            return true;
        }

        private static (string Message, HttpStatusCode StatusCode) CreateResponse(
            string message,
            HttpStatusCode statusCode)
        {
            return (message, statusCode);
        }
    }
}
