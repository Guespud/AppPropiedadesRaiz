using System.IO;

namespace Application.Abstractions.Services;

public interface IImageStorageService
{
    Task<string> SaveImageAsWebpAsync(Stream content, string? originalFileName, CancellationToken cancellationToken = default);
}