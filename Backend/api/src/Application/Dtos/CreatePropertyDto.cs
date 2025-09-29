using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public record CreatePropertyDto
{
    [Required(ErrorMessage = "IdOwner is required")]
    public string IdOwner { get; init; }

    [Required(ErrorMessage = "Name is required")]
    public string Name { get; init; }

    [Required(ErrorMessage = "AddressProperty is required")]
    public string AddressProperty { get; init; }

    [Range(1, double.MaxValue, ErrorMessage = "PriceProperty must be greater than 0")]
    public decimal PriceProperty { get; init; }

    [Required(ErrorMessage = "Image is required")]
    public string Image { get; init; }
}