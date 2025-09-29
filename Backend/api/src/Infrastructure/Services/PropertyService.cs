using Application.Abstractions.Repositories;
using Application.Abstractions.Services;
using Application.DTOs;

namespace Infrastructure.Services;

public class PropertyService : IPropertyService
{
    private readonly IPropertyRepository _repository;
    private readonly IImageStorageService _imageStorage;

    public PropertyService(IPropertyRepository repository, IImageStorageService imageStorage)
    {
        _repository = repository;
        _imageStorage = imageStorage;
    }

    public async Task<IReadOnlyList<PropertyDto>> GetAllAsync(
        string? name = null,
        string? addressProperty = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        CancellationToken cancellationToken = default)
    {
        if (minPrice.HasValue && maxPrice.HasValue && minPrice > maxPrice)
        {
            (minPrice, maxPrice) = (maxPrice, minPrice);
        }
        else if (maxPrice.HasValue && !minPrice.HasValue)
        {
            minPrice = 0m;
        }
        else if (minPrice.HasValue && !maxPrice.HasValue)
        {
            maxPrice = decimal.MaxValue;
        }
        if (minPrice.HasValue && minPrice.Value < 0)
        {
            minPrice = 0m;
        }

        var items = await _repository.GetAllAsync(name, addressProperty, minPrice, maxPrice, cancellationToken);
        return items.Select(i => i.ToDto()).ToList();
    }

    public async Task<PagedResult<PropertyDto>> GetPagedAsync(
        string? name = null,
        string? addressProperty = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        int page = 1,
        int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        if (minPrice.HasValue && maxPrice.HasValue && minPrice > maxPrice)
        {
            (minPrice, maxPrice) = (maxPrice, minPrice);
        }
        else if (maxPrice.HasValue && !minPrice.HasValue)
        {
            minPrice = 0m;
        }
        else if (minPrice.HasValue && !maxPrice.HasValue)
        {
            maxPrice = decimal.MaxValue;
        }
        if (minPrice.HasValue && minPrice.Value < 0)
        {
            minPrice = 0m;
        }

        var (items, total) = await _repository.GetPagedAsync(name, addressProperty, minPrice, maxPrice, page, pageSize, cancellationToken);
        var list = items.Select(i => i.ToDto()).ToList();
        var totalPages = (int)Math.Ceiling(total / (double)pageSize);
        return new PagedResult<PropertyDto>(list, page, pageSize, total, totalPages);
    }

    public async Task<PropertyDto?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        var item = await _repository.GetByIdAsync(id, cancellationToken);
        return item?.ToDto();
    }

    public async Task<PropertyDto> CreateAsync(CreatePropertyDto dto, CancellationToken cancellationToken = default)
    {
        var entity = dto.ToEntity();
        var created = await _repository.InsertAsync(entity, cancellationToken);
        return created.ToDto();
    }

    public async Task<PropertyDto> CreateAsync(string idOwner, string name, string addressProperty, decimal priceProperty, System.IO.Stream imageStream, string? imageFileName, CancellationToken cancellationToken = default)
    {
        var publicUrl = await _imageStorage.SaveImageAsWebpAsync(imageStream, imageFileName, cancellationToken);
        var dto = new CreatePropertyDto
        {
            IdOwner = idOwner,
            Name = name,
            AddressProperty = addressProperty,
            PriceProperty = priceProperty,
            Image = publicUrl
        };
        return await CreateAsync(dto, cancellationToken);
    }

    public async Task<PropertyDto?> UpdateAsync(string id, UpdatePropertyDto dto, CancellationToken cancellationToken = default)
    {
        var temp = new Domain.Entities.PropertyItem
        {
            IdOwner = dto.IdOwner ?? string.Empty,
            Name = dto.Name ?? string.Empty,
            AddressProperty = dto.AddressProperty ?? string.Empty,
            PriceProperty = dto.PriceProperty ?? 0m,
            Image = dto.Image ?? string.Empty
        };

        var fields = new List<string>();
        if (dto.IdOwner is not null) fields.Add(nameof(Domain.Entities.PropertyItem.IdOwner));
        if (dto.Name is not null) fields.Add(nameof(Domain.Entities.PropertyItem.Name));
        if (dto.AddressProperty is not null) fields.Add(nameof(Domain.Entities.PropertyItem.AddressProperty));
        if (dto.PriceProperty is not null) fields.Add(nameof(Domain.Entities.PropertyItem.PriceProperty));
        if (dto.Image is not null) fields.Add(nameof(Domain.Entities.PropertyItem.Image));

        if (fields.Count == 0)
        {
            var existing = await _repository.GetByIdAsync(id, cancellationToken);
            return existing?.ToDto();
        }

        var updated = await _repository.UpdateAsync(id, temp, fields, cancellationToken);
        return updated?.ToDto();
    }

    public async Task<PropertyDto?> UpdateAsync(string id, string? idOwner, string? name, string? addressProperty, decimal? priceProperty, System.IO.Stream? imageStream, string? imageFileName, CancellationToken cancellationToken = default)
    {
        string? imageUrl = null;
        if (imageStream != null)
        {
            imageUrl = await _imageStorage.SaveImageAsWebpAsync(imageStream, imageFileName, cancellationToken);
        }
        var dto = new UpdatePropertyDto
        {
            IdOwner = idOwner,
            Name = name,
            AddressProperty = addressProperty,
            PriceProperty = priceProperty,
            Image = imageUrl
        };
        return await UpdateAsync(id, dto, cancellationToken);
    }

    public Task<bool> DeleteAsync(string id, CancellationToken cancellationToken = default)
        => _repository.DeleteAsync(id, cancellationToken);
}
