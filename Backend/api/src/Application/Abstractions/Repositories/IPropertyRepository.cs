using Domain.Entities;

namespace Application.Abstractions.Repositories;

public interface IPropertyRepository
{
    Task<PropertyItem> InsertAsync(PropertyItem property, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<PropertyItem>> GetAllAsync(
        string? name = null,
        string? addressProperty = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<PropertyItem> Items, long TotalItems)> GetPagedAsync(
        string? name = null,
        string? addressProperty = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        int page = 1,
        int pageSize = 10,
        CancellationToken cancellationToken = default);
    Task<PropertyItem?> GetByIdAsync(string id, CancellationToken cancellationToken = default);
    Task<PropertyItem?> UpdateAsync(string id, PropertyItem setValues, IEnumerable<string> fields, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(string id, CancellationToken cancellationToken = default);
}
