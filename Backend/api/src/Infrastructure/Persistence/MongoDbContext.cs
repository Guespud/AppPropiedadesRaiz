using Infrastructure.Settings;
using Microsoft.Extensions.Options;
using MongoDB.Bson;
using MongoDB.Driver;

namespace Infrastructure.Persistence;

public class MongoDbContext
{
    public IMongoDatabase Database { get; }
    public IMongoClient Client { get; }
    public MongoSettings Settings { get; }

    public MongoDbContext(IOptions<MongoSettings> options)
    {
        Settings = options.Value;
        Client = new MongoClient(Settings.ConnectionString);
        Database = Client.GetDatabase(Settings.Database);
    }

    public async Task<(bool ok, string message, string? serverVersion)> TryPingAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            // Simple ping
            var pingCmd = new BsonDocument("ping", 1);
            await Database.RunCommandAsync<BsonDocument>(pingCmd, cancellationToken: cancellationToken);

            // Get server build info (version, etc.)
            string? version = null;
            try
            {
                var buildInfo = await Database.RunCommandAsync<BsonDocument>(new BsonDocument("buildInfo", 1), cancellationToken: cancellationToken);
                if (buildInfo.TryGetValue("version", out var v))
                {
                    version = v.AsString;
                }
            }
            catch
            {
                // Ignore buildInfo errors; ping already succeeded
            }

            return (true, "Connected to MongoDB successfully.", version);
        }
        catch (Exception ex)
        {
            return (false, ex.Message, null);
        }
    }
}
