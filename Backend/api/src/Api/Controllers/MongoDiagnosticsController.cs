using Application.Abstractions.Services;
using Microsoft.AspNetCore.Mvc;
using Api.Common;

namespace Api.Controllers;

[ApiController]
[Route("api/mongo")]
public class MongoDiagnosticsController : ControllerBase
{
    private readonly IMongoDiagnosticsService _service;

    public MongoDiagnosticsController(IMongoDiagnosticsService service)
    {
        _service = service;
    }

    /// <summary>
    /// Ejecuta un diagnóstico de conectividad hacia MongoDB y retorna información básica del estado.
    /// </summary>
    /// <param name="cancellationToken">Token de cancelación.</param>
    /// <returns>200 si hay conexión, 500 si no es posible conectarse.</returns>
    [HttpGet("diagnostic")]
    public async Task<IActionResult> GetDiagnostic(CancellationToken cancellationToken)
    {
        var diagnostics = await _service.GetDiagnosticAsync(cancellationToken);
        if (diagnostics.Connected)
            return this.SuccessResponse(MessageResponse.MONGO_DIAGNOSTIC_SUCCESS, 200, diagnostics);
        var err = ErrorCatalog.Get(ErrorCatalog.MongoConnectionError);
        return this.ErrorResponse(err.Code, 500, err.Description);
    }
}
