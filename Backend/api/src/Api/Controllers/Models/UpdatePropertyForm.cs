using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace Api.Controllers.Models;

public class UpdatePropertyForm
{
    // All fields optional for partial update
    public string? IdOwner { get; set; }

    public string? Name { get; set; }

    public string? AddressProperty { get; set; }

    [Range(1, double.MaxValue, ErrorMessage = "PriceProperty must be greater than 0")] 
    public decimal? PriceProperty { get; set; }

    // Optional image file in form-data
    public IFormFile? Image { get; set; }
}