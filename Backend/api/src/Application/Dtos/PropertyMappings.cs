using Domain.Entities;

namespace Application.DTOs;

public static class PropertyMappings
{
    public static PropertyDto ToDto(this PropertyItem entity) => new()
    {
        Id = entity.Id,
        IdOwner = entity.IdOwner,
        Name = entity.Name,
        AddressProperty = entity.AddressProperty,
        PriceProperty = entity.PriceProperty,
        Image = entity.Image
    };

    public static PropertyItem ToEntity(this CreatePropertyDto dto) => new()
    {
        IdOwner = dto.IdOwner,
        Name = dto.Name,
        AddressProperty = dto.AddressProperty,
        PriceProperty = dto.PriceProperty,
        Image = dto.Image
    };
}
