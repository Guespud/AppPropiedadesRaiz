using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace Api.Controllers.Models;

public class CreatePropertyForm
{
    [Required]
    public string IdOwner { get; set; } = string.Empty;

    [Required]
    public string Name { get; set; } = string.Empty;

    [Required]
    public string AddressProperty { get; set; } = string.Empty;

    [Range(1, double.MaxValue)]
    public decimal PriceProperty { get; set; }

    [Required]
    public IFormFile Image { get; set; } = default!;
}