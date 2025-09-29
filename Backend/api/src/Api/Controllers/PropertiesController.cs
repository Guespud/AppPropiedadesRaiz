using Application.Abstractions.Services;
using Application.DTOs;
using Microsoft.AspNetCore.Mvc;
using Api.Common;
using MongoDB.Bson;
using Api.Controllers.Models;

namespace Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PropertiesController : ControllerBase
{
    private readonly IPropertyService _service;
    private readonly string? _imageBaseUrl;

    public PropertiesController(IPropertyService service, IConfiguration configuration)
    {
        _service = service;
        var baseUrl = configuration["UrlImage"];
        if (!string.IsNullOrWhiteSpace(baseUrl))
        {
            _imageBaseUrl = baseUrl!.TrimEnd('/');
        }
    }

    private string ToAbsoluteUrl(string url)
    {
        if (string.IsNullOrWhiteSpace(url)) return url;
        if (Uri.TryCreate(url, UriKind.Absolute, out _)) return url;
        var relative = url.StartsWith('/') ? url : "/" + url;
        if (!string.IsNullOrWhiteSpace(_imageBaseUrl))
        {
            return $"{_imageBaseUrl}{relative}";
        }
        var headers = Request.Headers;
        var scheme = headers.TryGetValue("X-Forwarded-Proto", out var xfProto) && !string.IsNullOrWhiteSpace(xfProto.ToString())
            ? xfProto.ToString()
            : Request.Scheme;
        var host = headers.TryGetValue("X-Forwarded-Host", out var xfHost) && !string.IsNullOrWhiteSpace(xfHost.ToString())
            ? xfHost.ToString()
            : (Request.Host.HasValue ? Request.Host.Value : string.Empty);
        var prefix = headers.TryGetValue("X-Forwarded-Prefix", out var xfPrefix) && !string.IsNullOrWhiteSpace(xfPrefix.ToString())
            ? xfPrefix.ToString()
            : (Request.PathBase.HasValue ? Request.PathBase.Value : string.Empty);
        if (!string.IsNullOrEmpty(prefix))
        {
            if (!prefix.StartsWith('/')) prefix = "/" + prefix;
            prefix = prefix.TrimEnd('/');
        }
        return $"{scheme}://{host}{prefix}{relative}";
    }
    
    /// <summary>
    /// Obtiene el listado paginado de propiedades.
    /// Soporta filtros por nombre, dirección y rango de precio. Tamaño de página fijo en 6.
    /// </summary>
    /// <param name="name">Filtro por nombre (contiene, case-insensitive).</param>
    /// <param name="addressProperty">Filtro por dirección (contiene, case-insensitive).</param>
    /// <param name="minPrice">Precio mínimo (inclusive). Si sólo se envía maxPrice, se asume 0.</param>
    /// <param name="maxPrice">Precio máximo (inclusive). Si minPrice &gt; maxPrice, se normaliza.</param>
    /// <param name="page">Número de página (>= 1). Por defecto 1.</param>
    /// <param name="cancellationToken">Token de cancelación.</param>
    /// <returns>200 con propiedades y metadatos de paginación.</returns>
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? name,
        [FromQuery] string? addressProperty,
        [FromQuery] decimal? minPrice,
        [FromQuery] decimal? maxPrice,
        [FromQuery] int page = 1,
        CancellationToken cancellationToken = default)
    {
        const int pageSize = 6;
        if (page < 1) page = 1;
        var result = await _service.GetPagedAsync(name, addressProperty, minPrice, maxPrice, page, pageSize, cancellationToken);
        foreach (var p in result.Items)
        {
            p.Image = ToAbsoluteUrl(p.Image);
        }
        return this.SuccessResponse(MessageResponse.GET_PROPERTIES_SUCCESS, 200, new
        {
            properties = result.Items,
            currentPage = result.Page,
            pageSize = result.PageSize,
            totalPages = result.TotalPages,
            totalItems = result.TotalItems
        });
    }
    
    /// <summary>
    /// Obtiene una propiedad por su identificador.
    /// </summary>
    /// <param name="id">Identificador MongoDB (24 hex).</param>
    /// <param name="cancellationToken">Token de cancelación.</param>
    /// <returns>200 con la propiedad, 404 si no existe, 400 si el Id no tiene formato válido.</returns>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id, CancellationToken cancellationToken)
    {
        if (!ObjectId.TryParse(id, out _))
        {
            var invalid = ErrorCatalog.Get(ErrorCatalog.InvalidObjectIdFormat);
            return this.ErrorResponse(invalid.Code, 400, invalid.Description);
        }
        var property = await _service.GetByIdAsync(id, cancellationToken);
        if (property == null)
        {
            var err = ErrorCatalog.Get(ErrorCatalog.PropertyNotFoundById);
            return this.ErrorResponse(err.Code, 404, err.Description);
        }
        property.Image = ToAbsoluteUrl(property.Image);
        return this.SuccessResponse(MessageResponse.GET_PROPERTY_BY_ID_SUCCESS, 200, new { property });
    }
    
    /// <summary>
    /// Crea una nueva propiedad a partir de un formulario multipart/form-data.
    /// La imagen se convierte a WebP y se almacena en el servidor.
    /// </summary>
    /// <param name="form">Formulario con campos de la propiedad e imagen.</param>
    /// <param name="cancellationToken">Token de cancelación.</param>
    /// <returns>201 con la propiedad creada.</returns>
    [HttpPost]
    [RequestSizeLimit(104_857_600)]
    public async Task<IActionResult> Create([FromForm] CreatePropertyForm form, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }
        await using var stream = form.Image.OpenReadStream();
        var property = await _service.CreateAsync(form.IdOwner, form.Name, form.AddressProperty, form.PriceProperty, stream, form.Image.FileName, cancellationToken);
        property.Image = ToAbsoluteUrl(property.Image);
        return this.SuccessResponse(MessageResponse.CREATE_PROPERTY_SUCCESS, 201, new { property });
    }

    /// <summary>
    /// Actualiza parcialmente una propiedad. Si se envía una nueva imagen, se reemplaza y se convierte a WebP.
    /// </summary>
    /// <param name="id">Identificador de la propiedad.</param>
    /// <param name="form">Formulario con campos a actualizar.</param>
    /// <param name="cancellationToken">Token de cancelación.</param>
    /// <returns>200 con la propiedad actualizada, 404 si no existe.</returns>
    [HttpPatch("{id}")]
    [RequestSizeLimit(104_857_600)]
    public async Task<IActionResult> Update(string id, [FromForm] UpdatePropertyForm form, CancellationToken cancellationToken)
    {
        if (!ObjectId.TryParse(id, out _))
        {
            var invalid = ErrorCatalog.Get(ErrorCatalog.InvalidObjectIdFormat);
            return this.ErrorResponse(invalid.Code, 400, invalid.Description);
        }
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }
        System.IO.Stream? stream = null;
        string? fileName = null;
        if (form.Image is not null)
        {
            stream = form.Image.OpenReadStream();
            fileName = form.Image.FileName;
        }
        await using (stream)
        {
            var updated = await _service.UpdateAsync(id, form.IdOwner, form.Name, form.AddressProperty, form.PriceProperty, stream, fileName, cancellationToken);
            if (updated is null)
            {
                var err = ErrorCatalog.Get(ErrorCatalog.PropertyNotFoundById);
                return this.ErrorResponse(err.Code, 404, err.Description);
            }
            updated.Image = ToAbsoluteUrl(updated.Image);
            return this.SuccessResponse(MessageResponse.UPDATE_PROPERTY_SUCCESS, 200, new { property = updated });
        }
    }

    /// <summary>
    /// Elimina una propiedad por Id.
    /// </summary>
    /// <param name="id">Identificador MongoDB (24 hex).</param>
    /// <param name="cancellationToken">Token de cancelación.</param>
    /// <returns>200 si se eliminó, 404 si no existe, 400 si el Id no es válido.</returns>
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id, CancellationToken cancellationToken)
    {
        if (!ObjectId.TryParse(id, out _))
        {
            var invalid = ErrorCatalog.Get(ErrorCatalog.InvalidObjectIdFormat);
            return this.ErrorResponse(invalid.Code, 400, invalid.Description);
        }
        var deleted = await _service.DeleteAsync(id, cancellationToken);
        if (!deleted)
        {
            var err = ErrorCatalog.Get(ErrorCatalog.PropertyNotFoundById);
            return this.ErrorResponse(err.Code, 404, err.Description);
        }
        return this.SuccessResponse(MessageResponse.DELETE_PROPERTY_SUCCESS, 200, new { id });
    }
}
