using Application.DTOs;
using Xunit;

namespace Api.Tests;

public class SmokeTests
{
    [Fact]
    public void Mapping_From_CreatePropertyDto_To_Entity_Works()
    {
        var dto = new CreatePropertyDto
        {
            IdOwner = "owner-1",
            Name = "Depto Centro",
            AddressProperty = "Calle 123",
            PriceProperty = 123456.78m,
            Image = "https://example.com/img.jpg"
        };
        var entity = dto.ToEntity();
        Assert.Equal("owner-1", entity.IdOwner);
        Assert.Equal("Depto Centro", entity.Name);
        Assert.Equal("Calle 123", entity.AddressProperty);
        Assert.Equal(123456.78m, entity.PriceProperty);
        Assert.Equal("https://example.com/img.jpg", entity.Image);
    }
}
