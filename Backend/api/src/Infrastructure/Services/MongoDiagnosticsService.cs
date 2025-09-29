using Application.Abstractions.Services;
using Application.DTOs;
using Infrastructure.Persistence;
using MongoDB.Driver;

namespace Infrastructure.Services;

public class MongoDiagnosticsService : IMongoDiagnosticsService
{
    private readonly MongoDbContext _context;

    public MongoDiagnosticsService(MongoDbContext context)
    {
        _context = context;
    }

    public async Task<MongoDiagnosticDto> GetDiagnosticAsync(CancellationToken cancellationToken = default)
    {
        var (ok, message, version) = await _context.TryPingAsync(cancellationToken);

        long? propertiesCount = null;
        try
        {
            propertiesCount = await _context.Database
                .GetCollection<MongoDB.Bson.BsonDocument>(_context.Settings.PropertiesCollection)
                .CountDocumentsAsync(FilterDefinition<MongoDB.Bson.BsonDocument>.Empty, cancellationToken: cancellationToken);
        }
        catch { }

        return new MongoDiagnosticDto
        {
            Connected = ok,
            Message = message,
            ServerVersion = version,
            Settings = new MongoSettingsDto
            {
                ConnectionString = _context.Settings.ConnectionString,
                Database = _context.Settings.Database,
                PropertiesCollection = _context.Settings.PropertiesCollection
            },
            Counts = new MongoCountsDto
            {
                Properties = propertiesCount
            }
        };
    }
}
