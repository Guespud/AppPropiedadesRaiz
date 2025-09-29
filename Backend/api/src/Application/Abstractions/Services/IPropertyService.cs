using Application.DTOs;

namespace Application.Abstractions.Services;

public interface IPropertyService
{
    Task<IReadOnlyList<PropertyDto>> GetAllAsync(
        string? name = null,
        string? addressProperty = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        CancellationToken cancellationToken = default);

    Task<PagedResult<PropertyDto>> GetPagedAsync(
        string? name = null,
        string? addressProperty = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        int page = 1,
        int pageSize = 10,
        CancellationToken cancellationToken = default);

    Task<PropertyDto?> GetByIdAsync(string id, CancellationToken cancellationToken = default);
    Task<PropertyDto> CreateAsync(CreatePropertyDto dto, CancellationToken cancellationToken = default);
    Task<PropertyDto?> UpdateAsync(string id, UpdatePropertyDto dto, CancellationToken cancellationToken = default);

    Task<PropertyDto> CreateAsync(string idOwner, string name, string addressProperty, decimal priceProperty, System.IO.Stream imageStream, string? imageFileName, CancellationToken cancellationToken = default);
    Task<PropertyDto?> UpdateAsync(string id, string? idOwner, string? name, string? addressProperty, decimal? priceProperty, System.IO.Stream? imageStream, string? imageFileName, CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(string id, CancellationToken cancellationToken = default);
}
