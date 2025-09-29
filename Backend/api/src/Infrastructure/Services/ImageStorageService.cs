using Application.Abstractions.Services;
using Microsoft.AspNetCore.Hosting;
using ImageMagick;

namespace Infrastructure.Services;

public class ImageStorageService : IImageStorageService
{
    private readonly IWebHostEnvironment _env;

    public ImageStorageService(IWebHostEnvironment env)
    {
        _env = env;
    }

    public async Task<string> SaveImageAsWebpAsync(Stream content, string? originalFileName, CancellationToken cancellationToken = default)
    {
        // Ensure web root path exists
        var webRoot = _env.WebRootPath;
        if (string.IsNullOrWhiteSpace(webRoot))
        {
            // Default to ./wwwroot under content root if WebRoot is not configured
            webRoot = Path.Combine(_env.ContentRootPath, "wwwroot");
        }

        var imagesDir = Path.Combine(webRoot, "images");
        Directory.CreateDirectory(imagesDir);

        // Generate unique filename
        var fileName = $"{Guid.NewGuid():N}.webp";
        var filePath = Path.Combine(imagesDir, fileName);

        // Copy content to memory to ensure seekable stream for encoder
        await using var ms = new MemoryStream();
        await content.CopyToAsync(ms, cancellationToken);
        ms.Position = 0;

        // Read and write using Magick.NET
        using var image = new MagickImage(ms);
        image.Write(filePath, MagickFormat.WebP);

        // Return public URL path
        var publicUrl = $"/images/{fileName}";
        return publicUrl;
    }
}