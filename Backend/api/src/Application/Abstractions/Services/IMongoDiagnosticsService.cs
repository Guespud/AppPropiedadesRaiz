using Application.DTOs;

namespace Application.Abstractions.Services;

public interface IMongoDiagnosticsService
{
    Task<MongoDiagnosticDto> GetDiagnosticAsync(CancellationToken cancellationToken = default);
}
