using Microsoft.AspNetCore.Mvc;

namespace Api.Common;

public static class ApiResponseExtensions
{
    public static IActionResult SuccessResponse(this ControllerBase controller, string message, int httpCode, object data)
    {
        var payload = new
        {
            message,
            code = httpCode.ToString(),
            data
        };
        return controller.StatusCode(httpCode, payload);
    }

    public static IActionResult ErrorResponse(this ControllerBase controller, string codeErrors, int httpCode, string errorMessage)
    {
        var payload = new
        {
            code_errors = codeErrors,
            code = httpCode.ToString(),
            errors = new { message = errorMessage }
        };
        return controller.StatusCode(httpCode, payload);
    }
}