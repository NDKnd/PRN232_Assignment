using BOs.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace NguyenDangKhoi_SE1716_A02_BE.sln.Helpers
{
    public static class ResponseHelper
    {
        /// <summary>
        /// Trả về response thành công với data
        /// </summary>
        public static IActionResult Success(object? data = null, string message = "Success")
        {
            var response = new ApiResponse(message, "200", data);
            return new OkObjectResult(response);
        }

        /// <summary>
        /// Trả về response được tạo thành công (201 Created)
        /// </summary>
        public static IActionResult Created(object? data = null, string message = "Created successfully")
        {
            var response = new ApiResponse(message, "201", data);
            return new ObjectResult(response) { StatusCode = 201 };
        }

        /// <summary>
        /// Trả về response không tìm thấy (404 Not Found)
        /// </summary>
        public static IActionResult NotFound(string message = "Resource not found")
        {
            var response = new ApiResponse(message, "404", null);
            return new NotFoundObjectResult(response);
        }

        /// <summary>
        /// Trả về response lỗi Bad Request (400)
        /// </summary>
        public static IActionResult BadRequest(string message = "Bad request", object? errors = null)
        {
            var response = new ApiResponse(message, "400", errors);
            return new BadRequestObjectResult(response);
        }

        /// <summary>
        /// Trả về response lỗi Unauthorized (401)
        /// </summary>
        public static IActionResult Unauthorized(string message = "Unauthorized")
        {
            var response = new ApiResponse(message, "401", null);
            return new UnauthorizedObjectResult(response);
        }

        /// <summary>
        /// Trả về response lỗi Forbidden (403)
        /// </summary>
        public static IActionResult Forbidden(string message = "Forbidden")
        {
            var response = new ApiResponse(message, "403", null);
            return new ObjectResult(response) { StatusCode = 403 };
        }

        /// <summary>
        /// Trả về response lỗi Conflict (409)
        /// </summary>
        public static IActionResult Conflict(string message = "Conflict")
        {
            var response = new ApiResponse(message, "409", null);
            return new ConflictObjectResult(response);
        }

        /// <summary>
        /// Trả về response lỗi Internal Server Error (500)
        /// </summary>
        public static IActionResult InternalServerError(string message = "Internal server error")
        {
            var response = new ApiResponse(message, "500", null);
            return new ObjectResult(response) { StatusCode = 500 };
        }

        /// <summary>
        /// Trả về response validation errors từ ModelState
        /// </summary>
        public static IActionResult ValidationError(Microsoft.AspNetCore.Mvc.ModelBinding.ModelStateDictionary modelState)
        {
            var errors = modelState
                .Where(x => x.Value?.Errors.Count > 0)
                .ToDictionary(
                    kvp => kvp.Key,
                    kvp => kvp.Value?.Errors.Select(e => e.ErrorMessage).ToArray()
                );

            var response = new ApiResponse("Validation failed", "400", errors);
            return new BadRequestObjectResult(response);
        }
    }
}
