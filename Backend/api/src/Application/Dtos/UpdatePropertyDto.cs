using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public record UpdatePropertyDto
{
    // All fields optional for flexible partial updates
    public string? IdOwner { get; init; }

    public string? Name { get; init; }

    public string? AddressProperty { get; init; }

    [Range(1, double.MaxValue, ErrorMessage = "PriceProperty must be greater than 0")] 
    public decimal? PriceProperty { get; init; }

    public string? Image { get; init; }
}