using Application.Abstractions.Repositories;
using Domain.Entities;
using Infrastructure.Persistence;
using MongoDB.Driver;

namespace Infrastructure.Repositories;

public class PropertyRepository : IPropertyRepository
{
    private readonly IMongoCollection<PropertyItem> _collection;

    public PropertyRepository(MongoDbContext context)
    {
        var configured = string.IsNullOrWhiteSpace(context.Settings.PropertiesCollection)
            ? "Properties"
            : context.Settings.PropertiesCollection.Trim();

        var resolved = configured;
        try
        {
            var names = context.Database.ListCollectionNames().ToList();
            if (!names.Contains(configured))
            {
                var lower = configured.ToLowerInvariant();
                if (names.Contains(lower))
                {
                    resolved = lower;
                }
                else
                {
                    var firstUpper = configured.Length > 0
                        ? char.ToUpperInvariant(configured[0]) + configured.Substring(1)
                        : configured;
                    if (names.Contains(firstUpper))
                    {
                        resolved = firstUpper;
                    }
                }
            }
        }
        catch
        {
            // If we cannot list collections due to permissions, just use configured name
        }

        _collection = context.Database.GetCollection<PropertyItem>(resolved);
    }

    public async Task<IReadOnlyList<PropertyItem>> GetAllAsync(
        string? name = null,
        string? addressProperty = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        CancellationToken cancellationToken = default)
    {
        // If a price filter is involved, use an aggregation that converts priceProperty to a numeric type
        // to avoid lexicographic comparisons when the underlying stored type is string.
        var hasPriceFilter = minPrice.HasValue || maxPrice.HasValue;

        // Normalize single-sided bounds defensively (in case service is bypassed)
        if (maxPrice.HasValue && !minPrice.HasValue)
        {
            minPrice = 0m;
        }
        if (minPrice.HasValue && minPrice.Value < 0)
        {
            minPrice = 0m;
        }
        if (hasPriceFilter)
        {
            // Build aggregation pipeline
            var pipeline = new List<MongoDB.Bson.BsonDocument>();

            // tempPrice = convert(priceProperty -> decimal), defaulting to 0 on error/null
            pipeline.Add(new MongoDB.Bson.BsonDocument("$addFields", new MongoDB.Bson.BsonDocument("tempPrice",
                new MongoDB.Bson.BsonDocument("$convert", new MongoDB.Bson.BsonDocument
                {
                    { "input", "$priceProperty" },
                    { "to", "decimal" },
                    { "onError", MongoDB.Bson.BsonDecimal128.Create(0) },
                    { "onNull", MongoDB.Bson.BsonDecimal128.Create(0) }
                }))));

            var andArray = new MongoDB.Bson.BsonArray();

            if (!string.IsNullOrWhiteSpace(name))
            {
                andArray.Add(new MongoDB.Bson.BsonDocument("name", new MongoDB.Bson.BsonDocument
                {
                    { "$regex", name.Trim() },
                    { "$options", "i" }
                }));
            }

            if (!string.IsNullOrWhiteSpace(addressProperty))
            {
                andArray.Add(new MongoDB.Bson.BsonDocument("addressProperty", new MongoDB.Bson.BsonDocument
                {
                    { "$regex", addressProperty.Trim() },
                    { "$options", "i" }
                }));
            }

            var priceDoc = new MongoDB.Bson.BsonDocument();
            if (minPrice.HasValue)
            {
                priceDoc.Add("$gte", MongoDB.Bson.BsonDecimal128.Create(minPrice.Value));
            }
            if (maxPrice.HasValue)
            {
                priceDoc.Add("$lte", MongoDB.Bson.BsonDecimal128.Create(maxPrice.Value));
            }
            if (priceDoc.ElementCount > 0)
            {
                andArray.Add(new MongoDB.Bson.BsonDocument("tempPrice", priceDoc));
            }

            var matchDoc = andArray.Count > 0
                ? new MongoDB.Bson.BsonDocument("$and", andArray)
                : new MongoDB.Bson.BsonDocument();

            pipeline.Add(new MongoDB.Bson.BsonDocument("$match", matchDoc));
            // Drop temp field
            pipeline.Add(new MongoDB.Bson.BsonDocument("$project", new MongoDB.Bson.BsonDocument("tempPrice", 0)));

            return await _collection
                .Aggregate<PropertyItem>(pipeline)
                .ToListAsync(cancellationToken);
        }
        else
        {
            // No price filtering: regular Find with regexes only
            var filters = new List<FilterDefinition<PropertyItem>>();
            var builder = Builders<PropertyItem>.Filter;

            if (!string.IsNullOrWhiteSpace(name))
            {
                var regex = new MongoDB.Bson.BsonRegularExpression(name.Trim(), "i");
                filters.Add(builder.Regex(x => x.Name, regex));
            }

            if (!string.IsNullOrWhiteSpace(addressProperty))
            {
                var regex = new MongoDB.Bson.BsonRegularExpression(addressProperty.Trim(), "i");
                filters.Add(builder.Regex(x => x.AddressProperty, regex));
            }

            var filter = filters.Count == 0 ? builder.Empty : builder.And(filters);

            return await _collection
                .Find(filter)
                .ToListAsync(cancellationToken);
        }
    }

    public async Task<(IReadOnlyList<PropertyItem> Items, long TotalItems)> GetPagedAsync(
        string? name = null,
        string? addressProperty = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        int page = 1,
        int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 10;
        var skip = (page - 1) * pageSize;

        var hasPriceFilter = minPrice.HasValue || maxPrice.HasValue;

        if (maxPrice.HasValue && !minPrice.HasValue)
        {
            minPrice = 0m;
        }
        if (minPrice.HasValue && minPrice.Value < 0)
        {
            minPrice = 0m;
        }

        if (hasPriceFilter)
        {
            var basePipeline = new List<MongoDB.Bson.BsonDocument>();
            basePipeline.Add(new MongoDB.Bson.BsonDocument("$addFields", new MongoDB.Bson.BsonDocument("tempPrice",
                new MongoDB.Bson.BsonDocument("$convert", new MongoDB.Bson.BsonDocument
                {
                    { "input", "$priceProperty" },
                    { "to", "decimal" },
                    { "onError", MongoDB.Bson.BsonDecimal128.Create(0) },
                    { "onNull", MongoDB.Bson.BsonDecimal128.Create(0) }
                }))));

            var andArray = new MongoDB.Bson.BsonArray();
            if (!string.IsNullOrWhiteSpace(name))
            {
                andArray.Add(new MongoDB.Bson.BsonDocument("name", new MongoDB.Bson.BsonDocument
                {
                    { "$regex", name.Trim() },
                    { "$options", "i" }
                }));
            }
            if (!string.IsNullOrWhiteSpace(addressProperty))
            {
                andArray.Add(new MongoDB.Bson.BsonDocument("addressProperty", new MongoDB.Bson.BsonDocument
                {
                    { "$regex", addressProperty.Trim() },
                    { "$options", "i" }
                }));
            }
            var priceDoc = new MongoDB.Bson.BsonDocument();
            if (minPrice.HasValue)
            {
                priceDoc.Add("$gte", MongoDB.Bson.BsonDecimal128.Create(minPrice.Value));
            }
            if (maxPrice.HasValue)
            {
                priceDoc.Add("$lte", MongoDB.Bson.BsonDecimal128.Create(maxPrice.Value));
            }
            if (priceDoc.ElementCount > 0)
            {
                andArray.Add(new MongoDB.Bson.BsonDocument("tempPrice", priceDoc));
            }
            var matchDoc = andArray.Count > 0
                ? new MongoDB.Bson.BsonDocument("$and", andArray)
                : new MongoDB.Bson.BsonDocument();

            basePipeline.Add(new MongoDB.Bson.BsonDocument("$match", matchDoc));
            basePipeline.Add(new MongoDB.Bson.BsonDocument("$project", new MongoDB.Bson.BsonDocument("tempPrice", 0)));

            // Total count
            var countPipeline = new List<MongoDB.Bson.BsonDocument>(basePipeline)
            {
                new MongoDB.Bson.BsonDocument("$count", "count")
            };
            var countDoc = await _collection.Aggregate<MongoDB.Bson.BsonDocument>(countPipeline)
                .FirstOrDefaultAsync(cancellationToken);
            long total = 0;
            if (countDoc != null && countDoc.Contains("count"))
            {
                total = countDoc["count"].ToInt64();
            }

            // Page data
            var dataPipeline = new List<MongoDB.Bson.BsonDocument>(basePipeline)
            {
                new MongoDB.Bson.BsonDocument("$skip", skip),
                new MongoDB.Bson.BsonDocument("$limit", pageSize)
            };
            var items = await _collection.Aggregate<PropertyItem>(dataPipeline)
                .ToListAsync(cancellationToken);

            return (items, total);
        }
        else
        {
            var filters = new List<FilterDefinition<PropertyItem>>();
            var builder = Builders<PropertyItem>.Filter;

            if (!string.IsNullOrWhiteSpace(name))
            {
                var regex = new MongoDB.Bson.BsonRegularExpression(name.Trim(), "i");
                filters.Add(builder.Regex(x => x.Name, regex));
            }
            if (!string.IsNullOrWhiteSpace(addressProperty))
            {
                var regex = new MongoDB.Bson.BsonRegularExpression(addressProperty.Trim(), "i");
                filters.Add(builder.Regex(x => x.AddressProperty, regex));
            }
            var filter = filters.Count == 0 ? builder.Empty : builder.And(filters);

            var total = await _collection.CountDocumentsAsync(filter, cancellationToken: cancellationToken);
            var items = await _collection.Find(filter)
                .Skip(skip)
                .Limit(pageSize)
                .ToListAsync(cancellationToken);

            return (items, total);
        }
    }

    public async Task<PropertyItem?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        var filter = Builders<PropertyItem>.Filter.Eq(x => x.Id, id);
        return await _collection.Find(filter).FirstOrDefaultAsync(cancellationToken);
    }
    
    public async Task<PropertyItem> InsertAsync(PropertyItem property, CancellationToken cancellationToken = default)
    {
        await _collection.InsertOneAsync(property, cancellationToken: cancellationToken);
        return property;
    }

    public async Task<PropertyItem?> UpdateAsync(string id, PropertyItem setValues, IEnumerable<string> fields, CancellationToken cancellationToken = default)
    {
        var filter = Builders<PropertyItem>.Filter.Eq(x => x.Id, id);
        var builder = Builders<PropertyItem>.Update;
        UpdateDefinition<PropertyItem>? update = null;

        foreach (var field in fields)
        {
            switch (field)
            {
                case nameof(PropertyItem.IdOwner):
                    update = (update == null ? builder.Set(x => x.IdOwner, setValues.IdOwner) : update.Set(x => x.IdOwner, setValues.IdOwner));
                    break;
                case nameof(PropertyItem.Name):
                    update = (update == null ? builder.Set(x => x.Name, setValues.Name) : update.Set(x => x.Name, setValues.Name));
                    break;
                case nameof(PropertyItem.AddressProperty):
                    update = (update == null ? builder.Set(x => x.AddressProperty, setValues.AddressProperty) : update.Set(x => x.AddressProperty, setValues.AddressProperty));
                    break;
                case nameof(PropertyItem.PriceProperty):
                    update = (update == null ? builder.Set(x => x.PriceProperty, setValues.PriceProperty) : update.Set(x => x.PriceProperty, setValues.PriceProperty));
                    break;
                case nameof(PropertyItem.Image):
                    update = (update == null ? builder.Set(x => x.Image, setValues.Image) : update.Set(x => x.Image, setValues.Image));
                    break;
            }
        }

        if (update == null)
        {
            // Nothing to update
            return await _collection.Find(filter).FirstOrDefaultAsync(cancellationToken);
        }

        var options = new FindOneAndUpdateOptions<PropertyItem>
        {
            ReturnDocument = ReturnDocument.After,
            IsUpsert = false
        };

        return await _collection.FindOneAndUpdateAsync(filter, update, options, cancellationToken);
    }

    public async Task<bool> DeleteAsync(string id, CancellationToken cancellationToken = default)
    {
        var filter = Builders<PropertyItem>.Filter.Eq(x => x.Id, id);
        var result = await _collection.DeleteOneAsync(filter, cancellationToken);
        return result.DeletedCount > 0;
    }
}
