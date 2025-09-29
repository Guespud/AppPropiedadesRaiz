namespace Api.Common;

using System.Collections.Immutable;
using System.Text.RegularExpressions;

/// <summary>
/// Structured error metadata stored in the backend error catalog.
/// </summary>
public sealed record ErrorInfo(string Code, string Description, int? HttpStatus = null);

/// <summary>
/// Centralized, immutable catalog of backend error codes and metadata.
/// - Keys are case-insensitive
/// - Provides helpers for safe retrieval and validation
/// </summary>
public static class ErrorCatalog
{
    // Well-known error codes (extend as needed)
    public const string PropertyNotFoundById = "LA-001";
    public const string MongoConnectionError = "LA-500";
    public const string InvalidObjectIdFormat = "LA-500";

    private static readonly Regex CodeRegex = new(@"^[A-Z]{2}-\d{3}$", RegexOptions.Compiled);

    private static readonly ImmutableDictionary<string, ErrorInfo> Catalog =
        new Dictionary<string, ErrorInfo>(StringComparer.OrdinalIgnoreCase)
        {
            [PropertyNotFoundById] = new ErrorInfo(PropertyNotFoundById, "No se encontró ninguna propiedad con este ID", 404),
            [MongoConnectionError] = new ErrorInfo(MongoConnectionError, "Error de conexión con la base de datos MongoDB", 500),
            [InvalidObjectIdFormat] = new ErrorInfo(InvalidObjectIdFormat, "Error de conexión con la base de datos MongoDB", 500)
        }.ToImmutableDictionary(StringComparer.OrdinalIgnoreCase);

    /// <summary>
    /// Gets the ErrorInfo for a given code; returns a default placeholder if not registered.
    /// </summary>
    public static ErrorInfo Get(string code)
    {
        return TryGet(code, out var info)
            ? info
            : new ErrorInfo(code, "Error desconocido");
    }

    /// <summary>
    /// Attempts to get an ErrorInfo for the given code.
    /// </summary>
    public static bool TryGet(string code, out ErrorInfo info)
    {
        if (code is null)
        {
            info = new ErrorInfo(string.Empty, "Error desconocido");
            return false;
        }
        return Catalog.TryGetValue(code, out info!);
    }

    /// <summary>
    /// Returns true if the provided error code is registered in the catalog.
    /// </summary>
    public static bool IsKnown(string code) => code is not null && Catalog.ContainsKey(code);

    /// <summary>
    /// Validates the format of an error code (e.g., LA-001).
    /// </summary>
    public static bool ValidateCodeFormat(string code) => code is not null && CodeRegex.IsMatch(code);

    /// <summary>
    /// Exposes all registered error infos.
    /// </summary>
    public static IReadOnlyDictionary<string, ErrorInfo> All => Catalog;
}